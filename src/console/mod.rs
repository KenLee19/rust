mod inspire;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule
        .job(crate::jobs::ExpireBookingHolds)
        .every_minute()
        .without_overlapping();
}
