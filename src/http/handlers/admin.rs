use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{AdminPolicy, Court, CourtClosure, CourtStatus, Role, User, Venue};

pub async fn dashboard(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    let venue_count = Venue::query().count().await?;
    let court_count = Court::query()
        .filter(Court::status.eq(CourtStatus::Active))
        .count()
        .await?;
    let customer_count = User::query().filter(User::role.eq(Role::Customer)).count().await?;
    let closure_count = CourtClosure::query()
        .filter(CourtClosure::ends_at.gt(laravel::now()))
        .count()
        .await?;

    Ok(inertia::render(
        "Admin/Dashboard",
        props! { venue_count, court_count, customer_count, closure_count },
    ))
}
