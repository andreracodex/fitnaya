# 04. API Endpoints & Response Contract

## Standar Kontrak JSON
* **Success:** `{ "success": true, "data": { ... } }`
* **Paginated (`?page=1&per_page=20`):** `{ "success": true, "data": [ ... ], "meta": { "page": 1, "per_page": 20, "total": 120, "total_pages": 6 } }`
* **Error:** `{ "success": false, "error": { "code": "INSUFFICIENT_QUOTA", "message": "...", "details": null } }`

---

## A. System, Public, Gate & Auth
* `GET /health` & `GET /swagger-ui` — Health check DB & OpenAPI docs.
* `GET /api/public/tenant-config` — Mengambil konfigurasi White-Label (logo, warna, nama gym, pajak, feature flags) berdasarkan `Host` / subdomain.
* `POST /api/auth/register` — Registrasi member baru (opsional `referral_code`, wajib persetujuan *waiver/terms*).
* `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout` — Auth & rotasi refresh token.
* `GET /api/auth/me`, `PATCH /api/auth/profile`, `PATCH /api/auth/change-password` — Profil & ganti password.
* `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` — Reset password via token/OTP.
* `POST /api/auth/consent` — Simpan persetujuan versi *Terms* / *Liability Waiver*.
* `DELETE /api/auth/account` — *Soft-delete* & anonimisasi akun (UU PDP).
* `POST /api/uploads/media` — Upload gambar/video ke S3/MinIO.
* `POST /api/trial-pass/request` & `POST /api/trial-pass/verify-otp` — Klaim *Free Trial Day Pass*.
* `POST /api/gate/checkin` & `POST /api/gate/checkout` — Perangkat *turnstile* (`X-Gate-Api-Key`) via `qr_token` atau `rfid_uid`.
* `GET /api/plans`, `GET /api/pt-packages`, `GET /api/pos/products`, `GET /api/workouts` — Katalog publik.

## B. Member (`Role: Member`)
* `GET /api/member/dashboard` — Status langganan, sisa hari, `qr_token`, sisa sesi PT, & saldo poin.
* `POST /api/member/subscribe` — Beli paket online (mendukung `promo_code`, `enable_auto_renew`).
* `PATCH /api/member/subscription/auto-renew` — Toggle perpanjangan otomatis.
* `POST /api/member/subscription/upgrade` — *Upgrade* paket dengan perhitungan *prorate*.
* `POST /api/member/subscription/members`, `DELETE /api/member/subscription/members/:user_id` — Kelola sub-member Family/Corporate.
* `POST /api/member/subscription/freeze`, `GET /api/member/subscription/freezes` — Pengajuan & riwayat freeze berbayar.
* `GET /api/member/checkins`, `GET /api/member/transactions`, `GET /api/member/transactions/:id/invoice.pdf` — Riwayat check-in, invoice & download PDF.
* `GET /api/member/classes`, `POST /api/member/classes/:schedule_id/book`, `DELETE /api/member/classes/:schedule_id/book` — Jadwal, booking, waitlist, & cancel.
* `POST /api/member/pt/subscribe`, `GET /api/member/pt/balances`, `POST /api/member/pt/bookings`, `DELETE /api/member/pt/bookings/:id` — Paket & booking sesi PT.
* `GET /api/member/metrics`, `POST /api/member/metrics` — Pencatatan & riwayat *body metrics*.
* `GET /api/member/loyalty`, `POST /api/member/loyalty/redeem` — Saldo & penukaran poin.
* `GET /api/member/challenges`, `POST /api/member/challenges/:id/join` — Daftar & ikuti challenge.
* `POST /api/member/reviews` — Rating & ulasan kelas/trainer.
* `POST /api/member/equipment/:id/report` — Lapor alat gym rusak.

## C. Operational (`Role: Staff` & `Owner`)
* `POST /api/ops/shifts/open`, `POST /api/ops/shifts/close` — Buka & tutup shift kasir (rekonsiliasi kas).
* `POST /api/ops/checkin/verify`, `POST /api/ops/checkout`, `GET /api/ops/occupancy?branch_id=...` — Check-in/out QR/RFID, loker, & *live occupancy*.
* `POST /api/ops/trial-pass/checkin` — Verifikasi QR tamu *Free Trial*.
* `GET /api/ops/members?search=...&page=1&per_page=20` — Cari member.
* `POST /api/ops/transactions/manual` — Pembayaran tunai/EDC (`subscription`, `freeze_fee`, `pt_package`, `pos_retail`).
* `POST /api/ops/classes`, `GET /api/ops/classes/:schedule_id/attendees` — Kelola kelas & daftar peserta/waitlist.
* `GET /api/ops/leads`, `POST /api/ops/leads`, `PATCH /api/ops/leads/:id` — Kelola prospek *Lead CRM* (*trial* -> *converted*).
* `GET /api/ops/equipment`, `PATCH /api/ops/equipment/:id`, `PATCH /api/ops/equipment/tickets/:ticket_id` — Kelola status alat & tiket kerusakan.

## D. Trainer (`Role: Trainer`, `Staff` & `Owner`)
* `PUT /api/trainer/availability`, `GET /api/trainer/commissions` — Atur jam tersedia & cek komisi pribadi.
* `GET /api/trainer/classes`, `PATCH /api/trainer/classes/:schedule_id/attendees/:member_id` — Kelas diajar & absensi (`attended`).
* `GET /api/trainer/pt/bookings`, `PATCH /api/trainer/pt/bookings/:id/complete` — Jadwal & selesaikan sesi PT.
* `POST /api/trainer/members/:member_id/metrics` — Catat pengukuran *body metrics* member.

## E. Owner (`Role: Owner` Only)
* `PUT /api/owner/settings/branding` & `PUT /api/owner/settings/billing` — Atur logo, warna tema, nama gym, PPN (`tax_percent`), & biaya admin.
* `POST /api/owner/members/import` — Import data member lama secara massal via file CSV.
* `POST /api/owner/branches`, `PUT /api/owner/branches/:id` — Kelola cabang.
* `POST /api/owner/staff`, `PATCH /api/owner/staff/:id/status` — Kelola akun `staff` & `trainer`.
* `POST/PUT /api/owner/plans`, `/promos`, `/pos/products`, `/pt-packages`, `/challenges`, `/equipment` — Master data.
* `POST /api/owner/transactions/:id/refund` — Refund/void transaksi atomik.
* `GET /api/owner/reports/revenue`, `/analytics`, `/commissions` — Laporan omzet, retensi, *peak hours* & payroll komisi.
* `GET /api/owner/reports/export?type=revenue&format=csv|pdf` — Export laporan pembukuan.
* `GET /api/owner/audit-logs?page=1&per_page=20` — Jejak audit aktivitas sensitif.

## F. SuperAdmin (`Role: SuperAdmin` Only — Platform Level)
* `GET /api/superadmin/tenants`, `POST /api/superadmin/tenants`, `PATCH /api/superadmin/tenants/:id/status` — Onboarding, aktivasi, & suspend tenant gym.
* `GET /api/superadmin/saas-plans`, `POST /api/superadmin/saas-plans`, `PUT /api/superadmin/saas-plans/:id` — Kelola paket langganan SaaS & `feature_flags`.
* `GET /api/superadmin/reports/platform` — Monitoring total tenant aktif, MRR platform, & penggunaan resource.

## G. Webhook (`Public` + Signature Verification)
* `POST /api/webhooks/payment` — Callback Midtrans/Xendit (termasuk event *recurring billing*).
