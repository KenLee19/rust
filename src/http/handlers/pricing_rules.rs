use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::civil::Date;

use crate::models::{Court, PricingRule, PricingRulePolicy, User};

#[laravel::input(fills = PricingRule)]
#[validate(authorize(PricingRulePolicy::manage))]
pub struct StorePricingRule {
    #[validate(exists(Court::id))]
    pub court_id: Option<u64>,
    #[validate(min_value(0), max_value(6))]
    pub day_of_week: Option<i32>,
    #[validate(min_value(0), max_value(1439))]
    pub starts_minutes: Option<i32>,
    #[validate(min_value(0), max_value(1439))]
    pub closes_minutes: Option<i32>,
    #[validate(required, min_value(1))]
    pub price_per_hour: i64,
    #[validate(required)]
    pub effective_from: Date,
    #[validate(after_or_equal(effective_from))]
    pub effective_until: Option<Date>,
    #[validate(required)]
    pub is_active: bool,
}

#[laravel::input(fills = PricingRule)]
#[validate(authorize(PricingRulePolicy::manage))]
pub struct UpdatePricingRule {
    #[validate(exists(Court::id))]
    pub court_id: Option<u64>,
    #[validate(min_value(0), max_value(6))]
    pub day_of_week: Option<i32>,
    #[validate(min_value(0), max_value(1439))]
    pub starts_minutes: Option<i32>,
    #[validate(min_value(0), max_value(1439))]
    pub closes_minutes: Option<i32>,
    #[validate(required, min_value(1))]
    pub price_per_hour: i64,
    #[validate(required)]
    pub effective_from: Date,
    #[validate(after_or_equal(effective_from))]
    pub effective_until: Option<Date>,
    #[validate(required)]
    pub is_active: bool,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(PricingRulePolicy::view, ()).await?;

    let rules = PricingRule::query()
        .with(PricingRule::court)
        .order_by(PricingRule::effective_from.desc())
        .get()
        .await?;

    let courts = Court::query().order_by(Court::name.asc()).get().await?;

    Ok(inertia::render("Admin/PricingRules", props! { rules, courts }))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<StorePricingRule>,
) -> laravel::Result<Redirect> {
    create!(PricingRule { ..input }).await?;

    inertia::flash("status", "Pricing rule created.")?;

    Ok(redirect!(index))
}

pub async fn update(
    rule: PricingRule,
    Authenticated(_user): Authenticated<User>,
    Valid(input): Valid<UpdatePricingRule>,
) -> laravel::Result<Redirect> {
    let mut rule = rule;
    update!(rule { ..input }).await?;

    inertia::flash("status", "Pricing rule updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(rule: PricingRule, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(PricingRulePolicy::manage, ()).await?;

    rule.delete().await?;

    inertia::flash("status", "Pricing rule deleted.")?;

    Ok(redirect!(index))
}
