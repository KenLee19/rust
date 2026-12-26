use app::models::{OperatingHour, User, Venue};
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_can_create_update_and_remove_operating_hours(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let venue = Venue::factory().create().await?;
    let venue_id = venue.id.to_string();

    app.post("/admin/operating-hours")
        .acting_as(&admin)
        .form([
            ("venue_id", venue_id.as_str()),
            ("day_of_week", "3"),
            ("opens_minutes", "420"),
            ("closes_minutes", "1320"),
            ("is_closed", "false"),
        ])
        .await
        .assert_redirect_to("/admin/operating-hours");

    let hour = OperatingHour::first_where(OperatingHour::venue_id.eq(venue.id) & OperatingHour::day_of_week.eq(3))
        .await?
        .expect("the schedule should exist");

    assert_eq!(hour.opens_minutes, 420);
    assert_eq!(hour.closes_minutes, 1320);
    assert!(!hour.is_closed);

    app.put(format!("/admin/operating-hours/{}", hour.id))
        .acting_as(&admin)
        .form([
            ("venue_id", venue_id.as_str()),
            ("day_of_week", "3"),
            ("opens_minutes", "480"),
            ("closes_minutes", "960"),
            ("is_closed", "true"),
        ])
        .await
        .assert_redirect_to("/admin/operating-hours");

    let updated = OperatingHour::find_or_fail(hour.id).await?;
    assert_eq!(updated.opens_minutes, 480);
    assert_eq!(updated.closes_minutes, 960);
    assert!(updated.is_closed);

    app.delete(format!("/admin/operating-hours/{}", hour.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/operating-hours");

    app.assert_model_missing(&updated).await;

    Ok(())
}

#[laravel::test]
async fn operating_hour_forms_validate_days_and_minute_windows(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let venue = Venue::factory().create().await?;
    let venue_id = venue.id.to_string();

    app.post("/admin/operating-hours")
        .acting_as(&admin)
        .from("/admin/operating-hours")
        .form([
            ("venue_id", venue_id.as_str()),
            ("day_of_week", "9"),
            ("opens_minutes", "420"),
            ("closes_minutes", "1500"),
            ("is_closed", "false"),
        ])
        .await
        .assert_redirect_back_with_errors(&["day_of_week", "closes_minutes"]);

    app.post("/admin/operating-hours")
        .acting_as(&admin)
        .from("/admin/operating-hours")
        .form([
            ("venue_id", "999999"),
            ("day_of_week", "2"),
            ("opens_minutes", "420"),
            ("closes_minutes", "1320"),
            ("is_closed", "false"),
        ])
        .await
        .assert_redirect_back_with_errors(&["venue_id"]);

    Ok(())
}

#[laravel::test]
async fn staff_can_review_operating_hours_but_cannot_manage_them(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let venue = Venue::factory().create().await?;
    let venue_id = venue.id.to_string();

    app.get("/admin/operating-hours")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/OperatingHours")
        .has("hours");

    app.post("/admin/operating-hours")
        .acting_as(&staff)
        .form([
            ("venue_id", venue_id.as_str()),
            ("day_of_week", "1"),
            ("opens_minutes", "420"),
            ("closes_minutes", "1320"),
            ("is_closed", "false"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}
