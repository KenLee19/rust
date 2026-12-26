use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login_from_protected_pages(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
    app.get("/profile").await.assert_redirect_to("/login");
    app.get("/admin").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn the_login_page_renders_for_guests(app: Application) {
    app.get("/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Login")
        .equals("auth.user", serde_json::Value::Null)
        .equals("auth.permissions.admin.viewDashboard", false)
        .equals("auth.permissions.admin.manage", false)
        .missing("auth.user.password");
}

#[laravel::test]
async fn the_register_page_renders_for_guests(app: Application) {
    app.get("/register")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Register")
        .equals("auth.user", serde_json::Value::Null);
}

#[laravel::test]
async fn authenticated_users_are_redirected_away_from_guest_pages(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/login")
        .acting_as(&user)
        .await
        .assert_redirect_to("/dashboard");
    app.get("/register")
        .acting_as(&user)
        .await
        .assert_redirect_to("/dashboard");

    Ok(())
}

#[laravel::test]
async fn customers_can_register_and_are_logged_in(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/register")
        .form([
            ("name", "Ayu Lestari"),
            ("email", "AYU@example.com"),
            ("phone", "+62 812 3456 7890"),
            ("password", "secret123"),
            ("password_confirmation", "secret123"),
        ])
        .follow_redirects()
        .await;

    response
        .assert_ok()
        .assert_inertia()
        .component("Customer/Dashboard")
        .equals("auth.user.name", "Ayu Lestari")
        .equals("auth.user.email", "ayu@example.com")
        .equals("auth.user.phone", "+62 812 3456 7890")
        .equals("auth.user.role", "customer")
        .equals("auth.permissions.admin.viewDashboard", false)
        .flash("status", "Welcome to PadelCourt! Your account is ready.");

    let user = User::first_where(User::email.eq("ayu@example.com"))
        .await?
        .expect("the registered user should exist");
    assert!(user.is_customer());

    Ok(())
}

#[laravel::test]
async fn registration_validates_input_and_rejects_duplicate_emails(app: Application) -> laravel::Result<()> {
    create!(User::factory() { email: "taken@example.com" }).await?;

    app.post("/register")
        .from("/register")
        .form([
            ("name", ""),
            ("email", "not-an-email"),
            ("phone", "abc"),
            ("password", "short"),
            ("password_confirmation", "different"),
        ])
        .await
        .assert_redirect_back_with_errors(&["name", "email", "phone", "password"])
        .assert_guest();

    app.post("/register")
        .from("/register")
        .form([
            ("name", "Ayu Lestari"),
            ("email", "taken@example.com"),
            ("phone", "+62 812 3456 7890"),
            ("password", "secret123"),
            ("password_confirmation", "secret123"),
        ])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn customers_can_log_in(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "customer@example.com",
        password: "password",
    })
    .await?;

    let response = app
        .post("/login")
        .form([("email", "CUSTOMER@example.com"), ("password", "password")])
        .follow_redirects()
        .await;

    response
        .assert_ok()
        .assert_inertia()
        .component("Customer/Dashboard")
        .equals("auth.user.id", user.id)
        .flash("status", "Welcome back!");

    Ok(())
}

#[laravel::test]
async fn login_redirects_back_to_the_intended_page(app: Application) -> laravel::Result<()> {
    create!(User::factory() {
        email: "customer@example.com",
        password: "password",
    })
    .await?;

    let guest = app.get("/profile").await;
    guest.assert_redirect_to("/login");

    app.post("/login")
        .with_cookies_from(&guest)
        .form([("email", "customer@example.com"), ("password", "password")])
        .await
        .assert_redirect_to("/profile")
        .assert_authenticated();

    Ok(())
}

#[laravel::test]
async fn login_rejects_invalid_credentials(app: Application) -> laravel::Result<()> {
    create!(User::factory() {
        email: "customer@example.com",
        password: "password",
    })
    .await?;

    app.post("/login")
        .from("/login")
        .form([("email", "customer@example.com"), ("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest()
        .assert_session_missing_input("password");

    Ok(())
}

#[laravel::test]
async fn login_attempts_are_throttled(app: Application) -> laravel::Result<()> {
    create!(User::factory() {
        email: "customer@example.com",
        password: "password",
    })
    .await?;

    for _ in 0..5 {
        app.post("/login")
            .from("/login")
            .form([("email", "customer@example.com"), ("password", "wrong-password")])
            .await
            .assert_redirect_back_with_errors(&["email"])
            .assert_guest();
    }

    app.post("/login")
        .from("/login")
        .form([("email", "customer@example.com"), ("password", "password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn customers_can_log_out(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let response = app.post("/logout").acting_as(&user).await;

    response
        .assert_redirect_to("/")
        .assert_guest()
        .assert_session_has("status", "You have been signed out.");

    app.get("/dashboard")
        .with_cookies_from(&response)
        .await
        .assert_redirect_to("/login");

    Ok(())
}
