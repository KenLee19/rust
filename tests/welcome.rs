use laravel::testing::prelude::*;

#[laravel::test]
async fn the_home_page_renders_the_public_landing_page(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .equals("auth.user", serde_json::Value::Null)
        .equals("auth.permissions.admin.viewDashboard", false);
}
