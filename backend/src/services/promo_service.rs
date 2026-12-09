use rust_decimal::prelude::ToPrimitive;
use rust_decimal::Decimal;
use sqlx::{Postgres, Transaction};
use uuid::Uuid;

use crate::error::AppError;

#[derive(Debug)]
pub struct PriceBreakdown {
    pub promo_id: Option<Uuid>,
    pub discount_idr: i64,
    pub tax_idr: i64,
    pub service_fee_idr: i64,
    pub total_amount_idr: i64,
}

#[derive(sqlx::FromRow)]
struct PromoCandidate {
    id: Uuid,
    discount_percent: Option<i32>,
    discount_amount_idr: Option<i64>,
    max_uses: Option<i32>,
    used_count: i32,
}

/// Validate promo code and calculate discount, PPN tax, service fee, and total IDR.
pub async fn calculate_checkout(
    tx: &mut Transaction<'_, Postgres>,
    tenant_id: Uuid,
    subtotal_idr: i64,
    promo_code: Option<&str>,
    tax_percent: Decimal,
    service_fee_idr: i64,
) -> Result<PriceBreakdown, AppError> {
    let mut promo_id = None;
    let mut discount_idr = 0i64;

    if let Some(code) = promo_code.map(str::trim).filter(|s| !s.is_empty()) {
        let promo: PromoCandidate = sqlx::query_as(
            r#"
            SELECT id, discount_percent, discount_amount_idr, max_uses, used_count
            FROM promos
            WHERE tenant_id = $1 AND UPPER(code) = UPPER($2)
              AND is_active = TRUE AND valid_from <= NOW() AND valid_until >= NOW()
            FOR UPDATE
            "#,
        )
        .bind(tenant_id)
        .bind(code)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| AppError::BadRequest("Promo code is invalid or expired".to_string()))?;

        if let Some(max) = promo.max_uses {
            if promo.used_count >= max {
                return Err(AppError::BadRequest("Promo usage limit reached".to_string()));
            }
        }

        discount_idr = if let Some(pct) = promo.discount_percent {
            (subtotal_idr * pct as i64) / 100
        } else {
            promo.discount_amount_idr.unwrap_or(0)
        }
        .min(subtotal_idr);

        promo_id = Some(promo.id);
    }

    let after_discount = (subtotal_idr - discount_idr).max(0);
    let tax_idr = ((Decimal::from(after_discount) * tax_percent) / Decimal::from(100))
        .round()
        .to_i64()
        .unwrap_or(0);
    let total_amount_idr = after_discount + tax_idr + service_fee_idr;

    Ok(PriceBreakdown {
        promo_id,
        discount_idr,
        tax_idr,
        service_fee_idr,
        total_amount_idr,
    })
}
