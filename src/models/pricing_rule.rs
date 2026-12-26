use laravel::auth::policy;
use laravel::model::{BelongsTo, model};
use laravel::time::{Timestamp, civil};

use crate::models::{Court, User};

#[model]
pub struct PricingRule {
    pub id: u64,
    pub court_id: Option<u64>,
    pub day_of_week: Option<i32>,
    pub starts_minutes: Option<i32>,
    pub closes_minutes: Option<i32>,
    pub price_per_hour: i64,
    pub effective_from: civil::Date,
    pub effective_until: Option<civil::Date>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub court: BelongsTo<Option<Court>>,
}

pub struct PricingRulePolicy;

#[policy]
impl PricingRulePolicy {
    pub fn view(user: &User) -> bool {
        user.can_access_admin()
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}
