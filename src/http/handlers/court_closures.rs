use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::{Timestamp, civil};

use crate::models::{Court, CourtClosure, CourtClosurePolicy, CourtPolicy, User};

#[laravel::input]
#[validate(authorize(CourtPolicy::manage))]
pub struct StoreCourtClosure {
    #[validate(required, exists(Court::id))]
    pub court_id: u64,
    #[validate(required, max_length(255))]
    pub reason: String,
    #[validate(required, date_format("%Y-%m-%dT%H:%M"))]
    pub starts_at: String,
    #[validate(required, date_format("%Y-%m-%dT%H:%M"))]
    pub ends_at: String,
}

#[laravel::input]
#[validate(authorize(CourtClosurePolicy::manage))]
pub struct UpdateCourtClosure {
    #[validate(required, exists(Court::id))]
    pub court_id: u64,
    #[validate(required, max_length(255))]
    pub reason: String,
    #[validate(required, date_format("%Y-%m-%dT%H:%M"))]
    pub starts_at: String,
    #[validate(required, date_format("%Y-%m-%dT%H:%M"))]
    pub ends_at: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CourtClosurePolicy::view, ()).await?;

    let closures = CourtClosure::query()
        .with(CourtClosure::court)
        .order_by(CourtClosure::starts_at.desc())
        .get()
        .await?;

    let courts = Court::query().order_by(Court::name.asc()).get().await?;

    Ok(inertia::render("Admin/Closures", props! { closures, courts }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreCourtClosure>,
) -> laravel::Result<Redirect> {
    let timezone = court_timezone(input.court_id).await?;

    create!(CourtClosure {
        court_id: input.court_id,
        reason: &input.reason,
        starts_at: venue_timestamp(&input.starts_at, &timezone)?,
        ends_at: venue_timestamp(&input.ends_at, &timezone)?,
        created_by: Some(user.id),
    })
    .await?;

    inertia::flash("status", "Closure scheduled.")?;

    Ok(redirect!(index))
}

pub async fn update(
    closure: CourtClosure,
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<UpdateCourtClosure>,
) -> laravel::Result<Redirect> {
    let timezone = court_timezone(input.court_id).await?;

    let mut closure = closure;
    update!(closure {
        court_id: input.court_id,
        reason: &input.reason,
        starts_at: venue_timestamp(&input.starts_at, &timezone)?,
        ends_at: venue_timestamp(&input.ends_at, &timezone)?,
    })
    .await?;

    inertia::flash("status", "Closure updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(closure: CourtClosure, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(CourtClosurePolicy::manage, ()).await?;

    closure.delete().await?;

    inertia::flash("status", "Closure removed.")?;

    Ok(redirect!(index))
}

async fn court_timezone(court_id: u64) -> laravel::Result<String> {
    let court = Court::query().with(Court::venue).find_or_fail(court_id).await?;

    Ok(court.venue.timezone.clone())
}

fn venue_timestamp(value: &str, timezone: &str) -> laravel::Result<Timestamp> {
    let local = civil::DateTime::strptime("%Y-%m-%dT%H:%M", value)?;

    Ok(local.in_tz(timezone)?.timestamp())
}
