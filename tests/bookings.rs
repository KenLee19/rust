use app::actions::bookings;
use app::config::booking::BookingConfig;
use app::models::{
    Booking, BookingStatus, BookingStatusLog, Court, CourtClosure, OperatingHour, Payment, PaymentStatus, PaymentType,
    PricingRule, User, Venue,
};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::{Timestamp, ToSpan, civil};

struct Fixture {
    venue: Venue,
    court: Court,
}

fn ts(value: &str) -> Timestamp {
    value.parse().expect("a valid timestamp")
}

fn date(value: &str) -> civil::Date {
    value.parse().expect("a valid date")
}

async fn court_fixture(open_minutes: i32, close_minutes: i32) -> laravel::Result<Fixture> {
    let venue = Venue::factory().create().await?;
    let court = Court::factory()
        .for_(Court::venue, &venue)
        .state(|court, _| court.hourly_price(200_000))
        .create()
        .await?;

    for day in 0..7 {
        create!(OperatingHour {
            venue_id: venue.id,
            day_of_week: day,
            opens_minutes: open_minutes,
            closes_minutes: close_minutes,
            is_closed: false,
        })
        .await?;
    }

    Ok(Fixture { venue, court })
}

async fn seed_booking(
    user: &User,
    venue: &Venue,
    court: &Court,
    start_at: &str,
    duration_minutes: i32,
    status: BookingStatus,
    expires_at: Option<&str>,
) -> laravel::Result<Booking> {
    let start_at = ts(start_at);
    create!(Booking {
        booking_code: format!("PC-T-{}", laravel::str::random(8).to_uppercase()),
        user_id: user.id,
        venue_id: venue.id,
        court_id: court.id,
        start_at,
        end_at: start_at.plus(duration_minutes.minutes()),
        duration_minutes,
        total_price: 200_000,
        dp_amount: 60_000,
        remaining_amount: 140_000,
        booking_status: status,
        expires_at: expires_at.map(ts),
        notes: None::<String>,
    })
    .await
}

fn app_with_booking_settings() -> Application {
    app::testing::configure()
        .with_env("BOOKING_DP_PERCENTAGE", "25")
        .with_env("BOOKING_HOLD_MINUTES", "15")
        .create()
}

#[laravel::test]
fn dp_split_and_duration_validation_use_integer_rupiah_and_config() {
    let config = BookingConfig {
        hold_minutes: 10,
        dp_percentage: 30,
        slot_interval_minutes: 30,
        min_duration_minutes: 60,
        max_duration_minutes: 240,
    };

    assert_eq!(bookings::split_dp(400_000, 30), (120_000, 280_000));
    assert_eq!(bookings::split_dp(333_333, 30), (99_999, 233_334));
    assert!(bookings::duration_in_range(&config, 60));
    assert!(bookings::duration_in_range(&config, 240));
    assert!(!bookings::duration_in_range(&config, 30));
    assert!(!bookings::duration_in_range(&config, 300));
    assert!(bookings::duration_aligned(&config, 90));
    assert!(!bookings::duration_aligned(&config, 75));
    assert_eq!(bookings::time_to_minutes("09:30"), Some(570));
    assert_eq!(bookings::time_to_minutes("9:30"), None);
    assert_eq!(bookings::time_to_minutes("24:00"), None);
}

async fn post_booking_expecting_error(
    app: &Application,
    user: &User,
    court_id: &str,
    date_value: &str,
    start_time: &str,
    duration: &str,
    field: &str,
) {
    app.post("/booking")
        .acting_as(user)
        .from("/booking")
        .form([
            ("court_id", court_id),
            ("date", date_value),
            ("start_time", start_time),
            ("duration_minutes", duration),
            ("notes", ""),
        ])
        .await
        .assert_redirect_back_with_errors(&[field]);
}

