use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::Enum;
use laravel::time::{Dates, Timestamp, ToSpan};
use serde::{Deserialize, Serialize};

use crate::models::{Booking, User};

/// Tipe transaksi pembayaran.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentType {
    Dp,
    Settlement,
}

/// Status pembayaran.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentStatus {
    Pending,
    Paid,
    Failed,
    Expired,
    Refunded,
    PartiallyRefunded,
}

#[model]
pub struct Payment {
    pub id: u64,
    pub booking_id: u64,
    pub payment_code: String,
    pub gateway: String,
    pub gateway_reference: Option<String>,
    pub payment_type: PaymentType,
    pub amount: i64,
    pub payment_status: PaymentStatus,
    pub payment_url: Option<String>,
    pub paid_at: Option<Timestamp>,
    pub expired_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub booking: BelongsTo<Booking>,
}

pub struct PaymentPolicy;

#[policy]
impl PaymentPolicy {
    pub fn view(user: &User) -> bool {
        user.can_access_admin()
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(Payment)]
pub struct PaymentFactory;

impl PaymentFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Payment> {
        create!(Payment {
            booking: Booking::factory(),
            payment_code: format!("PAY-{}", fake.unique().alphanumeric(8).to_uppercase()),
            gateway: "sandbox".to_string(),
            gateway_reference: None::<String>,
            payment_type: PaymentType::Dp,
            amount: 60_000,
            payment_status: PaymentStatus::Pending,
            payment_url: None::<String>,
            paid_at: None::<Timestamp>,
            expired_at: Some(laravel::now().plus(10.minutes()).timestamp()),
        })
    }

    pub fn paid(self) -> Self {
        self.state(|payment, _| {
            payment
                .payment_status(PaymentStatus::Paid)
                .paid_at(Some(laravel::now().timestamp()))
        })
    }
}
