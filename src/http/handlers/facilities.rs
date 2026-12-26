use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{Facility, FacilityPolicy, User};

#[laravel::input(fills = Facility)]
#[validate(authorize(FacilityPolicy::manage))]
pub struct StoreFacility {
    #[validate(required, max_length(255), unique(Facility::name))]
    pub name: String,
}

#[laravel::input(fills = Facility)]
#[validate(authorize(FacilityPolicy::manage))]
pub struct UpdateFacility {
    #[validate(required, max_length(255), unique(Facility::name, ignore = route::<Facility>("facility")))]
    pub name: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(FacilityPolicy::view, ()).await?;

    let facilities = Facility::query()
        .with_count(Facility::courts)
        .order_by(Facility::name.asc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Facilities", props! { facilities }))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<StoreFacility>,
) -> laravel::Result<Redirect> {
    create!(Facility { ..input }).await?;

    inertia::flash("status", "Facility created.")?;

    Ok(redirect!(index))
}

pub async fn update(
    facility: Facility,
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<UpdateFacility>,
) -> laravel::Result<Redirect> {
    let mut facility = facility;
    update!(facility { ..input }).await?;

    inertia::flash("status", "Facility updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(facility: Facility, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(FacilityPolicy::manage, ()).await?;

    facility.delete().await?;

    inertia::flash("status", "Facility deleted.")?;

    Ok(redirect!(index))
}