#[laravel::test]
async fn calendar_page_lists_courts_and_booking_settings(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let fixture = court_fixture(480, 1320).await?;

    app.get("/booking")
        .acting_as(&customer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/Booking/Calendar")
        .has("courts")
        .has_count("courts", 1)
        .equals("courts.0.id", fixture.court.id)
        .equals("courts.0.venue.id", fixture.venue.id)
        .equals("settings.hold_minutes", 10)
        .equals("settings.dp_percentage", 30)
        .equals("settings.slot_interval_minutes", 30)
        .equals("settings.min_duration_minutes", 60)
        .equals("settings.max_duration_minutes", 240);

    Ok(())
}

#[laravel::test]
async fn availability_reports_available_held_booked_closed_slots_and_ignores_expired_holds(
    app: Application,
) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let fixture = court_fixture(480, 720).await?;
    let court = &fixture.court;
    let venue = &fixture.venue;

    app.travel_to(ts("2026-12-29T01:00:00Z"));

    seed_booking(
        &customer,
        venue,
        court,
        "2026-12-30T01:00:00Z",
        60,
        BookingStatus::PendingPayment,
        Some("2026-12-28T23:55:00Z"),
    )
    .await?;
    seed_booking(
        &customer,
        venue,
        court,
        "2026-12-30T02:00:00Z",
        60,
        BookingStatus::Confirmed,
        None,
    )
    .await?;
    seed_booking(
        &customer,
        venue,
        court,
        "2026-12-30T03:00:00Z",
        60,
        BookingStatus::PendingPayment,
        Some("2026-12-29T01:10:00Z"),
    )
    .await?;

    create!(CourtClosure {
        court_id: court.id,
        reason: "Resurfacing".to_string(),
        starts_at: ts("2026-12-30T04:00:00Z"),
        ends_at: ts("2026-12-30T04:30:00Z"),
        created_by: None::<u64>,
    })
    .await?;

    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=60",
        court.id
    ))
    .acting_as(&customer)
    .await
    .assert_ok()
    .assert_json_path("date", "2026-12-30")
    .assert_json_path("timezone", "Asia/Jakarta")
    .assert_json_path("is_open", true)
    .assert_json_count_at("slots", 7)
    .assert_json_path("slots.0.start_time", "08:00")
    .assert_json_path("slots.0.end_time", "09:00")
    .assert_json_path("slots.0.status", "available")
    .assert_json_path("slots.0.price", 200_000)
    .assert_json_path("slots.1.status", "booked")
    .assert_json_path("slots.2.status", "booked")
    .assert_json_path("slots.3.status", "booked")
    .assert_json_path("slots.4.status", "held")
    .assert_json_path("slots.5.status", "closed")
    .assert_json_path("slots.6.status", "closed");

    Ok(())
}

#[laravel::test]
async fn availability_marks_maintenance_and_closed_courts_and_validates_duration(
    app: Application,
) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let fixture = court_fixture(480, 720).await?;

    app.travel_to(ts("2026-12-29T01:00:00Z"));

    let maintenance_court = Court::factory()
        .for_(Court::venue, &fixture.venue)
        .maintenance()
        .create()
        .await?;
    let inactive_court = Court::factory()
        .for_(Court::venue, &fixture.venue)
        .inactive()
        .create()
        .await?;

    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=60",
        maintenance_court.id
    ))
    .acting_as(&customer)
    .await
    .assert_ok()
    .assert_json_count_at("slots", 7)
    .assert_json_path("slots.0.status", "maintenance")
    .assert_json_path("slots.6.status", "maintenance");

    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=60",
        inactive_court.id
    ))
    .acting_as(&customer)
    .await
    .assert_ok()
    .assert_json_count_at("slots", 7)
    .assert_json_path("slots.0.status", "closed");

    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=45",
        fixture.court.id
    ))
    .acting_as(&customer)
    .header("accept", "application/json")
    .await
    .assert_status(400);

    let closed_venue = Venue::factory().create().await?;
    let closed_court = Court::factory().for_(Court::venue, &closed_venue).create().await?;
    create!(OperatingHour {
        venue_id: closed_venue.id,
        day_of_week: 3,
        opens_minutes: 480,
        closes_minutes: 720,
        is_closed: true,
    })
    .await?;

    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=60",
        closed_court.id
    ))
    .acting_as(&customer)
    .await
    .assert_ok()
    .assert_json_path("is_open", false)
    .assert_json_count_at("slots", 0);

    Ok(())
}

