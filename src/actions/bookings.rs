use laravel::db::{self, Condition};
use laravel::model::{create, update};
use laravel::time::{Dates, Timestamp, ToSpan, civil, tz};
use serde::Serialize;

use crate::config::booking::BookingConfig;
use crate::models::{
    Booking, BookingStatus, BookingStatusLog, Court, CourtClosure, CourtStatus, OperatingHour, Payment, PaymentStatus,
    PaymentType, PricingRule, Venue,
};

/// Status tampilan slot pada kalender ketersediaan.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum SlotStatus {
    Available,
    Held,
    Booked,
    Closed,
    Maintenance,
}

#[derive(Clone, Debug, Serialize)]
pub struct AvailabilitySlot {
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    pub start_time: String,
    pub end_time: String,
    pub duration_minutes: i32,
    pub price: i64,
    pub status: SlotStatus,
}

#[derive(Clone, Debug, Serialize)]
pub struct AvailabilityResponse {
    pub date: String,
    pub timezone: String,
    pub is_open: bool,
    pub slots: Vec<AvailabilitySlot>,
}

pub struct BookingRequest {
    pub user_id: u64,
    pub court_id: u64,
    pub date: civil::Date,
    pub start_time_minutes: i32,
    pub duration_minutes: i32,
    pub notes: Option<String>,
}

pub fn venue_timezone(venue: &Venue) -> String {
    if tz::TimeZone::get(&venue.timezone).is_ok() {
        venue.timezone.clone()
    } else {
        "Asia/Jakarta".to_string()
    }
}

pub fn day_of_week(date: civil::Date) -> i32 {
    i32::from(date.weekday().to_sunday_zero_offset())
}

/// Parse a strict "HH:MM" time into minutes since midnight.
pub fn time_to_minutes(value: &str) -> Option<i32> {
    let (hours, minutes) = value.split_once(':')?;
    if hours.len() != 2 || minutes.len() != 2 {
        return None;
    }

    let hours: i32 = hours.parse().ok()?;
    let minutes: i32 = minutes.parse().ok()?;

    if !(0..24).contains(&hours) || !(0..60).contains(&minutes) {
        return None;
    }

    Some(hours * 60 + minutes)
}

pub fn duration_in_range(config: &BookingConfig, duration_minutes: i32) -> bool {
    duration_minutes >= config.min_duration_minutes && duration_minutes <= config.max_duration_minutes
}

pub fn duration_aligned(config: &BookingConfig, duration_minutes: i32) -> bool {
    let interval = config.slot_interval_minutes.max(1);
    duration_minutes > 0 && duration_minutes % interval == 0
}

/// Integer DP split; all amounts stay in whole rupiah.
pub fn split_dp(total_price: i64, dp_percentage: i64) -> (i64, i64) {
    let percentage = dp_percentage.clamp(0, 100);
    let dp_amount = (i128::from(total_price) * i128::from(percentage) / 100) as i64;
    let remaining_amount = total_price - dp_amount;

    (dp_amount, remaining_amount)
}

fn local_timestamp(date: civil::Date, minutes: i32, time_zone: &str) -> laravel::Result<Timestamp> {
    let midnight = date.at(0, 0, 0, 0).in_tz(time_zone)?;
    Ok(midnight.plus(minutes.minutes()).timestamp())
}

fn overlaps(start_a: Timestamp, end_a: Timestamp, start_b: Timestamp, end_b: Timestamp) -> bool {
    start_a < end_b && end_a > start_b
}

fn is_booked_status(status: BookingStatus) -> bool {
    matches!(
        status,
        BookingStatus::Confirmed | BookingStatus::CheckedIn | BookingStatus::Completed
    )
}

fn blocking_bookings_condition(now: Timestamp) -> Condition {
    Booking::booking_status.eq(BookingStatus::Confirmed)
        | Booking::booking_status.eq(BookingStatus::CheckedIn)
        | Booking::booking_status.eq(BookingStatus::Completed)
        | (Booking::booking_status.eq(BookingStatus::PendingPayment)
            & (Booking::expires_at.is_null() | Booking::expires_at.gt(now)))
}

async fn load_pricing_rules(court: &Court, date: civil::Date) -> laravel::Result<Vec<PricingRule>> {
    PricingRule::query()
        .filter(PricingRule::is_active.eq(true))
        .filter(PricingRule::effective_from.le(date))
        .filter(PricingRule::effective_until.is_null() | PricingRule::effective_until.ge(date))
        .filter(PricingRule::court_id.eq(Some(court.id)) | PricingRule::court_id.is_null())
        .get()
        .await
}

