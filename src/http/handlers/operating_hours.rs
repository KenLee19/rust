use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{OperatingHour, OperatingHourPolicy, User, Venue};

#[laravel::input(fills = OperatingHour)]
#[validate(authorize(OperatingHourPolicy::manage))]
pub struct StoreOperatingHour {
    #[validate(required, exists(Venue::id))]
    pub venue_id: u64,
    #[validate(required, min_value(0), max_value(6))]
    pub day_of_week: i32,
    #[validate(required, min_value(0), max_value(1439))]
    pub opens_minutes: i32,
    #[validate(required, min_value(0), max_value(1439))]
    pub closes_minutes: i32,
    #[validate(required)]
    pub is_closed: bool,
}

#[laravel::input(fills = OperatingHour)]
#[validate(authorize(OperatingHourPolicy::manage))]
pub struct UpdateOperatingHour {
    #[validate(required, exists(Venue::id))]
    pub venue_id: u64,
    #[validate(required, min_value(0), max_value(6))]
    pub day_of_week: i32,
    #[validate(required, min_value(0), max_value(1439))]
    pub opens_minutes: i32,
    #[validate(required, min_value(0), max_value(1439))]
    pub closes_minutes: i32,
    #[validate(required)]
    pub is_closed: bool,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(OperatingHourPolicy::view, ()).await?;

    let hours = OperatingHour::query()
        .with(OperatingHour::venue)
        .order_by(OperatingHour::venue_id.asc())
        .order_by(OperatingHour::day_of_week.asc())
        .get()
        .await?;

    let venues = Venue::query().order_by(Venue::name.asc()).get().await?;

    Ok(inertia::render("Admin/OperatingHours", props! { hours, venues }))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<StoreOperatingHour>,
) -> laravel::Result<Redirect> {
    create!(OperatingHour { ..input }).await?;

    inertia::flash("status", "Operating hours saved.")?;

    Ok(redirect!(index))
}

pub async fn update(
    hour: OperatingHour,
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<UpdateOperatingHour>,
) -> laravel::Result<Redirect> {
    let mut hour = hour;
    update!(hour { ..input }).await?;

    inertia::flash("status", "Operating hours updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(hour: OperatingHour, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(OperatingHourPolicy::manage, ()).await?;

    hour.delete().await?;

    inertia::flash("status", "Operating hours removed.")?;

    Ok(redirect!(index))
}
