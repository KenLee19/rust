use app::models::{Court, CourtImage, User, Venue};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::storage;
use laravel::testing::prelude::*;

async fn admin() -> laravel::Result<User> {
    User::factory().admin().create().await
}

async fn court_with_venue() -> laravel::Result<Court> {
    let venue = Venue::factory().create().await?;

    Court::factory().for_(Court::venue, &venue).create().await
}

#[laravel::test]
async fn admins_can_upload_and_remove_court_photos(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;
    let admin = admin().await?;
    let court = court_with_venue().await?;

    app.post(format!("/admin/courts/{}/images", court.id))
        .acting_as(&admin)
        .attach("photo", Attachment::fake_image("court.png", 640, 480))
        .await
        .assert_redirect_to(format!("/admin/courts/{}/edit", court.id));

    let image = CourtImage::first_where(CourtImage::court_id.eq(court.id))
        .await?
        .expect("the image row should exist");

    assert!(image.image_path.starts_with(&format!("court-images/{}/", court.id)));
    disk.assert_exists(&image.image_path).await;

    app.delete(format!("/admin/courts/{}/images/{}", court.id, image.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to(format!("/admin/courts/{}/edit", court.id));

    app.assert_model_missing(&image).await;
    disk.assert_missing(&image.image_path).await;

    Ok(())
}

#[laravel::test]
async fn court_photo_uploads_only_accept_images(app: Application) -> laravel::Result<()> {
    let admin = admin().await?;
    let court = court_with_venue().await?;

    app.post(format!("/admin/courts/{}/images", court.id))
        .acting_as(&admin)
        .from(&format!("/admin/courts/{}/edit", court.id))
        .attach("photo", Attachment::fake("notes.pdf", 8))
        .await
        .assert_redirect_back_with_errors(&["photo"]);

    Ok(())
}

#[laravel::test]
async fn staff_cannot_upload_and_other_courts_cannot_remove_photos(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;
    let venue = Venue::factory().create().await?;
    let court = Court::factory().for_(Court::venue, &venue).create().await?;
    let other = Court::factory().for_(Court::venue, &venue).create().await?;

    let image = create!(CourtImage {
        court: &court,
        image_path: "court-images/legacy.png",
    })
    .await?;

    app.post(format!("/admin/courts/{}/images", court.id))
        .acting_as(&staff)
        .attach("photo", Attachment::fake_image("court.png", 320, 240))
        .await
        .assert_forbidden();

    app.delete(format!("/admin/courts/{}/images/{}", other.id, image.id))
        .acting_as(&User::factory().admin().create().await?)
        .await;

    app.assert_model_exists(&image).await;

    Ok(())
}
