use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("payments", |table| {
            table.id();
            table.foreign_id("booking_id").constrained().cascade_on_delete();
            table.string("payment_code").unique();
            table.string("gateway");
            table.string("gateway_reference").nullable();
            table.string("payment_type"); // dp or settlement
            table.big_integer("amount");
            table.string("payment_status").default("pending");
            table.text("payment_url").nullable();
            table.timestamp("paid_at").nullable();
            table.timestamp("expired_at").nullable();
            table.timestamps();

            table.index(["booking_id", "payment_status"]);
        })
        .await
}
