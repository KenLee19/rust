use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("operating_hours", |table| {
            table.id();
            table.foreign_id("venue_id").constrained().cascade_on_delete();
            table.integer("day_of_week");
            table.integer("opens_minutes");
            table.integer("closes_minutes");
            table.boolean("is_closed").default(false);
            table.timestamps();

            table.unique(["venue_id", "day_of_week"]);
        })
        .await?;

    tx.schema()
        .create("court_closures", |table| {
            table.id();
            table.foreign_id("court_id").constrained().cascade_on_delete();
            table.string("reason");
            table.timestamp("starts_at");
            table.timestamp("ends_at");
            table.foreign_id("created_by").nullable().references("users").null_on_delete();
            table.timestamps();

            table.index(["court_id", "starts_at", "ends_at"]);
        })
        .await?;

    tx.schema()
        .create("pricing_rules", |table| {
            table.id();
            table.foreign_id("court_id").nullable().constrained().cascade_on_delete();
            table.integer("day_of_week").nullable();
            table.integer("starts_minutes").nullable();
            table.integer("closes_minutes").nullable();
            table.big_integer("price_per_hour");
            table.date("effective_from");
            table.date("effective_until").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["court_id", "effective_from"]);
        })
        .await
}
