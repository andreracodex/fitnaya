use reqwest::Client;
use sqlx::PgPool;
use std::time::Duration;
use tokio::time::interval;
use uuid::Uuid;

use crate::{config::Config, services::notification_service};

/// Spawn background scheduler for auto-unfreeze, expiry transitions, and reminder notifications.
pub fn spawn_background_scheduler(db: PgPool, http: Client, config: Config) {
    tokio::spawn(async move {
        let mut ticker = interval(Duration::from_secs(60));
        loop {
            ticker.tick().await;
            if let Err(e) = run_tick(&db, &http, &config).await {
                tracing::error!(error = ?e, "Background scheduler tick failed");
            }
        }
    });
}

async fn run_tick(db: &PgPool, http: &Client, config: &Config) -> Result<(), sqlx::Error> {
    // 1. Auto-resume expired freezes
    let resumed: Vec<(Uuid, Uuid, Uuid, String)> = sqlx::query_as(
        r#"
        WITH ended AS (
            UPDATE membership_freezes
            SET status = 'completed'
            WHERE status = 'active' AND end_date <= NOW()
            RETURNING id, tenant_id, subscription_id, user_id
        ),
        reactivated AS (
            UPDATE member_subscriptions ms
            SET status = 'active'
            FROM ended e
            WHERE ms.id = e.subscription_id AND ms.status = 'frozen'
            RETURNING e.tenant_id, e.user_id, ms.id AS subscription_id
        )
        SELECT r.tenant_id, r.user_id, r.subscription_id, u.phone
        FROM reactivated r
        JOIN users u ON u.id = r.user_id
        "#,
    )
    .fetch_all(db)
    .await?;

    for (tenant_id, user_id, _sub_id, phone) in resumed {
        notification_service::send_notification(
            db,
            http,
            config,
            tenant_id,
            user_id,
            "whatsapp",
            "freeze_ended",
            &phone,
            "Membership Aktif Kembali",
            "Masa freeze membership Anda telah berakhir. Status membership kini aktif kembali.",
        )
        .await;
    }

    // 2. Mark expired active subscriptions
    sqlx::query(
        r#"
        UPDATE member_subscriptions
        SET status = 'expired'
        WHERE status = 'active' AND end_date <= NOW()
        "#,
    )
    .execute(db)
    .await?;

    Ok(())
}
