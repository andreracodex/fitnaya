# 04. API 엔드포인트 및 응답 규격

## 표준 JSON 응답 규격
* **성공:** `{ "success": true, "data": { ... } }`
* **페이지네이션 (`?page=1&per_page=20`):** `{ "success": true, "data": [ ... ], "meta": { "page": 1, "per_page": 20, "total": 120, "total_pages": 6 } }`
* **에러:** `{ "success": false, "error": { "code": "INSUFFICIENT_QUOTA", "message": "...", "details": null } }`

---

## A. 시스템, 공개, 게이트 & 인증
* `GET /health` & `GET /swagger-ui` — DB 상태 확인 & OpenAPI 문서.
* `GET /api/public/tenant-config` — `Host` / 슬러그 기반 화이트라벨 브랜딩, 세금 & 피처 플래그 조회.
* `POST /api/auth/register`, `/login`, `/refresh`, `/logout` — 인증 & 리프레시 토큰 로테이션.
* `GET /api/auth/me`, `PATCH /api/auth/profile`, `PATCH /api/auth/change-password` — 프로필 & 비밀번호 변경.
* `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` — 이메일/WhatsApp 비밀번호 재설정.
* `POST /api/auth/consent` & `DELETE /api/auth/account` — 약관 동의 기록 & 계정 비식별 삭제.
* `POST /api/uploads/media` — S3/MinIO 멀티파트 미디어 업로드.
* `POST /api/trial-pass/request` & `/verify-otp` — 1일 무료 체험권 발급.
* `POST /api/gate/checkin` & `/checkout` — 자동 게이트(`X-Gate-Api-Key`) QR/RFID 출입.
* `GET /api/plans`, `/pt-packages`, `/pos/products`, `/workouts` — 공개 카탈로그.

## B. 회원 (`Role: Member`)
* `GET /api/member/dashboard` — 활성 플랜, 잔여 일수, `qr_token`, 잔여 PT, 포인트 조회.
* `POST /api/member/subscribe`, `PATCH /subscription/auto-renew`, `POST /subscription/upgrade`
* `POST /api/member/subscription/members`, `DELETE /subscription/members/:user_id`
* `POST /api/member/subscription/freeze`, `GET /subscription/freezes`
* `GET /api/member/checkins`, `/transactions`, `/transactions/:id/invoice.pdf`
* `GET /api/member/classes`, `POST/DELETE /classes/:schedule_id/book`
* `POST /api/member/pt/subscribe`, `GET /pt/balances`, `POST/DELETE /pt/bookings`
* `GET/POST /api/member/metrics`, `GET/POST /loyalty`, `/loyalty/redeem`, `GET/POST /challenges`, `POST /reviews`, `POST /equipment/:id/report`

## C. 운영 (`Role: Staff` & `Owner`)
* `POST /api/ops/shifts/open`, `/shifts/close`
* `POST /api/ops/checkin/verify`, `/checkout`, `GET /occupancy`, `POST /trial-pass/checkin`
* `GET /api/ops/members?search=...&page=1&per_page=20`
* `POST /api/ops/transactions/manual`
* `POST /api/ops/classes`, `GET /classes/:schedule_id/attendees`
* `GET/POST/PATCH /api/ops/leads`, `GET/PATCH /api/ops/equipment`

## D. 트레이너 (`Role: Trainer`, `Staff` & `Owner`)
* `PUT /api/trainer/availability`, `GET /api/trainer/commissions`
* `GET /api/trainer/classes`, `PATCH /classes/:schedule_id/attendees/:member_id`
* `GET /api/trainer/pt/bookings`, `PATCH /pt/bookings/:id/complete`
* `POST /api/trainer/members/:member_id/metrics`

## E. 오너 (`Role: Owner` 전용)
* `PUT /api/owner/settings/branding`, `/settings/billing`, `POST /members/import`
* `POST/PUT /api/owner/branches`, `/plans`, `/promos`, `/pos/products`, `/pt-packages`, `/challenges`, `/equipment`
* `POST /api/owner/staff`, `PATCH /staff/:id/status`, `POST /transactions/:id/refund`
* `GET /api/owner/reports/revenue`, `/analytics`, `/commissions`, `/export`, `GET /audit-logs`

## F. 슈퍼관리자 (`Role: SuperAdmin` 전용)
* `GET/POST /api/superadmin/tenants`, `PATCH /tenants/:id/status`
* `GET/POST/PUT /api/superadmin/saas-plans`, `GET /reports/platform`

## G. 웹훅
* `POST /api/webhooks/payment` — HMAC-SHA512 서명 검증 기반 Midtrans/Xendit 결제 콜백.
