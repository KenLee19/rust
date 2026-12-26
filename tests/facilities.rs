use app::models::{Facility, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_can_create_update_and_delete_facilities(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/admin/facilities")
        .acting_as(&admin)
        .form([("name", "Locker room")])
        .await
        .assert_redirect_to("/admin/facilities");

    let facility = Facility::first_where(Facility::name.eq("Locker room"))
        .await?
        .expect("the facility should exist");

    app.put(format!("/admin/facilities/{}", facility.id))
        .acting_as(&admin)
        .form([("name", "Premium locker room")])
        .await
        .assert_redirect_to("/admin/facilities");

    let updated = Facility::find_or_fail(facility.id).await?;
    assert_eq!(updated.name, "Premium locker room");

    app.delete(format!("/admin/facilities/{}", facility.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/facilities");

    app.assert_model_missing(&updated).await;

    Ok(())
}

#[laravel::test]
async fn facility_names_must_be_unique_and_present(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    create!(Facility { name: "Shower" }).await?;

    app.post("/admin/facilities")
        .acting_as(&admin)
        .from("/admin/facilities")
        .form([("name", "")])
        .await
        .assert_redirect_back_with_errors(&["name"]);

    app.post("/admin/facilities")
        .acting_as(&admin)
        .from("/admin/facilities")
        .form([("name", "Shower")])
        .await
        .assert_redirect_back_with_errors(&["name"]);

    Ok(())
}

#[laravel::test]
async fn staff_can_review_facilities_but_cannot_manage_them(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;

    app.get("/admin/facilities")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Facilities")
        .has("facilities");

    app.post("/admin/facilities")
        .acting_as(&staff)
        .form([("name", "Cafe")])
        .await
        .assert_forbidden();

    Ok(())
}
