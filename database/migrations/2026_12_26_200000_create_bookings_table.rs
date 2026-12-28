use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("bookings", |table| {
            table.id();
            table.string("booking_code").unique();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("venue_id").constrained().cascade_on_delete();
            table.foreign_id("court_id").constrained().cascade_on_delete();
            table.timestamp("start_at");
            table.timestamp("end_at");
            table.integer("duration_minutes");
            table.big_integer("total_price");
            table.big_integer("dp_amount");
            table.big_integer("remaining_amount");
            table.string("booking_status").default("pending_payment");
            table.timestamp("expires_at").nullable();
            table.text("notes").nullable();
            table.timestamps();

            table.index(["court_id", "start_at", "end_at", "booking_status"]);
            table.index(["user_id", "created_at"]);
        })
        .await
}
