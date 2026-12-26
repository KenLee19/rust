use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self};
use laravel::model::create;
use laravel::prelude::*;
use laravel::storage;

use crate::http::handlers::courts;
use crate::models::{Court, CourtImage, CourtPolicy, User};

#[laravel::input]
#[validate(authorize(CourtPolicy::manage))]
pub struct StoreCourtImage {
    #[validate(required, image, max_kilobytes(4096))]
    pub photo: UploadedFile,
}

pub async fn store(
    court: Court,
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreCourtImage>,
) -> laravel::Result<Redirect> {
    user.authorize(CourtPolicy::manage, ()).await?;

    let path = input
        .photo
        .store(format!("court-images/{}", court.id))
        .disk("public")
        .await?;

    let sort_order = court.images().count().await? + 1;

    create!(CourtImage {
        court: &court,
        image_path: path,
        sort_order: sort_order as i32,
    })
    .await?;

    inertia::flash("status", "Photo uploaded.")?;

    Ok(redirect!(courts::edit, &court))
}

pub async fn destroy(
    court: Court,
    court_image: CourtImage,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Redirect> {
    user.authorize(CourtPolicy::manage, ()).await?;

    if court_image.court_id != court.id {
        return Err(laravel::abort(404));
    }

    storage::disk("public")?.delete(&court_image.image_path).await?;
    court_image.delete().await?;

    inertia::flash("status", "Photo removed.")?;

    Ok(redirect!(courts::edit, &court))
}
