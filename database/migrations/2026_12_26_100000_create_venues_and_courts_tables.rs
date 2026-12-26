use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("venues", |table| {
            table.id();
            table.string("name");
            table.string("slug").unique();
            table.text("address");
            table.text("description").nullable();
            table.string("phone").nullable();
            table.string("timezone").default("Asia/Jakarta");
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("courts", |table| {
            table.id();
            table.foreign_id("venue_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("code").unique();
            table.text("description").nullable();
            table.big_integer("hourly_price");
            table.string("status").default("active");
            table.timestamps();

            table.index(["venue_id", "status"]);
        })
        .await?;

    tx.schema()
        .create("court_images", |table| {
            table.id();
            table.foreign_id("court_id").constrained().cascade_on_delete();
            table.string("image_path");
            table.integer("sort_order").default(0);
            table.timestamps();

            table.index("court_id");
        })
        .await?;

    tx.schema()
        .create("facilities", |table| {
            table.id();
            table.string("name").unique();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("court_facility", |table| {
            table.foreign_id("court_id").constrained().cascade_on_delete();
            table.foreign_id("facility_id").constrained().cascade_on_delete();

            table.unique(["court_id", "facility_id"]);
        })
        .await
}
