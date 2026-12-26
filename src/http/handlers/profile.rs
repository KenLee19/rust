use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::User;

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct UpdateProfile {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(bail, required, email, max_length(255), unique(User::email, ignore = user))]
    email: String,
    #[validate(required, max_length(30), regex(r"\A\+?[0-9][0-9\s-]{6,29}\z"))]
    phone: Option<String>,
}

pub async fn edit(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render("Customer/Profile", props! { user })
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<UpdateProfile>,
) -> laravel::Result<Redirect> {
    update!(user { ..input }).await?;

    inertia::flash("status", "Your profile has been updated.")?;

    Ok(Redirect::back())
}
