use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::models::{AdminPolicy, User};

#[middleware]
pub async fn ensure_admin_access(
    auth: Auth<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    auth.authorize(AdminPolicy::view_dashboard, ()).await?;

    Ok(next.run(request).await)
}