fn rule_applies(rule: &PricingRule, day: i32, minute: i32) -> bool {
    let day_matches = rule.day_of_week.is_none_or(|value| value == day);
    let time_matches = match (rule.starts_minutes, rule.closes_minutes) {
        (Some(start), Some(end)) => minute >= start && minute < end,
        (Some(start), None) => minute >= start,
        (None, Some(end)) => minute < end,
        (None, None) => true,
    };

    day_matches && time_matches
}

fn hourly_rate(court: &Court, rules: &[PricingRule], day: i32, minute: i32) -> i64 {
    rules
        .iter()
        .filter(|rule| rule_applies(rule, day, minute))
        .max_by_key(|rule| {
            (
                rule.court_id.is_some(),
                rule.day_of_week.is_some(),
                rule.starts_minutes.is_some() || rule.closes_minutes.is_some(),
                rule.effective_from,
                rule.id,
            )
        })
        .map_or(court.hourly_price, |rule| rule.price_per_hour)
}

/// Calculate the hourly rate for every segment of the range so time-window rules combine correctly.
pub fn calculate_total_price(
    court: &Court,
    rules: &[PricingRule],
    date: civil::Date,
    start_minutes: i32,
    duration_minutes: i32,
) -> i64 {
    let day = day_of_week(date);
    let end_minutes = start_minutes + duration_minutes;

    let mut boundaries = vec![start_minutes, end_minutes];
    for rule in rules {
        for boundary in [rule.starts_minutes, rule.closes_minutes].into_iter().flatten() {
            if boundary > start_minutes && boundary < end_minutes {
                boundaries.push(boundary);
            }
        }
    }
    boundaries.sort_unstable();
    boundaries.dedup();

    let mut rate_minutes: i64 = 0;
    for window in boundaries.windows(2) {
        let segment_start = window[0];
        let minutes = i64::from(window[1] - window[0]);
        let rate = hourly_rate(court, rules, day, segment_start);
        rate_minutes += rate * minutes;
    }

    rate_minutes / 60
}

/// Menghitung semua slot pada jam operasional untuk tanggal tertentu beserta statusnya.
pub async fn availability(
    court: &Court,
    venue: &Venue,
    date: civil::Date,
    requested_duration: Option<i32>,
    config: &BookingConfig,
) -> laravel::Result<AvailabilityResponse> {
    let duration = requested_duration.unwrap_or(config.min_duration_minutes);
    if !duration_in_range(config, duration) {
        return Err(laravel::abort_with(
            400,
            format!(
                "Durasi booking harus antara {} dan {} menit.",
                config.min_duration_minutes, config.max_duration_minutes
            ),
        ));
    }
    if !duration_aligned(config, duration) {
        return Err(laravel::abort_with(
            400,
            format!(
                "Durasi booking harus kelipatan {} menit.",
                config.slot_interval_minutes.max(1)
            ),
        ));
    }

    let time_zone = venue_timezone(venue);
    let day = day_of_week(date);
    let empty_response = |is_open: bool| AvailabilityResponse {
        date: date.to_string(),
        timezone: time_zone.clone(),
        is_open,
        slots: Vec::new(),
    };

    if !venue.is_active {
        return Ok(empty_response(false));
    }

    let operating_hour = OperatingHour::query()
        .filter(OperatingHour::venue_id.eq(venue.id))
        .filter(OperatingHour::day_of_week.eq(day))
        .first()
        .await?;

    let Some(operating_hour) = operating_hour else {
        return Ok(empty_response(false));
    };

    if operating_hour.is_closed || operating_hour.opens_minutes >= operating_hour.closes_minutes {
        return Ok(empty_response(false));
    }

    let day_start = local_timestamp(date, 0, &time_zone)?;
    let next_day = date.tomorrow()?;
    let day_end = local_timestamp(next_day, 0, &time_zone)?;

    let closures = CourtClosure::query()
        .filter(CourtClosure::court_id.eq(court.id))
        .filter(CourtClosure::starts_at.lt(day_end))
        .filter(CourtClosure::ends_at.gt(day_start))
        .get()
        .await?;

    let now = laravel::now().timestamp();

    let bookings = Booking::query()
        .filter(Booking::court_id.eq(court.id))
        .filter(Booking::start_at.lt(day_end))
        .filter(Booking::end_at.gt(day_start))
        .filter(blocking_bookings_condition(now))
        .get()
        .await?;

    let rules = load_pricing_rules(court, date).await?;

    let interval = config.slot_interval_minutes.max(1);
    let mut slots = Vec::new();
    let mut start_minutes = operating_hour.opens_minutes;

    while start_minutes + duration <= operating_hour.closes_minutes {
        let start_at = local_timestamp(date, start_minutes, &time_zone)?;
        let end_minutes = start_minutes + duration;
        let end_at = local_timestamp(date, end_minutes, &time_zone)?;

        let status = if matches!(court.status, CourtStatus::Maintenance) {
            SlotStatus::Maintenance
        } else if matches!(court.status, CourtStatus::Inactive)
            || start_at <= now
            || closures
                .iter()
                .any(|closure| overlaps(closure.starts_at, closure.ends_at, start_at, end_at))
        {
            SlotStatus::Closed
        } else if bookings.iter().any(|booking| {
            is_booked_status(booking.booking_status) && overlaps(booking.start_at, booking.end_at, start_at, end_at)
        }) {
            SlotStatus::Booked
        } else if bookings.iter().any(|booking| {
            booking.booking_status == BookingStatus::PendingPayment
                && overlaps(booking.start_at, booking.end_at, start_at, end_at)
        }) {
            SlotStatus::Held
        } else {
            SlotStatus::Available
        };

        let price = calculate_total_price(court, &rules, date, start_minutes, duration);
        let start_label = date
            .at(0, 0, 0, 0)
            .in_tz(&time_zone)?
            .plus(start_minutes.minutes())
            .format("%H:%M");
        let end_label = date
            .at(0, 0, 0, 0)
            .in_tz(&time_zone)?
            .plus(end_minutes.minutes())
            .format("%H:%M");

        slots.push(AvailabilitySlot {
            start_at,
            end_at,
            start_time: start_label,
            end_time: end_label,
            duration_minutes: duration,
            price,
            status,
        });

        start_minutes += interval;
    }

    Ok(AvailabilityResponse {
        date: date.to_string(),
        timezone: time_zone,
        is_open: true,
        slots,
    })
}

