use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;

use crate::models::{Court, CourtPolicy, CourtStatus, Facility, User, Venue};

#[laravel::input(fills = Court)]
#[validate(authorize(CourtPolicy::manage))]
pub struct StoreCourt {
    #[validate(required, exists(Venue::id))]
    pub venue_id: u64,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(255), unique(Court::code))]
    pub code: String,
    pub description: Option<String>,
    #[validate(required, min_value(1))]
    pub hourly_price: i64,
    #[validate(one_of([CourtStatus::Active, CourtStatus::Inactive, CourtStatus::Maintenance]))]
    pub status: CourtStatus,
    #[fill(skip)]
    #[serde(default)]
    #[validate(max_items(30), each(exists(Facility::id)))]
    pub facility_ids: Vec<u64>,
}

#[laravel::input(fills = Court)]
#[validate(authorize(CourtPolicy::manage))]
pub struct UpdateCourt {
    #[validate(required, exists(Venue::id))]
    pub venue_id: u64,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(255), unique(Court::code, ignore = route::<Court>("court")))]
    pub code: String,
    pub description: Option<String>,
    #[validate(required, min_value(1))]
    pub hourly_price: i64,
    #[validate(one_of([CourtStatus::Active, CourtStatus::Inactive, CourtStatus::Maintenance]))]
    pub status: CourtStatus,
    #[fill(skip)]
    #[serde(default)]
    #[validate(max_items(30), each(exists(Facility::id)))]
    pub facility_ids: Vec<u64>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CourtPolicy::view, ()).await?;

    let courts = Court::query()
        .with((Court::venue, Court::images, Court::facilities))
        .order_by(Court::id.asc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Courts", props! { courts }))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CourtPolicy::manage, ()).await?;

    let venues = Venue::query().order_by(Venue::name.asc()).get().await?;
    let facilities = Facility::query().order_by(Facility::name.asc()).get().await?;

    Ok(inertia::render("Admin/CourtForm", props! { venues, facilities }))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<StoreCourt>,
) -> laravel::Result<Redirect> {
    let court = create!(Court { ..&input }).await?;

    court.facilities().attach(&input.facility_ids).await?;

    inertia::flash("status", "Court created.")?;

    Ok(redirect!(index))
}

pub async fn edit(court: Court, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CourtPolicy::manage, ()).await?;

    let court = Court::query()
        .with((Court::venue, Court::images, Court::facilities))
        .find_or_fail(court.id)
        .await?;

    let venues = Venue::query().order_by(Venue::name.asc()).get().await?;
    let facilities = Facility::query().order_by(Facility::name.asc()).get().await?;

    Ok(inertia::render("Admin/CourtForm", props! { court, venues, facilities }))
}

pub async fn update(
    court: Court,
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<UpdateCourt>,
) -> laravel::Result<Redirect> {
    let mut court = court;

    court.facilities().sync(&input.facility_ids).await?;
    update!(court { ..&input }).await?;

    inertia::flash("status", "Court updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(court: Court, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(CourtPolicy::manage, ()).await?;

    for image in court.images().get().await? {
        storage::disk("public")?.delete(&image.image_path).await?;
    }

    court.delete().await?;

    inertia::flash("status", "Court deleted.")?;

    Ok(redirect!(index))
}
