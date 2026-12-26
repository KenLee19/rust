use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{User, Venue, VenuePolicy};

#[laravel::input(fills = Venue)]
#[validate(authorize(VenuePolicy::manage))]
pub struct StoreVenue {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(
        required,
        max_length(255),
        regex(r"\A[a-z0-9]+(?:-[a-z0-9]+)*\z"),
        unique(Venue::slug)
    )]
    pub slug: String,
    #[validate(required)]
    pub address: String,
    pub description: Option<String>,
    #[validate(max_length(30))]
    pub phone: Option<String>,
    #[validate(required, timezone)]
    pub timezone: String,
    #[validate(required)]
    pub is_active: bool,
}

#[laravel::input(fills = Venue)]
#[validate(authorize(VenuePolicy::manage))]
pub struct UpdateVenue {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(255), regex(r"\A[a-z0-9]+(?:-[a-z0-9]+)*\z"), unique(Venue::slug, ignore = route::<Venue>("venue")))]
    pub slug: String,
    #[validate(required)]
    pub address: String,
    pub description: Option<String>,
    #[validate(max_length(30))]
    pub phone: Option<String>,
    #[validate(required, timezone)]
    pub timezone: String,
    #[validate(required)]
    pub is_active: bool,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(VenuePolicy::view, ()).await?;

    let venues = Venue::query()
        .with_count(Venue::courts)
        .latest(Venue::created_at)
        .get()
        .await?;

    Ok(inertia::render("Admin/Venues", props! { venues }))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(VenuePolicy::manage, ()).await?;

    Ok(inertia::render("Admin/VenueForm", props! {}))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<StoreVenue>,
) -> laravel::Result<Redirect> {
    create!(Venue { ..input }).await?;

    inertia::flash("status", "Venue created.")?;

    Ok(redirect!(index))
}

pub async fn edit(venue: Venue, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(VenuePolicy::manage, ()).await?;

    Ok(inertia::render("Admin/VenueForm", props! { venue }))
}

pub async fn update(
    venue: Venue,
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<UpdateVenue>,
) -> laravel::Result<Redirect> {
    let mut venue = venue;
    update!(venue { ..input }).await?;

    inertia::flash("status", "Venue updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(venue: Venue, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(VenuePolicy::manage, ()).await?;

    venue.delete().await?;

    inertia::flash("status", "Venue deleted.")?;

    Ok(redirect!(index))
}
