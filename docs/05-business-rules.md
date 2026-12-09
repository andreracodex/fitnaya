# 05. Business Rules, Security & Testing

## 1. Isolasi Tenant, Feature Flags & Transaksi Atomik (`sqlx::Transaction`)
* **Tenant Isolation:** Setiap query data bisnis wajib memfilter `tenant_id` dari `TenantContext` (kecuali `SuperAdmin`). Akses fitur berbayar (seperti `multi_branch`, `pt_module`, `turnstile_gate`) wajib dicek terhadap `saas_plans.feature_flags`.
* **Pembayaran Sukses (`webhook` / manual `ops`):** Wajib atomik:
  1. Hitung `tax_idr` (berdasarkan `tenants.tax_percent`) & `service_fee_idr`, update `transactions.status = 'paid'`, increment `promos.used_count` (jika ada `promo_id`), dan update `cashier_shifts` (jika tunai/EDC).
  2. Eksekusi efek sesuai `type`: `subscription` (insert/extend), `plan_upgrade` (hitung sisa hari *prorate*, nonaktifkan paket lama, aktifkan paket baru), `freeze_fee` (aktifkan freeze, ubah status ke `'frozen'`, perpanjang `end_date`), `pt_package` (tambah kuota), `pos_retail` (kurangi `pos_products.stock`).
* **Refund (`POST /api/owner/transactions/:id/refund`):** Atomik ubah status ke `'refunded'`, kembalikan stok POS atau batalkan/kurangi langganan/saldo PT terkait, dan catat ke `audit_logs`.
* **Booking, Waitlist & PT:**
  * Booking kelas wajib `SELECT ... FOR UPDATE`; jika penuh dan memilih waitlist, masukkan `'waitlisted'` dengan `waitlist_position` berurutan.
  * Pembatalan kelas (`DELETE`) maksimal 2 jam sebelum mulai; otomatis mempromosikan antrean `'waitlisted'` teratas menjadi `'booked'` dan memicu notifikasi.
  * Selesaikan sesi PT (`PATCH /api/trainer/pt/bookings/:id/complete`) wajib memotong `remaining_sessions` (`WHERE remaining_sessions > 0`), mencatat `trainer_commissions`, dan memperbarui progres *challenge*.

## 2. Aturan Freeze, Family/Corporate & Auto-Renewal
* Freeze hanya untuk langganan `'active'` (`duration_days <= max_freeze_days`). Selama `'frozen'`, QR utama & seluruh `subscription_members` ditolak saat check-in/booking.
* Paket dengan `max_members > 1` mengizinkan penambahan sub-member ke `subscription_members` hingga batas kuota.
* Background scheduler memicu tagihan *recurring* untuk `auto_renew = TRUE` menjelang `end_date`, dan mengembalikan status `'frozen'` menjadi `'active'` saat `membership_freezes.end_date <= NOW()`.

## 3. Shift Kasir, Gate Turnstile & Loyalty/Referral
* Staff wajib memiliki `cashier_shifts` berstatus `'open'` sebelum memproses transaksi manual; saat tutup shift, sistem menghitung selisih `expected_cash_idr` vs `actual_cash_idr`.
* `/api/gate/*` wajib memvalidasi `X-Gate-Api-Key` dan mendukung `qr_token` (termasuk `trial_passes`) atau `rfid_uid`.
* Reward poin referral hanya diberikan saat member yang diajak menyelesaikan transaksi `'paid'` pertamanya.

## 4. Keamanan Webhook, Auth, Upload & UU PDP
* Webhook wajib memverifikasi *signature key* (HMAC-SHA512) & `idempotency_key`.
* Terapkan *rate limiting* pada login, register, OTP trial, forgot-password, dan check-in.
* `qr_token` menggunakan UUID acak per periode langganan (bukan `user_id`).
* Upload media memvalidasi MIME type & batas ukuran sebelum masuk ke S3/MinIO.
* `DELETE /api/auth/account` melakukan *soft-delete* (`deleted_at = NOW()`) dan anonimisasi `full_name`, `email`, `phone`, `avatar_url` agar histori `transactions` tetap valid.

## 5. Audit, Scheduler, Graceful Shutdown & Seeding
* Catat aksi sensitif (ubah harga/promo, transaksi manual, refund, nonaktifkan staff/trainer) ke `audit_logs`.
* Scheduler mengirim pengingat H-7/H-3 expired, H-1 jam kelas, dan selesai freeze via `NotificationService` -> `notification_logs`.
* Server Axum mendukung *graceful shutdown* dan *auto-seeder* pada `main.rs` untuk `super_admin`/`owner` default (dari `.env`) serta `branches` awal (plus flag `--seed-demo` untuk data demo komersial).
* Jalankan backup PostgreSQL otomatis ke S3/MinIO via cron (`scripts/backup_db.sh`).

## 6. Automated Testing
* **Unit Test:** Kalkulasi diskon promo, *upgrade prorate*, biaya/durasi freeze, dan rekonsiliasi shift.
* **Integration Test (`#[sqlx::test]`):** RBAC guard, pembayaran atomik, refund, auto-promosi waitlist, dan simulasi *concurrent booking* kelas.