fn invalid_field(field: &str, message: impl Into<String>) -> laravel::Error {
    let mut errors = laravel::validation::InvalidInput::new();
    errors.add(field, message);
    errors.into()
}

/// Membuat reservation hold secara atomik setelah memeriksa ulang benturan jadwal.
pub async fn hold_booking(request: BookingRequest, config: &BookingConfig) -> laravel::Result<Booking> {
    db::transaction_with_attempts(3, async |_tx| {
        let court = Court::query()
            .filter(Court::id.eq(request.court_id))
            .lock_for_update()
            .first_or_fail()
            .await?;
        let venue = Venue::find_or_fail(court.venue_id).await?;

        if !venue.is_active {
            return Err(invalid_field("court_id", "Venue sedang tidak aktif."));
        }

        if !matches!(court.status, CourtStatus::Active) {
            return Err(invalid_field(
                "court_id",
                "Lapangan sedang tidak tersedia untuk booking.",
            ));
        }

        if !duration_in_range(config, request.duration_minutes) {
            return Err(invalid_field(
                "duration_minutes",
                format!(
                    "Durasi booking harus antara {} dan {} menit.",
                    config.min_duration_minutes, config.max_duration_minutes
                ),
            ));
        }
        if !duration_aligned(config, request.duration_minutes) {
            return Err(invalid_field(
                "duration_minutes",
                format!(
                    "Durasi booking harus kelipatan {} menit.",
                    config.slot_interval_minutes.max(1)
                ),
            ));
        }

        let time_zone = venue_timezone(&venue);
        let day = day_of_week(request.date);
        let operating_hour = OperatingHour::query()
            .filter(OperatingHour::venue_id.eq(venue.id))
            .filter(OperatingHour::day_of_week.eq(day))
            .first()
            .await?;

        let Some(operating_hour) = operating_hour else {
            return Err(invalid_field("date", "Venue tidak beroperasi pada tanggal ini."));
        };

        if operating_hour.is_closed {
            return Err(invalid_field("date", "Venue tidak beroperasi pada tanggal ini."));
        }

        let interval = config.slot_interval_minutes.max(1);
        if request.start_time_minutes < operating_hour.opens_minutes
            || request.start_time_minutes + request.duration_minutes > operating_hour.closes_minutes
        {
            return Err(invalid_field(
                "start_time",
                "Waktu booking harus berada dalam jam operasional.",
            ));
        }

        if (request.start_time_minutes - operating_hour.opens_minutes) % interval != 0 {
            return Err(invalid_field(
                "start_time",
                "Waktu mulai harus sesuai interval slot yang tersedia.",
            ));
        }

        let start_at = local_timestamp(request.date, request.start_time_minutes, &time_zone)?;
        let end_at = local_timestamp(
            request.date,
            request.start_time_minutes + request.duration_minutes,
            &time_zone,
        )?;
        let now = laravel::now().timestamp();

        if start_at <= now {
            return Err(invalid_field("start_time", "Waktu booking sudah lewat."));
        }

        let closure_conflict = CourtClosure::query()
            .filter(CourtClosure::court_id.eq(court.id))
            .filter(CourtClosure::starts_at.lt(end_at))
            .filter(CourtClosure::ends_at.gt(start_at))
            .exists()
            .await?;

        if closure_conflict {
            return Err(invalid_field(
                "start_time",
                "Slot bertabrakan dengan penutupan lapangan.",
            ));
        }

        let booking_conflict = Booking::query()
            .filter(Booking::court_id.eq(court.id))
            .filter(Booking::start_at.lt(end_at))
            .filter(Booking::end_at.gt(start_at))
            .filter(blocking_bookings_condition(now))
            .exists()
            .await?;

        if booking_conflict {
            return Err(invalid_field(
                "start_time",
                "Slot sudah tidak tersedia. Silakan pilih slot lain.",
            ));
        }

        let rules = load_pricing_rules(&court, request.date).await?;
        let total_price = calculate_total_price(
            &court,
            &rules,
            request.date,
            request.start_time_minutes,
            request.duration_minutes,
        );
        let (dp_amount, remaining_amount) = split_dp(total_price, config.dp_percentage);
        let expires_at = laravel::now().plus(config.hold_minutes.max(1).minutes()).timestamp();

        let date_part = request.date.format("%Y%m%d");
        let booking_code = format!("PC-{}-{}", date_part, laravel::str::random(8).to_uppercase());
        let payment_code = format!("PAY-{}-{}", date_part, laravel::str::random(8).to_uppercase());

        let booking = create!(Booking {
            booking_code,
            user_id: request.user_id,
            venue_id: venue.id,
            court_id: court.id,
            start_at,
            end_at,
            duration_minutes: request.duration_minutes,
            total_price,
            dp_amount,
            remaining_amount,
            booking_status: BookingStatus::PendingPayment,
            expires_at: Some(expires_at),
            notes: request.notes.clone(),
        })
        .await?;

        create!(BookingStatusLog {
            booking_id: booking.id,
            old_status: None::<BookingStatus>,
            new_status: BookingStatus::PendingPayment,
            changed_by: Some(request.user_id),
            note: Some("Booking hold created, awaiting DP payment.".to_string()),
        })
        .await?;

        create!(Payment {
            booking_id: booking.id,
            payment_code,
            gateway: "sandbox".to_string(),
            gateway_reference: None::<String>,
            payment_type: PaymentType::Dp,
            amount: dp_amount,
            payment_status: PaymentStatus::Pending,
            payment_url: None::<String>,
            paid_at: None::<Timestamp>,
            expired_at: Some(expires_at),
        })
        .await?;

        Ok(booking)
    })
    .await
}

