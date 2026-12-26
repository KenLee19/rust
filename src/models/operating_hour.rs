use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{User, Venue};

#[model]
pub struct OperatingHour {
    pub id: u64,
    pub venue_id: u64,
    pub day_of_week: i32,
    pub opens_minutes: i32,
    pub closes_minutes: i32,
    #[default]
    pub is_closed: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub venue: BelongsTo<Venue>,
}

pub struct OperatingHourPolicy;

#[policy]
impl OperatingHourPolicy {
    pub fn view(user: &User) -> bool {
        user.can_access_admin()
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(OperatingHour)]
pub struct OperatingHourFactory;

impl OperatingHourFactory {
    fn definition(_: &mut Faker) -> impl IntoCreate<OperatingHour> {
        create!(OperatingHour {
            venue: Venue::factory(),
            day_of_week: 1,
            opens_minutes: 420,
            closes_minutes: 1320,
            is_closed: false,
        })
    }
}
