use laravel::auth::policy;
use laravel::model::{BelongsTo, BelongsToMany, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::Enum;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{CourtClosure, CourtImage, Facility, PricingRule, User, Venue};

#[derive(Clone, Copy, Debug, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum CourtStatus {
    Active,
    Inactive,
    Maintenance,
}

#[model]
pub struct Court {
    pub id: u64,
    pub venue_id: u64,
    pub name: String,
    pub code: String,
    pub description: Option<String>,
    pub hourly_price: i64,
    #[default]
    pub status: CourtStatus,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub venue: BelongsTo<Venue>,
    #[has_many]
    pub images: HasMany<CourtImage>,
    #[has_many]
    pub closures: HasMany<CourtClosure>,
    #[has_many]
    pub pricing_rules: HasMany<PricingRule>,
    #[belongs_to_many(
        table = "court_facility",
        foreign_join_key = "court_id",
        related_join_key = "facility_id"
    )]
    pub facilities: BelongsToMany<Facility>,
}

pub struct CourtPolicy;

#[policy]
impl CourtPolicy {
    pub fn view(user: &User) -> bool {
        user.can_access_admin()
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(Court)]
pub struct CourtFactory;

impl CourtFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Court> {
        create!(Court {
            venue: Venue::factory(),
            name: format!("Court {}", fake.word()),
            code: fake.unique().alphanumeric(6).to_uppercase(),
            description: Some(fake.sentence()),
            hourly_price: fake.number(150_000..=350_000),
        })
    }

    pub fn inactive(self) -> Self {
        self.state(|court, _| court.status(CourtStatus::Inactive))
    }

    pub fn maintenance(self) -> Self {
        self.state(|court, _| court.status(CourtStatus::Maintenance))
    }
}