/// Menandai reservation hold yang kedaluwarsa dan melepas slotnya.
pub async fn expire_stale_holds() -> laravel::Result<u64> {
    let now = laravel::now().timestamp();
    let stale = Booking::query()
        .filter(Booking::booking_status.eq(BookingStatus::PendingPayment))
        .filter(Booking::expires_at.is_not_null())
        .filter(Booking::expires_at.le(now))
        .get()
        .await?;

    let mut expired_count = 0;

    for booking in stale {
        let booking_id = booking.id;
        let did_expire = db::transaction(async |_tx| {
            let Some(mut booking) = Booking::query()
                .filter(Booking::id.eq(booking_id))
                .filter(Booking::booking_status.eq(BookingStatus::PendingPayment))
                .filter(Booking::expires_at.le(now))
                .lock_for_update()
                .first()
                .await?
            else {
                return Ok(false);
            };

            update!(booking {
                booking_status: BookingStatus::Expired,
            })
            .await?;

            create!(BookingStatusLog {
                booking_id: booking.id,
                old_status: Some(BookingStatus::PendingPayment),
                new_status: BookingStatus::Expired,
                changed_by: None::<u64>,
                note: Some("Reservation hold expired.".to_string()),
            })
            .await?;

            update!(Payment::query()
                .filter(Payment::booking_id.eq(booking.id))
                .filter(Payment::payment_status.eq(PaymentStatus::Pending))
            {
                payment_status: PaymentStatus::Expired,
            })
            .await?;

            Ok(true)
        })
        .await?;

        if did_expire {
            expired_count += 1;
        }
    }

    Ok(expired_count)
}