#[laravel::test]
async fn customers_can_create_pending_booking_with_integer_price_split_audit_log_and_payment(
    app: Application,
) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let other_customer = User::factory().create().await?;
    let fixture = court_fixture(480, 1320).await?;
    let court = &fixture.court;

    create!(PricingRule {
        court_id: Some(court.id),
        day_of_week: None,
        starts_minutes: None,
        closes_minutes: None,
        price_per_hour: 150_000,
        effective_from: date("2026-01-01"),
        effective_until: None::<civil::Date>,
        is_active: true,
    })
    .await?;
    create!(PricingRule {
        court_id: Some(court.id),
        day_of_week: Some(3),
        starts_minutes: Some(600),
        closes_minutes: Some(720),
        price_per_hour: 250_000,
        effective_from: date("2026-01-01"),
        effective_until: None::<civil::Date>,
        is_active: true,
    })
    .await?;
    create!(PricingRule {
        court_id: None::<u64>,
        day_of_week: None,
        starts_minutes: None,
        closes_minutes: None,
        price_per_hour: 90_000,
        effective_from: date("2026-01-01"),
        effective_until: None::<civil::Date>,
        is_active: true,
    })
    .await?;

    app.travel_to(ts("2026-12-29T01:00:00Z"));
    let court_id = court.id.to_string();

    app.post("/booking")
        .acting_as(&customer)
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "120"),
            ("notes", "  Bring rackets  "),
        ])
        .await
        .assert_redirect();

    let booking = Booking::query()
        .filter(Booking::user_id.eq(customer.id))
        .first_or_fail()
        .await?;

    assert!(booking.booking_code.starts_with("PC-20261230-"));
    assert_eq!(booking.user_id, customer.id);
    assert_eq!(booking.venue_id, fixture.venue.id);
    assert_eq!(booking.court_id, court.id);
    assert_eq!(booking.start_at, ts("2026-12-30T02:00:00Z"));
    assert_eq!(booking.end_at, ts("2026-12-30T04:00:00Z"));
    assert_eq!(booking.duration_minutes, 120);
    assert_eq!(booking.total_price, 400_000);
    assert_eq!(booking.dp_amount, 120_000);
    assert_eq!(booking.remaining_amount, 280_000);
    assert_eq!(booking.booking_status, BookingStatus::PendingPayment);
    assert_eq!(booking.expires_at, Some(ts("2026-12-29T01:10:00Z")));
    assert_eq!(booking.notes.as_deref(), Some("Bring rackets"));

    let logs = BookingStatusLog::query()
        .filter(BookingStatusLog::booking_id.eq(booking.id))
        .get()
        .await?;
    assert_eq!(logs.len(), 1);
    assert_eq!(logs[0].old_status, None);
    assert_eq!(logs[0].new_status, BookingStatus::PendingPayment);
    assert_eq!(logs[0].changed_by, Some(customer.id));
    assert_eq!(logs[0].booking_id, booking.id);

    let payment = Payment::query()
        .filter(Payment::booking_id.eq(booking.id))
        .first_or_fail()
        .await?;
    assert!(payment.payment_code.starts_with("PAY-20261230-"));
    assert_eq!(payment.payment_type, PaymentType::Dp);
    assert_eq!(payment.amount, 120_000);
    assert_eq!(payment.payment_status, PaymentStatus::Pending);
    assert_eq!(payment.expired_at, Some(ts("2026-12-29T01:10:00Z")));
    assert_eq!(payment.gateway, "sandbox");

    app.post("/booking")
        .acting_as(&other_customer)
        .from("/booking")
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:30"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect_back_with_errors(&["start_time"]);

    assert_eq!(Booking::query().count().await?, 1);
    assert_eq!(Payment::query().count().await?, 1);
    assert_eq!(BookingStatusLog::query().count().await?, 1);

    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=120",
        court.id
    ))
    .acting_as(&other_customer)
    .await
    .assert_ok()
    .assert_json_path("slots.0.status", "held")
    .assert_json_path("slots.0.price", 300_000)
    .assert_json_path("slots.3.status", "held");

    app.get(format!("/booking/{}", booking.id))
        .acting_as(&customer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/Booking/Detail")
        .equals("booking.id", booking.id)
        .equals("booking.total_price", 400_000)
        .equals("booking.payments.0.amount", 120_000);

    Ok(())
}

