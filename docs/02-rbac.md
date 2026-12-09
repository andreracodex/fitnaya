# 02. Role-Based Access Control (RBAC) Matrix

Satu pintu login (`POST /api/auth/login`) membedakan hak akses via `UserRole` enum (`super_admin`, `owner`, `staff`, `trainer`, `member`). Perangkat pintu putar (*turnstile*) menggunakan header `X-Gate-Api-Key`.

| Fitur / Endpoint | `SuperAdmin` | `Owner` | `Staff` | `Trainer` | `Member` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Kelola Tenant Gym, Paket SaaS & Feature Flags | ✅ | ❌ | ❌ | ❌ | ❌ |
| Dynamic Branding (Logo/Warna), Pajak (PPN) & Import CSV | ❌ | ✅ | ❌ | ❌ | ❌ |
| Kelola Cabang Gym (Multi-Branch) | ❌ | ✅ | ❌ | ❌ | ❌ |
| Kelola Akun Staff & Trainer (Create/Deactivate) | ❌ | ✅ | ❌ | ❌ | ❌ |
| Lihat Laporan Keuangan, Omzet, Retensi & Komisi Trainer | ❌ | ✅ | ❌ | ❌ | ❌ |
| Export Laporan (CSV/PDF) & Refund / Void Transaksi | ❌ | ✅ | ❌ | ❌ | ❌ |
| Lihat Audit Log Aktivitas Sensitif | ❌ | ✅ | ❌ | ❌ | ❌ |
| CRUD Paket Membership (incl. Family/Corporate), Promo & Freeze | ❌ | ✅ | ❌ | ❌ | ❌ |
| CRUD Produk POS, Paket PT & Gym Challenges | ❌ | ✅ | ❌ | ❌ | ❌ |
| Kelola Jadwal Kelas, Kuota, Inventaris Alat & Lead CRM | ❌ | ✅ | ✅ | ❌ | ❌ |
| Buka/Tutup Shift Kasir & Rekonsiliasi Kas | ❌ | ✅ | ✅ | ❌ | ❌ |
| Validasi Check-in/out, Sewa Loker & Trial Pass (Scan QR) | ❌ | ✅ | ✅ | ❌ | ❌ |
| Registrasi & Pembayaran Manual (Membership/Freeze/PT/POS) | ❌ | ✅ | ✅ | ❌ | ❌ |
| Lihat Semua Daftar Member & Live Occupancy | ❌ | ✅ | ✅ | ❌ | ❌ |
| Atur Ketersediaan Jam Kerja & Lihat Komisi Pribadi | ❌ | ✅ | ❌ | ✅ | ❌ |
| Lihat Jadwal Mengajar, Sesi PT & Absen Peserta (`attended`) | ❌ | ✅ | ✅ | ✅ | ❌ |
| Catat & Lihat Body Metrics / Progress Tracking | ❌ | ✅ | ❌ | ✅ | ✅ |
| Beli Paket Membership / PT Online, Auto-Renew & Upgrade (Prorate) | ❌ | ❌ | ❌ | ❌ | ✅ |
| Kelola Sub-Member (Paket Family/Corporate) & Ajukan Freeze | ❌ | ❌ | ❌ | ❌ | ✅ |
| Referral, Ikut Challenge, Tukar Loyalty Points & Beri Review | ❌ | ❌ | ❌ | ❌ | ✅ |
| Lihat QR Code, Status Aktif, Riwayat Check-in & Download Invoice PDF | ❌ | ❌ | ❌ | ❌ | ✅ |
| Booking, Cancel, Waitlist Kelas & Booking Sesi PT | ❌ | ❌ | ❌ | ❌ | ✅ |
| Lapor Alat Gym Rusak | ❌ | ✅ | ✅ | ✅ | ✅ |
| Kelola Profil, Upload Media, Consent Waiver & Hapus Akun (Soft-Delete) | ✅ | ✅ | ✅ | ✅ | ✅ |
| Akses Workout Library | ❌ | ✅ | ✅ | ✅ | ✅ |
