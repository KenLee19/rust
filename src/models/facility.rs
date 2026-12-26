use laravel::auth::policy;
use laravel::model::{BelongsToMany, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Court, User};

#[model]
pub struct Facility {
    pub id: u64,
    pub name: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to_many(
        table = "court_facility",
        foreign_join_key = "facility_id",
        related_join_key = "court_id"
    )]
    pub courts: BelongsToMany<Court>,
}

pub struct FacilityPolicy;

#[policy]
impl FacilityPolicy {
    pub fn view(user: &User) -> bool {
        user.can_access_admin()
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(Facility)]
pub struct FacilityFactory;

impl FacilityFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Facility> {
        create!(Facility {
            name: fake.unique().word()
        })
    }
}
