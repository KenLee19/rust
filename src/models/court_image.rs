use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Court;

#[model]
pub struct CourtImage {
    pub id: u64,
    pub court_id: u64,
    pub image_path: String,
    #[default]
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub court: BelongsTo<Court>,
}

#[factory(CourtImage)]
pub struct CourtImageFactory;

impl CourtImageFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<CourtImage> {
        create!(CourtImage {
            court: Court::factory(),
            image_path: format!("court-images/{}.png", fake.unique().alphanumeric(10)),
            sort_order: 0,
        })
    }
}
