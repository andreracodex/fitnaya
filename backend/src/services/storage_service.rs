use chrono::Utc;
use hmac::{Hmac, Mac};
use reqwest::Client;
use sha2::{Digest, Sha256};

use crate::{config::Config, error::AppError};

type HmacSha256 = Hmac<Sha256>;

const MAX_UPLOAD_BYTES: usize = 10 * 1024 * 1024; // 10 MB

fn sha256_hex(data: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(data);
    hex::encode(hasher.finalize())
}

fn hmac_sha256(key: &[u8], data: &[u8]) -> Vec<u8> {
    let mut mac = HmacSha256::new_from_slice(key).expect("HMAC key error");
    mac.update(data);
    mac.finalize().into_bytes().to_vec()
}

pub fn validate_media_upload(content_type: &str, bytes: &[u8]) -> Result<&'static str, AppError> {
    if bytes.is_empty() {
        return Err(AppError::BadRequest("Uploaded file is empty".to_string()));
    }
    if bytes.len() > MAX_UPLOAD_BYTES {
        return Err(AppError::BadRequest(
            "File exceeds maximum allowed size of 10 MB".to_string(),
        ));
    }

    match content_type {
        "image/jpeg" => Ok("jpg"),
        "image/png" => Ok("png"),
        "image/webp" => Ok("webp"),
        "video/mp4" => Ok("mp4"),
        other => Err(AppError::BadRequest(format!(
            "Unsupported media MIME type: {other}"
        ))),
    }
}

/// Upload object bytes to S3/MinIO using AWS Signature Version 4.
pub async fn upload_object(
    http: &Client,
    config: &Config,
    object_key: &str,
    content_type: &str,
    bytes: Vec<u8>,
) -> Result<String, AppError> {
    let endpoint = config.s3_endpoint.trim_end_matches('/');
    let url_str = format!("{}/{}/{}", endpoint, config.s3_bucket, object_key);
    let parsed = reqwest::Url::parse(&url_str)
        .map_err(|e| AppError::Internal(format!("Invalid S3 URL: {e}")))?;

    let host = match parsed.port() {
        Some(p) => format!("{}:{}", parsed.host_str().unwrap_or("localhost"), p),
        None => parsed.host_str().unwrap_or("localhost").to_string(),
    };

    let now = Utc::now();
    let amz_date = now.format("%Y%m%dT%H%M%SZ").to_string();
    let date_stamp = now.format("%Y%m%d").to_string();
    let payload_hash = sha256_hex(&bytes);

    let canonical_uri = parsed.path();
    let canonical_headers = format!(
        "content-type:{content_type}\nhost:{host}\nx-amz-content-sha256:{payload_hash}\nx-amz-date:{amz_date}\n"
    );
    let signed_headers = "content-type;host;x-amz-content-sha256;x-amz-date";
    let canonical_request = format!(
        "PUT\n{canonical_uri}\n\n{canonical_headers}\n{signed_headers}\n{payload_hash}"
    );

    let credential_scope = format!("{date_stamp}/{}/s3/aws4_request", config.s3_region);
    let string_to_sign = format!(
        "AWS4-HMAC-SHA256\n{amz_date}\n{credential_scope}\n{}",
        sha256_hex(canonical_request.as_bytes())
    );

    let k_date = hmac_sha256(
        format!("AWS4{}", config.s3_secret_key).as_bytes(),
        date_stamp.as_bytes(),
    );
    let k_region = hmac_sha256(&k_date, config.s3_region.as_bytes());
    let k_service = hmac_sha256(&k_region, b"s3");
    let k_signing = hmac_sha256(&k_service, b"aws4_request");
    let signature = hex::encode(hmac_sha256(&k_signing, string_to_sign.as_bytes()));

    let authorization = format!(
        "AWS4-HMAC-SHA256 Credential={}/{}, SignedHeaders={}, Signature={}",
        config.s3_access_key, credential_scope, signed_headers, signature
    );

    let res = http
        .put(&url_str)
        .header("Content-Type", content_type)
        .header("Host", &host)
        .header("x-amz-content-sha256", &payload_hash)
        .header("x-amz-date", &amz_date)
        .header("Authorization", authorization)
        .body(bytes)
        .send()
        .await
        .map_err(|e| AppError::Internal(format!("S3 upload failed: {e}")))?;

    if !res.status().is_success() {
        let status = res.status();
        let err_body = res.text().await.unwrap_or_default();
        return Err(AppError::Internal(format!(
            "S3/MinIO returned {status}: {err_body}"
        )));
    }

    let public_base = config.s3_public_url.trim_end_matches('/');
    Ok(format!("{}/{}/{}", public_base, config.s3_bucket, object_key))
}
