# 04. API Endpoints & Response Contract

## Standard JSON Contract
* **Success:** `{ "success": true, "data": { ... } }`
* **Paginated (`?page=1&per_page=20`):** `{ "success": true, "data": [ ... ], "meta": { "page": 1, "per_page": 20, "total": 120, "total_pages": 6 } }`
* **Error:** `{ "success": false, "error": { "code": "INSUFFICIENT_QUOTA", "message": "...", "details": null } }`

---

## A. System, Public, Gate & Auth
* `GET /health` & `GET /swagger-ui` — DB health check & OpenAPI docs.
* `GET /api/public/tenant-config` — White-label branding, tax, & feature flags by `Host` / slug.
* `POST /api/auth/register`, `/login`, `/refresh`, `/logout` — Auth & refresh token rotation.
* `GET /api/auth/me`, `PATCH /api/auth/profile`, `PATCH /api/auth/change-password` — Profile & password.
* `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` — Password reset via email/WA.
* `POST /api/auth/consent` & `DELETE /api/auth/account` — Waiver consent & soft-delete anonymization.
* `POST /api/uploads/media` — S3/MinIO multipart media upload.
* `POST /api/trial-pass/request` & `/verify-otp` — Free Trial Day Pass claim.
* `POST /api/gate/checkin` & `/checkout` — Turnstile device (`X-Gate-Api-Key`) QR/RFID check-in/out.
* `GET /api/plans`, `/pt-packages`, `/pos/products`, `/workouts` — Public catalogs.

## B. Member (`Role: Member`)
* `GET /api/member/dashboard` — Active plan, remaining days, `qr_token`, PT sessions, loyalty points.
* `POST /api/member/subscribe`, `PATCH /subscription/auto-renew`, `POST /subscription/upgrade`
* `POST /api/member/subscription/members`, `DELETE /subscription/members/:user_id`
* `POST /api/member/subscription/freeze`, `GET /subscription/freezes`
* `GET /api/member/checkins`, `/transactions`, `/transactions/:id/invoice.pdf`
* `GET /api/member/classes`, `POST/DELETE /classes/:schedule_id/book`
* `POST /api/member/pt/subscribe`, `GET /pt/balances`, `POST/DELETE /pt/bookings`
* `GET/POST /api/member/metrics`, `GET/POST /loyalty`, `/loyalty/redeem`, `GET/POST /challenges`, `POST /reviews`, `POST /equipment/:id/report`

## C. Operational (`Role: Staff` & `Owner`)
* `POST /api/ops/shifts/open`, `/shifts/close`
* `POST /api/ops/checkin/verify`, `/checkout`, `GET /occupancy`, `POST /trial-pass/checkin`
* `GET /api/ops/members?search=...&page=1&per_page=20`
* `POST /api/ops/transactions/manual`
* `POST /api/ops/classes`, `GET /classes/:schedule_id/attendees`
* `GET/POST/PATCH /api/ops/leads`, `GET/PATCH /api/ops/equipment`

## D. Trainer (`Role: Trainer`, `Staff` & `Owner`)
* `PUT /api/trainer/availability`, `GET /api/trainer/commissions`
* `GET /api/trainer/classes`, `PATCH /classes/:schedule_id/attendees/:member_id`
* `GET /api/trainer/pt/bookings`, `PATCH /pt/bookings/:id/complete`
* `POST /api/trainer/members/:member_id/metrics`

## E. Owner (`Role: Owner` Only)
* `PUT /api/owner/settings/branding`, `/settings/billing`, `POST /members/import`
* `POST/PUT /api/owner/branches`, `/plans`, `/promos`, `/pos/products`, `/pt-packages`, `/challenges`, `/equipment`
* `POST /api/owner/staff`, `PATCH /staff/:id/status`, `POST /transactions/:id/refund`
* `GET /api/owner/reports/revenue`, `/analytics`, `/commissions`, `/export`, `GET /audit-logs`

## F. SuperAdmin (`Role: SuperAdmin` Only)
* `GET/POST /api/superadmin/tenants`, `PATCH /tenants/:id/status`
* `GET/POST/PUT /api/superadmin/saas-plans`, `GET /reports/platform`

## G. Webhook
* `POST /api/webhooks/payment` — Midtrans/Xendit callback with HMAC-SHA512 signature verification.
