use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Court, CourtStatus, Facility, OperatingHour, PricingRule, Role, User, Venue};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let accounts = [
        ("Administrator", "admin@padelcourt.test", "+6281234567801", Role::Admin),
        ("Court Staff", "staff@padelcourt.test", "+6281234567802", Role::Staff),
        (
            "Demo Customer",
            "customer@padelcourt.test",
            "+6281234567803",
            Role::Customer,
        ),
    ];

    for (name, email, phone, role) in accounts {
        User::first_or_create(
            User::email.eq(email),
            create!(User::factory() {
                name,
                email,
                phone: Some(phone),
                role,
                password: "password",
            }),
        )
        .await?;
    }

    let venue = Venue::first_or_create(
        Venue::slug.eq("padel-arena-jakarta"),
        create!(Venue {
            name: "Padel Arena Jakarta",
            slug: "padel-arena-jakarta",
            address: "Jl. Sudirman Kav. 52, Jakarta Selatan",
            description: Some("Four indoor padel courts with locker rooms, showers, and a courtside cafe."),
            phone: Some("+6281234567800"),
            timezone: "Asia/Jakarta",
            is_active: true,
        }),
    )
    .await?;

    let courts = [
        ("Court A", "COURT-A", 200_000),
        ("Court B", "COURT-B", 200_000),
        ("Court C", "COURT-C", 250_000),
        ("Court D", "COURT-D", 250_000),
    ];

    let mut court_ids = Vec::new();

    for (name, code, hourly_price) in courts {
        let court = Court::first_or_create(
            Court::code.eq(code),
            create!(Court {
                venue: &venue,
                name,
                code,
                description: Some("Indoor padel court with glass walls and LED lighting."),
                hourly_price,
                status: CourtStatus::Active,
            }),
        )
        .await?;

        court_ids.push(court.id);
    }

    let facilities = ["Locker room", "Shower", "Parking", "Pro shop", "Cafe"];

    let mut facility_ids = Vec::new();

    for name in facilities {
        let facility = Facility::first_or_create(Facility::name.eq(name), create!(Facility { name })).await?;

        facility_ids.push(facility.id);
    }

    for court_id in &court_ids {
        Court::query()
            .find_or_fail(*court_id)
            .await?
            .facilities()
            .sync(&facility_ids)
            .await?;
    }

    for day_of_week in 0..7 {
        OperatingHour::first_or_create(
            OperatingHour::venue_id.eq(venue.id) & OperatingHour::day_of_week.eq(day_of_week),
            create!(OperatingHour {
                venue: &venue,
                day_of_week,
                opens_minutes: 420,
                closes_minutes: 1380,
                is_closed: false,
            }),
        )
        .await?;
    }

    let effective_from = laravel::time::today();

    for court_id in &court_ids {
        PricingRule::first_or_create(
            PricingRule::court_id.eq(Some(*court_id)) & PricingRule::day_of_week.is_null(),
            create!(PricingRule {
                court_id: Some(*court_id),
                day_of_week: None,
                starts_minutes: None,
                closes_minutes: None,
                price_per_hour: 200_000,
                effective_from,
                effective_until: None,
                is_active: true,
            }),
        )
        .await?;
    }

    Ok(())
}
