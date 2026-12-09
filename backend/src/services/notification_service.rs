use lettre::{
    message::header::ContentType, transport::smtp::authentication::Credentials, AsyncSmtpTransport,
    AsyncTransport, Message, Tokio1Executor,
};
use reqwest::Client;
use serde_json::json;
use sqlx::PgPool;
use uuid::Uuid;

use crate::config::Config;

async fn send_whatsapp_http(
    http: &Client,
    config: &Config,
    recipient: &str,
    message: &str,
) -> Result<(), String> {
    if config.wa_api_url.trim().is_empty() {
        return Err("WA_API_URL is not configured".to_string());
    }

    let mut req = http
        .post(&config.wa_api_url)
        .json(&json!({
            "target": recipient,
            "phone": recipient,
            "message": message,
        }));

    if !config.wa_api_token.trim().is_empty() {
        req = req.bearer_auth(&config.wa_api_token);
    }

    let res = req.send().await.map_err(|e| format!("WA HTTP error: {e}"))?;
    if !res.status().is_success() {
        let status = res.status();
        let body = res.text().await.unwrap_or_default();
        return Err(format!("WA gateway returned {status}: {body}"));
    }

    Ok(())
}

async fn send_smtp_email(
    config: &Config,
    recipient: &str,
    subject: &str,
    body: &str,
) -> Result<(), String> {
    if config.smtp_host.trim().is_empty() {
        return Err("SMTP_HOST is not configured".to_string());
    }

    let from_mbox = config
        .smtp_from
        .parse()
        .map_err(|e| format!("Invalid SMTP_FROM address: {e}"))?;
    let to_mbox = recipient
        .parse()
        .map_err(|e| format!("Invalid recipient email: {e}"))?;

    let email = Message::builder()
        .from(from_mbox)
        .to(to_mbox)
        .subject(subject)
        .header(ContentType::TEXT_PLAIN)
        .body(body.to_string())
        .map_err(|e| format!("Failed to build email: {e}"))?;

    let mut builder = AsyncSmtpTransport::<Tokio1Executor>::starttls_relay(&config.smtp_host)
        .map_err(|e| format!("SMTP relay error: {e}"))?
        .port(config.smtp_port);

    if !config.smtp_user.trim().is_empty() {
        builder = builder.credentials(Credentials::new(
            config.smtp_user.clone(),
            config.smtp_password.clone(),
        ));
    }

    builder
        .build()
        .send(email)
        .await
        .map_err(|e| format!("SMTP send error: {e}"))?;

    Ok(())
}

/// Dispatch a real notification via WhatsApp HTTP Gateway or SMTP Email and record the result.
pub async fn send_notification(
    db: &PgPool,
    http: &Client,
    config: &Config,
    tenant_id: Uuid,
    user_id: Uuid,
    channel: &str, // "whatsapp" | "email"
    event_type: &str,
    recipient: &str,
    subject: &str,
    message: &str,
) {
    let result = match channel {
        "whatsapp" => send_whatsapp_http(http, config, recipient, message).await,
        "email" => send_smtp_email(config, recipient, subject, message).await,
        other => Err(format!("Unsupported notification channel: {other}")),
    };

    let (status, error_message) = match result {
        Ok(()) => ("sent", None),
        Err(err) => {
            tracing::warn!(channel = %channel, event_type = %event_type, error = %err, "Notification dispatch failed");
            ("failed", Some(err))
        }
    };

    if let Err(e) = sqlx::query(
        r#"
        INSERT INTO notification_logs (tenant_id, user_id, channel, event_type, recipient, message, status, error_message)
        VALUES ($1, $2, $3::notification_channel, $4, $5, $6, $7::notification_status, $8)
        "#,
    )
    .bind(tenant_id)
    .bind(user_id)
    .bind(channel)
    .bind(event_type)
    .bind(recipient)
    .bind(message)
    .bind(status)
    .bind(error_message.as_deref())
    .execute(db)
    .await
    {
        tracing::error!(error = ?e, "Failed to insert notification_logs");
    }
}
