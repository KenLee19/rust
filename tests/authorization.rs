use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn customers_can_open_their_dashboard_without_admin_access(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;

    app.get("/dashboard")
        .acting_as(&customer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customer/Dashboard")
        .equals("auth.user.role", "customer")
        .equals("auth.permissions.admin.viewDashboard", false)
        .equals("auth.permissions.admin.manage", false);

    Ok(())
}

#[laravel::test]
async fn customers_are_forbidden_from_the_admin_console(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;

    app.get("/admin").acting_as(&customer).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn staff_can_view_the_admin_console_but_cannot_manage(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;

    app.get("/admin")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard")
        .equals("auth.user.role", "staff")
        .equals("auth.permissions.admin.viewDashboard", true)
        .equals("auth.permissions.admin.manage", false);

    app.get("/dashboard").acting_as(&staff).await.assert_ok();

    Ok(())
}

#[laravel::test]
async fn admins_can_view_the_admin_console_and_manage(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard")
        .equals("auth.user.role", "admin")
        .equals("auth.permissions.admin.viewDashboard", true)
        .equals("auth.permissions.admin.manage", true);

    Ok(())
}
