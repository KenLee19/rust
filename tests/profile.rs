use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn customers_can_view_their_profile(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        name: "Ayu Lestari",
        email: "ayu@example.com",
        phone: Some("+62 812 3456 7890"),
    })
    .await?;

    app.get("/profile")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/Profile")
        .equals("user.id", user.id)
        .equals("user.name", "Ayu Lestari")
        .equals("user.email", "ayu@example.com")
        .equals("user.phone", "+62 812 3456 7890")
        .missing("user.password");

    Ok(())
}

#[laravel::test]
async fn customers_can_update_their_profile(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        name: "Old Name",
        email: "old@example.com",
        phone: Some("+62 811 1111 1111"),
    })
    .await?;

    app.put("/profile")
        .acting_as(&user)
        .from("/profile")
        .form([
            ("name", "New Name"),
            ("email", "NEW@example.com"),
            ("phone", "+62 812 2222 2222"),
            ("role", "admin"),
        ])
        .await
        .assert_redirect_back_without_errors();

    let updated = User::find_or_fail(user.id).await?;

    assert_eq!(updated.name, "New Name");
    assert_eq!(updated.email, "new@example.com");
    assert_eq!(updated.phone.as_deref(), Some("+62 812 2222 2222"));
    assert!(updated.is_customer());

    Ok(())
}

#[laravel::test]
async fn customers_can_save_their_profile_without_changing_their_email(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "same@example.com",
        phone: Some("+62 811 1111 1111"),
    })
    .await?;

    app.put("/profile")
        .acting_as(&user)
        .from("/profile")
        .form([
            ("name", "Same Email"),
            ("email", "same@example.com"),
            ("phone", "+62 811 1111 1111"),
        ])
        .await
        .assert_redirect_back_without_errors();

    Ok(())
}

#[laravel::test]
async fn profile_updates_validate_input_and_unique_emails(app: Application) -> laravel::Result<()> {
    create!(User::factory() { email: "taken@example.com" }).await?;

    let user = create!(User::factory() {
        email: "customer@example.com",
        phone: Some("+62 811 1111 1111"),
    })
    .await?;

    app.put("/profile")
        .acting_as(&user)
        .from("/profile")
        .form([
            ("name", ""),
            ("email", "taken@example.com"),
            ("phone", "not-a-phone"),
        ])
        .await
        .assert_redirect_back_with_errors(&["name", "email", "phone"]);

    let unchanged = User::find_or_fail(user.id).await?;
    assert_eq!(unchanged.email, "customer@example.com");

    Ok(())
}
