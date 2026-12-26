use app::models::{Court, CourtStatus, Facility, User, Venue};
use laravel::model::create;
use laravel::testing::prelude::*;

async fn admin() -> laravel::Result<User> {
    User::factory().admin().create().await
}

#[laravel::test]
async fn admins_can_create_update_and_delete_courts(app: Application) -> laravel::Result<()> {
    let admin = admin().await?;
    let venue = Venue::factory().create().await?;
    let shower = create!(Facility { name: "Shower" }).await?;
    let parking = create!(Facility { name: "Parking" }).await?;

    let venue_id = venue.id.to_string();
    let shower_id = shower.id.to_string();
    let parking_id = parking.id.to_string();

    app.post("/admin/courts")
        .acting_as(&admin)
        .form([
            ("venue_id", venue_id.as_str()),
            ("name", "Court A"),
            ("code", "COURT-A"),
            ("description", "Indoor court."),
            ("hourly_price", "200000"),
            ("status", "active"),
            ("facility_ids[0]", shower_id.as_str()),
            ("facility_ids[1]", parking_id.as_str()),
        ])
        .await
        .assert_redirect_to("/admin/courts");

    let court = Court::first_where(Court::code.eq("COURT-A"))
        .await?
        .expect("the court should exist");

    assert_eq!(court.venue_id, venue.id);
    assert_eq!(court.hourly_price, 200_000);
    assert!(matches!(court.status, CourtStatus::Active));

    let loaded = Court::query().with(Court::facilities).find_or_fail(court.id).await?;
    assert_eq!(loaded.facilities.len(), 2);
    assert!(loaded.facilities.iter().any(|facility| facility.id == shower.id));
    assert!(loaded.facilities.iter().any(|facility| facility.id == parking.id));

    app.put(format!("/admin/courts/{}", court.id))
        .acting_as(&admin)
        .form([
            ("venue_id", venue_id.as_str()),
            ("name", "Court A Prime"),
            ("code", "COURT-A"),
            ("hourly_price", "225000"),
            ("status", "maintenance"),
            ("facility_ids[0]", parking_id.as_str()),
            ("facility_ids[1]", shower_id.as_str()),
        ])
        .await
        .assert_redirect_to("/admin/courts");

    let updated = Court::query().with(Court::facilities).find_or_fail(court.id).await?;
    assert_eq!(updated.name, "Court A Prime");
    assert_eq!(updated.hourly_price, 225_000);
    assert!(matches!(updated.status, CourtStatus::Maintenance));
    assert_eq!(updated.facilities.len(), 2);

    app.delete(format!("/admin/courts/{}", court.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/courts");

    app.assert_model_missing(&updated).await;

    Ok(())
}

#[laravel::test]
async fn court_forms_validate_codes_venues_prices_and_statuses(app: Application) -> laravel::Result<()> {
    let admin = admin().await?;
    let venue = Venue::factory().create().await?;
    let venue_id = venue.id.to_string();

    create!(Court::factory() { code: "TAKEN" }).await?;

    app.post("/admin/courts")
        .acting_as(&admin)
        .from("/admin/courts/create")
        .form([
            ("venue_id", "999999"),
            ("name", ""),
            ("code", "TAKEN"),
            ("hourly_price", "0"),
            ("status", "destroyed"),
        ])
        .await
        .assert_redirect_back_with_errors(&["venue_id", "name", "code", "hourly_price", "status"]);

    app.post("/admin/courts")
        .acting_as(&admin)
        .from("/admin/courts/create")
        .form([
            ("venue_id", venue_id.as_str()),
            ("name", "Court B"),
            ("code", "COURT-B"),
            ("hourly_price", "150000"),
            ("status", "active"),
        ])
        .await
        .assert_redirect_to("/admin/courts");

    Ok(())
}

#[laravel::test]
async fn staff_can_review_courts_but_cannot_manage_them(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let venue = Venue::factory().create().await?;
    let venue_id = venue.id.to_string();

    app.get("/admin/courts")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Courts")
        .has("courts");

    app.post("/admin/courts")
        .acting_as(&staff)
        .from("/admin/courts/create")
        .form([
            ("venue_id", venue_id.as_str()),
            ("name", "Court A"),
            ("code", "COURT-A"),
            ("hourly_price", "200000"),
            ("status", "active"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}
