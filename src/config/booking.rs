use laravel::config::Section;

/// Booking engine settings that admins can tune through the environment.
#[derive(Debug, Clone, Section)]
pub struct BookingConfig {
    #[env("BOOKING_HOLD_MINUTES", default = 10)]
    pub hold_minutes: i64,
    #[env("BOOKING_DP_PERCENTAGE", default = 30)]
    pub dp_percentage: i64,
    #[env("BOOKING_SLOT_INTERVAL_MINUTES", default = 30)]
    pub slot_interval_minutes: i32,
    #[env("BOOKING_MIN_DURATION_MINUTES", default = 60)]
    pub min_duration_minutes: i32,
    #[env("BOOKING_MAX_DURATION_MINUTES", default = 240)]
    pub max_duration_minutes: i32,
}
