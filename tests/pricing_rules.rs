use app::models::{Court, PricingRule, User, Venue};
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_can_create_update_and_delete_pricing_rules(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let venue = Venue::factory().create().await?;
    let court = Court::factory().for_(Court::venue, &venue).create().await?;
    let court_id = court.id.to_string();

    app.post("/admin/pricing-rules")
        .acting_as(&admin)
        .form([
            ("day_of_week", "5"),
            ("price_per_hour", "250000"),
            ("effective_from", "2026-12-26"),
            ("effective_until", ""),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/pricing-rules");

    let rule = PricingRule::first_where(PricingRule::day_of_week.eq(Some(5)))
        .await?
        .expect("the pricing rule should exist");

    assert_eq!(rule.court_id, None);
    assert_eq!(rule.price_per_hour, 250_000);
    assert!(rule.is_active);

    app.put(format!("/admin/pricing-rules/{}", rule.id))
        .acting_as(&admin)
        .form([
            ("court_id", court_id.as_str()),
            ("day_of_week", ""),
            ("price_per_hour", "275000"),
            ("effective_from", "2026-12-26"),
            ("effective_until", "2026-12-31"),
            ("is_active", "false"),
        ])
        .await
        .assert_redirect_to("/admin/pricing-rules");

    let updated = PricingRule::find_or_fail(rule.id).await?;
    assert_eq!(updated.court_id, Some(court.id));
    assert_eq!(updated.day_of_week, None);
    assert_eq!(updated.price_per_hour, 275_000);
    assert_eq!(
        updated.effective_until.as_ref().map(|date| date.to_string()),
        Some("2026-12-31".to_string())
    );
    assert!(!updated.is_active);

    app.delete(format!("/admin/pricing-rules/{}", rule.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/pricing-rules");

    app.assert_model_missing(&updated).await;

    Ok(())
}

#[laravel::test]
async fn pricing_rule_forms_validate_prices_courts_and_effective_dates(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/admin/pricing-rules")
        .acting_as(&admin)
        .from("/admin/pricing-rules")
        .form([
            ("court_id", "999999"),
            ("price_per_hour", "0"),
            ("effective_from", "2026-12-26"),
            ("effective_until", "2026-12-01"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_back_with_errors(&["court_id", "price_per_hour", "effective_until"]);

    Ok(())
}

#[laravel::test]
async fn staff_can_review_pricing_rules_but_cannot_manage_them(app: Application) -> laravel::Result<()> {
    let staff = User::factory().staff().create().await?;

    app.get("/admin/pricing-rules")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/PricingRules")
        .has("rules");

    app.post("/admin/pricing-rules")
        .acting_as(&staff)
        .form([
            ("price_per_hour", "250000"),
            ("effective_from", "2026-12-26"),
            ("is_active", "true"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}
