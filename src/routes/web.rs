use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::head::Head;
use laravel::prelude::*;

use crate::http::handlers::{
    admin, auth, booking, court_closures, court_images, courts, dashboard, facilities, operating_hours, pricing_rules,
    profile, venues, welcome,
};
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

        route
            .get("/booking", booking::calendar)
            .with_head(Head::new().title("Booking calendar"));
        route.get("/booking/courts/{court}/availability", booking::availability);
        route.post("/booking", booking::store);
        route
            .get("/booking/{booking}", booking::show)
            .with_head(Head::new().title("Booking detail"));
        route
            .get("/my-bookings", booking::index)
            .with_head(Head::new().title("My bookings"));
    });

    route
        .prefix("/admin")
        .middleware((Authenticate, ensure_admin_access))
        .group(|route| {
            route
                .get("/", admin::dashboard)
                .with_head(Head::new().title("Admin console"));

            route
                .get("/venues", venues::index)
                .with_head(Head::new().title("Venues"));
            route
                .get("/venues/create", venues::create)
                .with_head(Head::new().title("Create venue"));
            route.post("/venues", venues::store);
            route
                .get("/venues/{venue}/edit", venues::edit)
                .with_head(Head::new().title("Edit venue"));
            route.put("/venues/{venue}", venues::update);
            route.delete("/venues/{venue}", venues::destroy);

            route
                .get("/courts", courts::index)
                .with_head(Head::new().title("Courts"));
            route
                .get("/courts/create", courts::create)
                .with_head(Head::new().title("Create court"));
            route.post("/courts", courts::store);
            route
                .get("/courts/{court}/edit", courts::edit)
                .with_head(Head::new().title("Edit court"));
            route.put("/courts/{court}", courts::update);
            route.delete("/courts/{court}", courts::destroy);
            route.post("/courts/{court}/images", court_images::store);
            route.delete("/courts/{court}/images/{court_image}", court_images::destroy);

            route
                .get("/facilities", facilities::index)
                .with_head(Head::new().title("Facilities"));
            route.post("/facilities", facilities::store);
            route.put("/facilities/{facility}", facilities::update);
            route.delete("/facilities/{facility}", facilities::destroy);

            route
                .get("/operating-hours", operating_hours::index)
                .with_head(Head::new().title("Operating hours"));
            route.post("/operating-hours", operating_hours::store);
            route.put("/operating-hours/{operating_hour}", operating_hours::update);
            route.delete("/operating-hours/{operating_hour}", operating_hours::destroy);

            route
                .get("/court-closures", court_closures::index)
                .with_head(Head::new().title("Closures"));
            route.post("/court-closures", court_closures::store);
            route.put("/court-closures/{court_closure}", court_closures::update);
            route.delete("/court-closures/{court_closure}", court_closures::destroy);

            route
                .get("/pricing-rules", pricing_rules::index)
                .with_head(Head::new().title("Pricing rules"));
            route.post("/pricing-rules", pricing_rules::store);
            route.put("/pricing-rules/{pricing_rule}", pricing_rules::update);
            route.delete("/pricing-rules/{pricing_rule}", pricing_rules::destroy);
        });

    route.fallback(async || laravel::abort(404));
}
