use laravel::auth::Authenticated;
use laravel::config::Section;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::civil;
use laravel::validation::invalid;
use serde::Serialize;

use crate::actions::bookings::{self, AvailabilityResponse, BookingRequest};
use crate::config::booking::BookingConfig;
use crate::models::{Booking, BookingPolicy, Court, User, Venue};

#[laravel::query]
pub struct AvailabilityQuery {
    pub date: civil::Date,
    pub duration_minutes: Option<i32>,
}

/// Parameter input untuk membuat booking baru.
#[laravel::input]
#[validate(authorize(BookingPolicy::create))]
pub struct StoreBooking {
    #[validate(required, exists(Court::id))]
    pub court_id: u64,
    #[validate(required)]
    pub date: civil::Date,
    #[validate(required, date_format("%H:%M"))]
    pub start_time: String,
    #[validate(required)]
    pub duration_minutes: i32,
    #[validate(max_length(1000))]
    pub notes: Option<String>,
}

#[derive(Serialize)]
pub struct BookingSettings {
    pub hold_minutes: i64,
    pub dp_percentage: i64,
    pub slot_interval_minutes: i32,
    pub min_duration_minutes: i32,
    pub max_duration_minutes: i32,
}

impl From<&BookingConfig> for BookingSettings {
    fn from(config: &BookingConfig) -> Self {
        Self {
            hold_minutes: config.hold_minutes,
            dp_percentage: config.dp_percentage,
            slot_interval_minutes: config.slot_interval_minutes,
            min_duration_minutes: config.min_duration_minutes,
            max_duration_minutes: config.max_duration_minutes,
        }
    }
}

/// Halaman kalender ketersediaan (customer).
pub async fn calendar(
    Authenticated(_user): Authenticated<User>,
    config: Section<BookingConfig>,
) -> laravel::Result<Page> {
    let courts = Court::query()
        .with(Court::venue)
        .order_by(Court::name.asc())
        .get()
        .await?;

    let settings = BookingSettings::from(&*config);

    Ok(inertia::render(
        "Customer/Booking/Calendar",
        props! { courts, settings },
    ))
}

/// Endpoint JSON: daftar slot pada jam operasional untuk suatu court dan tanggal.
pub async fn availability(
    court: Court,
    Query(query): Query<AvailabilityQuery>,
    Authenticated(_user): Authenticated<User>,
    config: Section<BookingConfig>,
) -> laravel::Result<Json<AvailabilityResponse>> {
    let venue = Venue::find_or_fail(court.venue_id).await?;
    let response = bookings::availability(&court, &venue, query.date, query.duration_minutes, &config).await?;

    Ok(Json(response))
}

/// Membuat booking baru dengan reservation hold (status pending_payment).
pub async fn store(
    Authenticated(user): Authenticated<User>,
    config: Section<BookingConfig>,
    Valid(input): Valid<StoreBooking>,
) -> laravel::Result<Redirect> {
    let Some(start_time_minutes) = bookings::time_to_minutes(&input.start_time) else {
        invalid!(start_time => "Format waktu tidak valid.");
    };

    let notes = input
        .notes
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(ToOwned::to_owned);

    let booking = bookings::hold_booking(
        BookingRequest {
            user_id: user.id,
            court_id: input.court_id,
            date: input.date,
            start_time_minutes,
            duration_minutes: input.duration_minutes,
            notes,
        },
        &config,
    )
    .await?;

    inertia::flash("status", "Booking dibuat. Silakan selesaikan pembayaran DP.")?;
    Ok(redirect!(show, booking.id))
}

/// Riwayat booking pelanggan yang login.
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let bookings = Booking::query()
        .filter(Booking::user_id.eq(user.id))
        .with((Booking::court, Booking::venue, Booking::payments))
        .order_by(Booking::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render("Customer/MyBookings", props! { bookings }))
}

/// Detail booking.
pub async fn show(booking: Booking, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(BookingPolicy::view, &booking).await?;

    let booking = Booking::query()
        .with((Booking::court, Booking::venue, Booking::payments))
        .find_or_fail(booking.id)
        .await?;

    Ok(inertia::render("Customer/Booking/Detail", props! { booking }))
}
