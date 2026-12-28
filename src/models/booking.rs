use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::Enum;
use laravel::time::{Dates, Timestamp, ToSpan};
use serde::{Deserialize, Serialize};

use crate::models::{Court, Payment, User, Venue};

/// Status siklus hidup sebuah booking.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum BookingStatus {
    PendingPayment,
    Confirmed,
    CheckedIn,
    Completed,
    Cancelled,
    Expired,
    Rejected,
}

#[model]
pub struct Booking {
    pub id: u64,
    pub booking_code: String,
    pub user_id: u64,
    pub venue_id: u64,
    pub court_id: u64,
    pub start_at: Timestamp,
    pub end_at: Timestamp,
    pub duration_minutes: i32,
    pub total_price: i64,
    pub dp_amount: i64,
    pub remaining_amount: i64,
    pub booking_status: BookingStatus,
    pub expires_at: Option<Timestamp>,
    pub notes: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub venue: BelongsTo<Venue>,
    #[belongs_to]
    pub court: BelongsTo<Court>,
    #[has_many]
    pub payments: HasMany<Payment>,
    #[has_many]
    pub status_logs: HasMany<BookingStatusLog>,
}

impl Booking {
    /// Status yang masih menahan slot. Pending payment hanya menahan slot sampai hold berakhir.
    pub fn blocking_statuses() -> Vec<BookingStatus> {
        vec![
            BookingStatus::PendingPayment,
            BookingStatus::Confirmed,
            BookingStatus::CheckedIn,
            BookingStatus::Completed,
        ]
    }

    pub fn is_blocking_at(&self, now: Timestamp) -> bool {
        match self.booking_status {
            BookingStatus::PendingPayment => self.expires_at.is_none_or(|expires_at| expires_at > now),
            BookingStatus::Confirmed | BookingStatus::CheckedIn | BookingStatus::Completed => true,
            BookingStatus::Cancelled | BookingStatus::Expired | BookingStatus::Rejected => false,
        }
    }
}

pub struct BookingPolicy;

#[policy]
impl BookingPolicy {
    pub fn view(user: &User, booking: &Booking) -> bool {
        user.id == booking.user_id || user.can_access_admin()
    }

    pub fn create(user: &User) -> bool {
        user.is_customer()
    }
}

#[factory(Booking)]
pub struct BookingFactory;

impl BookingFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Booking> {
        let start = laravel::now().plus(1.day());
        let end = start.plus(1.hour());

        create!(Booking {
            booking_code: format!("PC-{}", fake.unique().alphanumeric(8).to_uppercase()),
            user: User::factory(),
            venue: Venue::factory(),
            court: Court::factory(),
            start_at: start.timestamp(),
            end_at: end.timestamp(),
            duration_minutes: 60,
            total_price: 200_000,
            dp_amount: 60_000,
            remaining_amount: 140_000,
            booking_status: BookingStatus::PendingPayment,
            expires_at: Some(laravel::now().plus(10.minutes()).timestamp()),
            notes: None::<String>,
        })
    }

    pub fn confirmed(self) -> Self {
        self.state(|booking, _| {
            booking
                .booking_status(BookingStatus::Confirmed)
                .expires_at(None::<Timestamp>)
        })
    }

    pub fn cancelled(self) -> Self {
        self.state(|booking, _| {
            booking
                .booking_status(BookingStatus::Cancelled)
                .expires_at(None::<Timestamp>)
        })
    }

    pub fn expired(self) -> Self {
        self.state(|booking, _| {
            booking
                .booking_status(BookingStatus::Expired)
                .expires_at(Some(laravel::now().minus(5.minutes()).timestamp()))
        })
    }
}

/// Audit trail perubahan status booking.
#[model]
pub struct BookingStatusLog {
    pub id: u64,
    pub booking_id: u64,
    pub old_status: Option<BookingStatus>,
    pub new_status: BookingStatus,
    pub changed_by: Option<u64>,
    pub note: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub booking: BelongsTo<Booking>,
}
