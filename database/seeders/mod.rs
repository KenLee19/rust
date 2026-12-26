use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Role, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let accounts = [
        ("Administrator", "admin@padelcourt.test", "+6281234567801", Role::Admin),
        ("Court Staff", "staff@padelcourt.test", "+6281234567802", Role::Staff),
        ("Demo Customer", "customer@padelcourt.test", "+6281234567803", Role::Customer),
    ];

    for (name, email, phone, role) in accounts {
        User::first_or_create(
            User::email.eq(email),
            create!(User::factory() {
                name,
                email,
                phone: Some(phone),
                role,
                password: "password",
            }),
        )
        .await?;
    }

    Ok(())
}