#[laravel::test(app = app_with_booking_settings)]
async fn booking_settings_come_from_environment_configuration(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let fixture = court_fixture(480, 1320).await?;
    app.travel_to(ts("2026-12-29T01:00:00Z"));

    let court_id = fixture.court.id.to_string();
    app.post("/booking")
        .acting_as(&customer)
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect();

    let booking = Booking::query()
        .filter(Booking::user_id.eq(customer.id))
        .first_or_fail()
        .await?;

    assert_eq!(booking.total_price, 200_000);
    assert_eq!(booking.dp_amount, 50_000);
    assert_eq!(booking.remaining_amount, 150_000);
    assert_eq!(booking.expires_at, Some(ts("2026-12-29T01:15:00Z")));

    Ok(())
}

#[laravel::test]
async fn adjacent_booking_slots_do_not_conflict_with_half_open_interval(app: Application) -> laravel::Result<()> {
    let first_customer = User::factory().create().await?;
    let second_customer = User::factory().create().await?;
    let fixture = court_fixture(480, 1320).await?;
    app.travel_to(ts("2026-12-29T01:00:00Z"));

    seed_booking(
        &first_customer,
        &fixture.venue,
        &fixture.court,
        "2026-12-30T02:00:00Z",
        60,
        BookingStatus::Confirmed,
        None,
    )
    .await?;

    let court_id = fixture.court.id.to_string();

    app.post("/booking")
        .acting_as(&second_customer)
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "10:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect();

    app.post("/booking")
        .acting_as(&second_customer)
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "08:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect();

    assert_eq!(Booking::query().count().await?, 3);

    app.post("/booking")
        .acting_as(&second_customer)
        .from("/booking")
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect_back_with_errors(&["start_time"]);

    assert_eq!(Booking::query().count().await?, 3);

    Ok(())
}

