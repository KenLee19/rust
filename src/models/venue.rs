use laravel::auth::policy;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Court, OperatingHour, User};

#[model]
pub struct Venue {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub address: String,
    pub description: Option<String>,
    pub phone: Option<String>,
    #[default]
    pub timezone: String,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub courts: HasMany<Court>,
    #[has_many]
    pub operating_hours: HasMany<OperatingHour>,
}

pub struct VenuePolicy;

#[policy]
impl VenuePolicy {
    pub fn view(user: &User) -> bool {
        user.can_access_admin()
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(Venue)]
pub struct VenueFactory;

impl VenueFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Venue> {
        create!(Venue {
            name: fake.company(),
            slug: fake.unique().slug(),
            address: fake.street_address(),
            description: Some(fake.sentence()),
            phone: Some(fake.phone_number()),
            timezone: "Asia/Jakarta",
            is_active: true,
        })
    }

    pub fn inactive(self) -> Self {
        self.state(|venue, _| venue.is_active(false))
    }
}
