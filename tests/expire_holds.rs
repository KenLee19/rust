use app::jobs::ExpireBookingHolds;
use app::models::{
    Booking, BookingStatus, BookingStatusLog, Court, OperatingHour, Payment, PaymentStatus, PaymentType, User, Venue,
};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::{Timestamp, ToSpan};

fn ts(value: &str) -> Timestamp {
    value.parse().expect("a valid timestamp")
}

async fn seed_pending_booking(
    user: &User,
    venue: &Venue,
    court: &Court,
    start_at: &str,
    expires_at: &str,
) -> laravel::Result<Booking> {
    let start = ts(start_at);
    let booking = create!(Booking {
        booking_code: format!("PC-T-{}", laravel::str::random(8).to_uppercase()),
        user_id: user.id,
        venue_id: venue.id,
        court_id: court.id,
        start_at: start,
        end_at: start.plus(1.hours()),
        duration_minutes: 60,
        total_price: 200_000,
        dp_amount: 60_000,
        remaining_amount: 140_000,
        booking_status: BookingStatus::PendingPayment,
        expires_at: Some(ts(expires_at)),
        notes: None::<String>,
    })
    .await?;

    create!(Payment {
        booking_id: booking.id,
        payment_code: format!("PAY-T-{}", laravel::str::random(8).to_uppercase()),
        gateway: "sandbox".to_string(),
        gateway_reference: None::<String>,
        payment_type: PaymentType::Dp,
        amount: 60_000,
        payment_status: PaymentStatus::Pending,
        payment_url: None::<String>,
        paid_at: None::<Timestamp>,
        expired_at: Some(ts(expires_at)),
    })
    .await?;

    Ok(booking)
}

#[laravel::test]
async fn expire_holds_job_expires_only_due_pending_bookings_and_releases_slots(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;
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
            opens_minutes: 480,
            closes_minutes: 1320,
            is_closed: false,
        })
        .await?;
    }

    app.travel_to(ts("2026-12-29T01:00:00Z"));

    let due = seed_pending_booking(&user, &venue, &court, "2026-12-30T02:00:00Z", "2026-12-29T01:10:00Z").await?;
    let future = seed_pending_booking(&user, &venue, &court, "2026-12-30T03:00:00Z", "2026-12-29T01:20:00Z").await?;

    let confirmed = create!(Booking {
        booking_code: format!("PC-T-{}", laravel::str::random(8).to_uppercase()),
        user_id: user.id,
        venue_id: venue.id,
        court_id: court.id,
        start_at: ts("2026-12-30T04:00:00Z"),
        end_at: ts("2026-12-30T05:00:00Z"),
        duration_minutes: 60,
        total_price: 200_000,
        dp_amount: 60_000,
        remaining_amount: 140_000,
        booking_status: BookingStatus::Confirmed,
        expires_at: None::<Timestamp>,
        notes: None::<String>,
    })
    .await?;

    app.job(ExpireBookingHolds).await.assert_succeeded();

    let due_after = Booking::find_or_fail(due.id).await?;
    assert_eq!(due_after.booking_status, BookingStatus::PendingPayment);
    let due_payment = Payment::first_where(Payment::booking_id.eq(due.id))
        .await?
        .expect("the payment should exist");
    assert_eq!(due_payment.payment_status, PaymentStatus::Pending);

    app.travel(10.minutes());
    app.job(ExpireBookingHolds).await.assert_succeeded();

    let due_after = Booking::find_or_fail(due.id).await?;
    assert_eq!(due_after.booking_status, BookingStatus::Expired);

    let due_payment = Payment::first_where(Payment::booking_id.eq(due.id))
        .await?
        .expect("the payment should exist");
    assert_eq!(due_payment.payment_status, PaymentStatus::Expired);

    let log = BookingStatusLog::first_where(BookingStatusLog::booking_id.eq(due.id))
        .await?
        .expect("the status log should exist");
    assert_eq!(log.old_status, Some(BookingStatus::PendingPayment));
    assert_eq!(log.new_status, BookingStatus::Expired);
    assert_eq!(log.changed_by, None);

    let future_after = Booking::find_or_fail(future.id).await?;
    assert_eq!(future_after.booking_status, BookingStatus::PendingPayment);
    let confirmed_after = Booking::find_or_fail(confirmed.id).await?;
    assert_eq!(confirmed_after.booking_status, BookingStatus::Confirmed);

    app.get(format!(
        "/booking/courts/{}/availability?date=2026-12-30&duration_minutes=60",
        court.id
    ))
    .acting_as(&user)
    .await
    .assert_ok()
    .assert_json_path("slots.0.start_time", "08:00")
    .assert_json_path("slots.0.status", "available")
    .assert_json_path("slots.2.start_time", "09:00")
    .assert_json_path("slots.2.status", "available")
    .assert_json_path("slots.3.start_time", "09:30")
    .assert_json_path("slots.3.status", "held")
    .assert_json_path("slots.6.start_time", "11:00")
    .assert_json_path("slots.6.status", "booked");

    Ok(())
}
