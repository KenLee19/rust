use app::models::{Court, CourtClosure, User, Venue};
use laravel::testing::prelude::*;
use laravel::time::Timestamp;

async fn court_with_venue() -> laravel::Result<Court> {
    let venue = Venue::factory().create().await?;

    Court::factory().for_(Court::venue, &venue).create().await
}

#[laravel::test]
async fn admins_can_schedule_update_and_remove_closures(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let court = court_with_venue().await?;
    let court_id = court.id.to_string();

    app.post("/admin/court-closures")
        .acting_as(&admin)
        .form([
            ("court_id", court_id.as_str()),
            ("reason", "Resurfacing maintenance"),
            ("starts_at", "2026-12-27T08:00"),
            ("ends_at", "2026-12-27T11:30"),
        ])
        .await
        .assert_redirect_to("/admin/court-closures");

    let closure = CourtClosure::first_where(CourtClosure::court_id.eq(court.id))
        .await?
        .expect("the closure should exist");

    assert_eq!(closure.reason, "Resurfacing maintenance");
    assert_eq!(closure.starts_at, "2026-12-27T01:00:00Z".parse::<Timestamp>()?);
    assert_eq!(closure.ends_at, "2026-12-27T04:30:00Z".parse::<Timestamp>()?);
    assert_eq!(closure.created_by, Some(admin.id));

    app.put(format!("/admin/court-closures/{}", closure.id))
        .acting_as(&admin)
        .form([
            ("court_id", court_id.as_str()),
            ("reason", "Private event"),
            ("starts_at", "2026-12-28T09:00"),
            ("ends_at", "2026-12-28T10:00"),
        ])
        .await
        .assert_redirect_to("/admin/court-closures");

    let updated = CourtClosure::find_or_fail(closure.id).await?;
    assert_eq!(updated.reason, "Private event");
    assert_eq!(updated.starts_at, "2026-12-28T02:00:00Z".parse::<Timestamp>()?);
    assert_eq!(updated.ends_at, "2026-12-28T03:00:00Z".parse::<Timestamp>()?);

    app.delete(format!("/admin/court-closures/{}", closure.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/court-closures");

    app.assert_model_missing(&updated).await;

    Ok(())
}

#[laravel::test]
async fn closure_forms_validate_courts_and_datetime_formats(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let court = court_with_venue().await?;
    let court_id = court.id.to_string();

    app.post("/admin/court-closures")
        .acting_as(&admin)
        .from("/admin/court-closures")
        .form([
            ("court_id", "999999"),
            ("reason", ""),
            ("starts_at", "27/12/2026 08:00"),
            ("ends_at", "2026-12-27T11:30"),
        ])
        .await
        .assert_redirect_back_with_errors(&["court_id", "reason", "starts_at"]);

    app.post("/admin/court-closures")
        .acting_as(&admin)
        .from("/admin/court-closures")
        .form([
            ("court_id", court_id.as_str()),
            ("reason", "Maintenance"),
            ("starts_at", "2026-12-27T08:00"),
            ("ends_at", "27/12/2026 11:30"),
        ])
        .await
        .assert_redirect_back_with_errors(&["ends_at"]);

    Ok(())
}

#[laravel::test]
async fn staff_can_review_closures_but_cannot_manage_them(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let court = court_with_venue().await?;
    let court_id = court.id.to_string();

    app.get("/admin/court-closures")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Closures")
        .has("closures");

    app.post("/admin/court-closures")
        .acting_as(&staff)
        .form([
            ("court_id", court_id.as_str()),
            ("reason", "Maintenance"),
            ("starts_at", "2026-12-27T08:00"),
            ("ends_at", "2026-12-27T10:00"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}
