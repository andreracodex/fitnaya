# 07. SaaS Multi-Tenant, White-Label & Kesiapan Komersial

Arsitektur **1 Codebase, 2 Mode Deployment** sehingga produk dapat dijual sebagai **SaaS langganan** maupun **Dedicated White-Label** per klien.

---

## 1. Mode Deployment & Resolusi Tenant
* **Mode SaaS (`SINGLE_TENANT_MODE=false`):**
  * Subdomain otomatis: `goldgym.fitnaya.id` -> `tenants.slug = 'goldgym'`.
  * Custom Domain White-Label: `app.goldgym.com` (CNAME ke server Anda) -> `tenants.custom_domain = 'app.goldgym.com'`.
* **Mode Dedicated (`SINGLE_TENANT_MODE=true`):**
  * Di-deploy di VPS klien sendiri dengan 1 tenant default aktif tanpa perlu subdomain.
* **Middleware `TenantContext`:** Membaca header `Host` (atau `X-Tenant-Slug`), mencari di `Moka` in-memory cache (fallback ke PostgreSQL), memvalidasi `status == 'active'`, dan menyuntikkan `tenant_id` + `feature_flags` ke setiap handler.

---

## 2. Dynamic White-Label Branding & Feature Flags
* Frontend memanggil `GET /api/public/tenant-config` saat initial load dan menerapkan:
  * `gym_name`, `logo_url`, `favicon_url`
  * `primary_color` & `secondary_color` ke CSS variables (`--color-primary`, `--color-secondary`)
  * `tax_percent` (PPN) & `service_fee_idr`
* **Feature Flags (`saas_plans.feature_flags` JSONB):** Mengontrol modul berbayar per paket SaaS, misalnya:
  ```json
  {
    "multi_branch": true,
    "pt_module": true,
    "turnstile_gate": false,
    "custom_domain": true,
    "csv_import": true
  }
  ```

---

## 3. Fitur Komersial Tambahan
* **Lead CRM (`leads`):** Mengelola prospek dari *Free Trial* / landing page (`new` -> `contacted` -> `trial` -> `converted` / `lost`) oleh Staff & Owner.
* **Pajak (PPN) & Biaya Admin:** Kalkulasi `tax_idr` dan `service_fee_idr` otomatis pada `transactions` serta ditampilkan di invoice PDF.
* **Import Member Massal (CSV):** `POST /api/owner/members/import` memvalidasi format CSV (nama, email, HP, paket, tanggal expired) dan memasukkannya dalam transaksi atomik untuk onboarding klien baru.

---

## 4. Demo Seeder, Backup & CI/CD
* **Demo Seeder (`--seed-demo`):** Mengisi data contoh realistis (tenant demo, 2 cabang, paket, kelas, member, dan transaksi 30 hari) untuk keperluan sales demo.
* **Automated DB Backup:** Cron job harian `pg_dump` terenkripsi yang di-upload ke S3/MinIO (`scripts/backup_db.sh`).
* **Reverse Proxy & CI/CD:** `Caddy` (auto-HTTPS SSL untuk wildcard subdomain & custom domain klien) + GitHub Actions (`cargo fmt --check`, `cargo clippy`, `cargo test`, build Docker).
