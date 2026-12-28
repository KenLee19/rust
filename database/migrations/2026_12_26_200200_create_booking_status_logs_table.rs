use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("booking_status_logs", |table| {
            table.id();
            table.foreign_id("booking_id").constrained().cascade_on_delete();
            table.string("old_status").nullable();
            table.string("new_status");
            table.foreign_id("changed_by").nullable().references("users").null_on_delete();
            table.text("note").nullable();
            table.timestamps();

            table.index("booking_id");
        })
        .await
}