#[laravel::test]
async fn booking_creation_validates_schedule_rules_closures_and_court_state(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let venue = Venue::factory().create().await?;
    let court = Court::factory()
        .for_(Court::venue, &venue)
        .state(|court, _| court.hourly_price(200_000))
        .create()
        .await?;
    let court_id = court.id.to_string();

    for day in [0, 1, 2, 3, 5, 6] {
        create!(OperatingHour {
            venue_id: venue.id,
            day_of_week: day,
            opens_minutes: 480,
            closes_minutes: 720,
            is_closed: false,
        })
        .await?;
    }
    create!(OperatingHour {
        venue_id: venue.id,
        day_of_week: 4,
        opens_minutes: 480,
        closes_minutes: 720,
        is_closed: true,
    })
    .await?;

    create!(CourtClosure {
        court_id: court.id,
        reason: "Resurfacing".to_string(),
        starts_at: ts("2026-12-30T03:00:00Z"),
        ends_at: ts("2026-12-30T04:00:00Z"),
        created_by: None::<u64>,
    })
    .await?;

    app.travel_to(ts("2026-12-29T01:00:00Z"));

    for (date_value, start_time, duration) in [
        ("2026-12-30", "09:00", "30"),
        ("2026-12-30", "09:00", "300"),
        ("2026-12-30", "09:00", "75"),
    ] {
        post_booking_expecting_error(
            &app,
            &customer,
            &court_id,
            date_value,
            start_time,
            duration,
            "duration_minutes",
        )
        .await;
    }

    for (date_value, start_time) in [
        ("2026-12-30", "09:15"),
        ("2026-12-30", "07:30"),
        ("2026-12-30", "11:30"),
        ("2026-12-30", "10:00"),
        ("2026-12-30", "25:00"),
    ] {
        post_booking_expecting_error(&app, &customer, &court_id, date_value, start_time, "60", "start_time").await;
    }

    post_booking_expecting_error(&app, &customer, &court_id, "2026-12-31", "09:00", "60", "date").await;

    let inactive_court = Court::factory().for_(Court::venue, &venue).inactive().create().await?;
    let inactive_court_id = inactive_court.id.to_string();
    app.post("/booking")
        .acting_as(&customer)
        .from("/booking")
        .form([
            ("court_id", inactive_court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect_back_with_errors(&["court_id"]);

    let maintenance_court = Court::factory()
        .for_(Court::venue, &venue)
        .maintenance()
        .create()
        .await?;
    let maintenance_court_id = maintenance_court.id.to_string();
    app.post("/booking")
        .acting_as(&customer)
        .from("/booking")
        .form([
            ("court_id", maintenance_court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect_back_with_errors(&["court_id"]);

    let inactive_venue = Venue::factory().inactive().create().await?;
    let venue_court = Court::factory().for_(Court::venue, &inactive_venue).create().await?;
    let venue_court_id = venue_court.id.to_string();
    app.post("/booking")
        .acting_as(&customer)
        .from("/booking")
        .form([
            ("court_id", venue_court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect_back_with_errors(&["court_id"]);

    app.post("/booking")
        .acting_as(&customer)
        .from("/booking")
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect();

    let created = Booking::query()
        .filter(Booking::user_id.eq(customer.id))
        .first_or_fail()
        .await?;
    assert_eq!(created.court_id, court.id);

    assert_eq!(
        Booking::query()
            .filter(Booking::user_id.eq(customer.id))
            .count()
            .await?,
        1
    );

    app.travel_to(ts("2026-12-30T02:30:00Z"));
    app.post("/booking")
        .acting_as(&customer)
        .from("/booking")
        .form([
            ("court_id", court_id.as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
            ("notes", ""),
        ])
        .await
        .assert_redirect_back_with_errors(&["start_time"]);

    Ok(())
}

#[laravel::test]
async fn staff_and_admins_cannot_create_bookings(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let admin = User::factory().admin().create().await?;
    let fixture = court_fixture(480, 1320).await?;
    app.travel_to(ts("2026-12-29T01:00:00Z"));
    let court_id = fixture.court.id.to_string();

    for user in [&staff, &admin] {
        app.post("/booking")
            .acting_as(user)
            .form([
                ("court_id", court_id.as_str()),
                ("date", "2026-12-30"),
                ("start_time", "09:00"),
                ("duration_minutes", "60"),
                ("notes", ""),
            ])
            .await
            .assert_forbidden();
    }

    assert_eq!(Booking::query().count().await?, 0);

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_to_login_from_booking_routes(app: Application) -> laravel::Result<()> {
    let fixture = court_fixture(480, 1320).await?;

    app.get("/booking").await.assert_redirect_to("/login");
    app.get("/my-bookings").await.assert_redirect_to("/login");
    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=60",
        fixture.court.id
    ))
    .await
    .assert_redirect_to("/login");
    app.post("/booking")
        .form([
            ("court_id", fixture.court.id.to_string().as_str()),
            ("date", "2026-12-30"),
            ("start_time", "09:00"),
            ("duration_minutes", "60"),
        ])
        .await
        .assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn booking_history_is_scoped_to_customer_and_detail_respects_ownership_and_staff_access(
    app: Application,
) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let other_customer = User::factory().create().await?;
    let staff = User::factory().staff().create().await?;
    let admin = User::factory().admin().create().await?;
    let fixture = court_fixture(480, 1320).await?;
    app.travel_to(ts("2026-12-29T01:00:00Z"));

    let booking = seed_booking(
        &customer,
        &fixture.venue,
        &fixture.court,
        "2026-12-30T02:00:00Z",
        60,
        BookingStatus::Confirmed,
        None,
    )
    .await?;
    let other_booking = seed_booking(
        &other_customer,
        &fixture.venue,
        &fixture.court,
        "2026-12-30T04:00:00Z",
        60,
        BookingStatus::Confirmed,
        None,
    )
    .await?;

    app.get("/my-bookings")
        .acting_as(&customer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/MyBookings")
        .has_count("bookings", 1)
        .equals("bookings.0.id", booking.id)
        .equals("bookings.0.booking_code", booking.booking_code);

    app.get("/my-bookings")
        .acting_as(&other_customer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/MyBookings")
        .has_count("bookings", 1)
        .equals("bookings.0.id", other_booking.id);

    app.get(format!("/booking/{}", booking.id))
        .acting_as(&customer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/Booking/Detail")
        .equals("booking.id", booking.id)
        .equals("booking.venue.id", fixture.venue.id)
        .equals("booking.court.id", fixture.court.id);

    app.get(format!("/booking/{}", booking.id))
        .acting_as(&other_customer)
        .await
        .assert_forbidden();

    app.get(format!("/booking/{}", booking.id))
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/Booking/Detail");

    app.get(format!("/booking/{}", booking.id))
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/Booking/Detail");

    app.get(format!("/booking/{}", booking.id))
        .await
        .assert_redirect_to("/login");

    Ok(())
}
