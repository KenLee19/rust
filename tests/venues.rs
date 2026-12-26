use app::models::{User, Venue};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login_from_admin_venue_pages(app: Application) {
    app.get("/admin/venues").await.assert_redirect_to("/login");

    app.post("/admin/venues")
        .form([
            ("name", "Jakarta Padel Club"),
            ("slug", "jakarta-padel-club"),
            ("address", "Jl. Melawai 5"),
            ("timezone", "Asia/Jakarta"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/login");
}

#[laravel::test]
async fn customers_are_forbidden_from_admin_venue_pages(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;

    app.get("/admin/venues").acting_as(&customer).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn staff_can_review_venues_but_cannot_manage_them(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;

    app.get("/admin/venues")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Venues")
        .has("venues");

    app.post("/admin/venues")
        .acting_as(&staff)
        .from("/admin/venues/create")
        .form([
            ("name", "Jakarta Padel Club"),
            ("slug", "jakarta-padel-club"),
            ("address", "Jl. Melawai 5"),
            ("timezone", "Asia/Jakarta"),
            ("is_active", "true"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admins_can_create_update_and_delete_venues(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/admin/venues")
        .acting_as(&admin)
        .form([
            ("name", "Jakarta Padel Club"),
            ("slug", "jakarta-padel-club"),
            ("address", "Jl. Melawai 5"),
            ("description", "Two rooftop padel courts."),
            ("phone", "+6281234567800"),
            ("timezone", "Asia/Jakarta"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/venues");

    let venue = Venue::first_where(Venue::slug.eq("jakarta-padel-club"))
        .await?
        .expect("the venue should exist");

    assert_eq!(venue.name, "Jakarta Padel Club");
    assert_eq!(venue.address, "Jl. Melawai 5");
    assert!(venue.is_active);

    app.put(format!("/admin/venues/{}", venue.id))
        .acting_as(&admin)
        .form([
            ("name", "Jakarta Padel Arena"),
            ("slug", "jakarta-padel-club"),
            ("address", "Jl. Melawai 5A"),
            ("timezone", "Asia/Jakarta"),
            ("is_active", "false"),
        ])
        .await
        .assert_redirect_to("/admin/venues");

    let updated = Venue::find_or_fail(venue.id).await?;
    assert_eq!(updated.name, "Jakarta Padel Arena");
    assert_eq!(updated.address, "Jl. Melawai 5A");
    assert!(!updated.is_active);

    app.delete(format!("/admin/venues/{}", venue.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/venues");

    app.assert_model_missing(&updated).await;

    Ok(())
}

#[laravel::test]
async fn venue_forms_validate_required_fields_slug_format_and_unique_slugs(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    create!(Venue::factory() { slug: "taken-slug" }).await?;

    app.post("/admin/venues")
        .acting_as(&admin)
        .from("/admin/venues/create")
        .form([
            ("name", ""),
            ("slug", "Not A Slug"),
            ("address", ""),
            ("timezone", "Mars/Base"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_back_with_errors(&["name", "slug", "address", "timezone"]);

    app.post("/admin/venues")
        .acting_as(&admin)
        .from("/admin/venues/create")
        .form([
            ("name", "Jakarta Padel Club"),
            ("slug", "taken-slug"),
            ("address", "Jl. Melawai 5"),
            ("timezone", "Asia/Jakarta"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_back_with_errors(&["slug"]);

    Ok(())
}
