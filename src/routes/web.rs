use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::head::Head;
use laravel::prelude::*;

use crate::http::handlers::{admin, auth, dashboard, profile, welcome};
use crate::http::middleware::ensure_admin_access;

pub fn routes(route: &mut Router) {
    route
        .get("/", welcome::show)
        .with_head(Head::new().title("Book padel courts online"));

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route
            .get("/login", auth::show_login)
            .with_head(Head::new().title("Sign in"));
        route.post("/login", auth::login);

        route
            .get("/register", auth::show_register)
            .with_head(Head::new().title("Create an account"));
        route.post("/register", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route
            .get("/dashboard", dashboard::show)
            .with_head(Head::new().title("Dashboard"));
        route
            .get("/profile", profile::edit)
            .with_head(Head::new().title("Profile"));
        route.put("/profile", profile::update);
        route.post("/logout", auth::logout);
    });

    route
        .prefix("/admin")
        .middleware((Authenticate, ensure_admin_access))
        .group(|route| {
            route
                .get("/", admin::dashboard)
                .with_head(Head::new().title("Admin console"));
        });

    route.fallback(async || laravel::abort(404));
}
