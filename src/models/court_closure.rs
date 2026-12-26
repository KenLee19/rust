use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Dates, Timestamp, ToSpan};

use crate::models::{Court, User};

#[model]
pub struct CourtClosure {
    pub id: u64,
    pub court_id: u64,
    pub reason: String,
    pub starts_at: Timestamp,
    pub ends_at: Timestamp,
    pub created_by: Option<u64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub court: BelongsTo<Court>,
}

pub struct CourtClosurePolicy;

#[policy]
impl CourtClosurePolicy {
    pub fn view(user: &User) -> bool {
        user.can_access_admin()
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(CourtClosure)]
pub struct CourtClosureFactory;

impl CourtClosureFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<CourtClosure> {
        create!(CourtClosure {
            court: Court::factory(),
            reason: fake.sentence(),
            starts_at: laravel::now(),
            ends_at: laravel::now().plus(2.hours()),
        })
    }
}
