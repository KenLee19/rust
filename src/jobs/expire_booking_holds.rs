use laravel::queue::{Queueable, job};

use crate::actions::bookings;

#[derive(Queueable)]
pub struct ExpireBookingHolds;

#[job]
impl ExpireBookingHolds {
    async fn handle(self) -> laravel::Result<()> {
        bookings::expire_stale_holds().await?;
        Ok(())
    }
}
