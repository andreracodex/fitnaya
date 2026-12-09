# 05. Business Rules, Security & Testing

1. **Tenant Isolation & Atomic Transactions (`sqlx::Transaction`):**
   * Every business query filters by `tenant_id` from `TenantContext`; paid features check `saas_plans.feature_flags`.
   * Successful payments (`webhook` / manual `ops`) atomically calculate `tax_idr`, mark `transactions` as `'paid'`, increment `promos.used_count`, update `cashier_shifts`, and fulfill `subscription`, `plan_upgrade` (prorated), `freeze_fee`, `pt_package`, or `pos_retail` (stock deduction).
   * Refunds (`POST /api/owner/transactions/:id/refund`) atomically revert stock/balances and log to `audit_logs`.
   * Class bookings use `SELECT ... FOR UPDATE`; cancellations (>= 2h before start) auto-promote the top waitlisted member.
2. **Freeze, Family/Corporate & Auto-Renewal:**
   * Only `'active'` subscriptions can freeze (`duration_days <= max_freeze_days`); `'frozen'` blocks check-in and booking for primary and sub-members.
   * Background scheduler auto-resumes expired freezes and marks expired subscriptions.
3. **Security, Webhooks & Data Privacy:**
   * Webhooks verify HMAC-SHA512 signatures and `idempotency_key`.
   * Rate limiting protects login, register, trial OTP, forgot-password, and QR verify.
   * `DELETE /api/auth/account` performs soft-delete and personal data anonymization while preserving financial history.
4. **Testing:**
   * Unit tests (`cargo test`) cover HMAC verification and prorate calculations.
   * Integration tests (`cargo test -- --ignored` with `DATABASE_URL`) cover live PostgreSQL flows.
