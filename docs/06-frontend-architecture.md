# 06. Frontend Architecture (Static SPA — Hemat Resource Server)

Menggunakan **Static Single-Page Application (SPA)** agar beban rendering UI sepenuhnya berada di browser client, sehingga server VPS fokus 100% melayani Backend Rust & PostgreSQL (0 RAM untuk Node.js SSR).

---

## Tech Stack Frontend

* **Build Tool & Core:** `Vite` + `React` + `TypeScript`
* **Styling & UI:** `Tailwind CSS` + `shadcn/ui` (komponen aksesibel & ringan)
* **Routing:** `React Router` (dengan `RoleGuard` per `UserRole`)
* **Data Fetching & Cache:** `TanStack Query` (caching, pagination, auto-refetch)
* **HTTP Client:** `Fetch` / `Axios` wrapper dengan interceptor auto-refresh token (`POST /api/auth/refresh`)
* **Fitur Khusus Gym:**
  * `qrcode.react` — Render `qr_token` pribadi Member & Trial Pass
  * `html5-qrcode` — Scanner kamera browser untuk meja resepsionis Staff
  * `recharts` — Grafik omzet, *peak hours*, & progres *body metrics*
  * `vite-plugin-pwa` (Opsional) — Installable PWA di HP Member agar QR check-in cepat dibuka

---

## Struktur Direktori `frontend/`

```text
frontend/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx                 # Router & AuthProvider
    ├── api/
    │   ├── client.ts           # Base URL, Bearer token header, 401 auto-refresh queue
    │   └── endpoints.ts        # Typed API calls sesuai docs/04-api-endpoints.md
    ├── types/                  # TypeScript interfaces (sinkron dengan Swagger /utoipa)
    ├── components/
    │   ├── layout/             # Sidebar/BottomNav adaptif per role + White-Label logo/title
    │   ├── providers/          # ThemeProvider (fetch /api/public/tenant-config -> CSS variables)
    │   ├── guards/             # ProtectedRoute, RoleGuard & FeatureFlagGuard
    │   └── shared/             # QRDisplay, QRScanner, DataTable, Pagination, FileUpload
    └── pages/
        ├── public/             # Tenant Landing Page, Login, Register (+ Waiver), Forgot Password, Trial Pass
        ├── superadmin/         # Tenant Management, SaaS Plans & Feature Flags, Platform Revenue
        ├── member/             # Dashboard & QR, Paket/Upgrade/Freeze, Family, Kelas/Waitlist, PT, Metrics, Loyalty
        ├── staff/              # Check-in/out Scanner, Occupancy & Loker, Shift Kasir, Lead CRM, Manual POS, Equipment
        ├── trainer/            # Availability, Kelas & Absensi, Sesi PT, Commissions, Body Metrics
        └── owner/              # Branding/Tax Settings, CSV Import, Branches, Staff, Plans, Refund, Analytics, Export
```

---

## Opsi Deployment Hemat Resource

Hasil build (`npm run build`) menghasilkan folder statis `dist/` (HTML/CSS/JS murni):

1. **Opsi A — CDN Gratis (Paling Hemat, 0 Beban VPS):** Deploy `dist/` ke Cloudflare Pages / Vercel / Netlify dan arahkan request `/api/*` ke domain backend Rust.
2. **Opsi B — Single-VPS / Single-Binary:** Serve `dist/` lewat **Nginx** atau langsung oleh **Axum** (`tower_http::services::ServeDir` dengan fallback `index.html` untuk SPA routing).

---

## Panduan Eksekusi Frontend untuk AI

> "Baca `docs/06-frontend-architecture.md` dan `docs/04-api-endpoints.md`. Bangun project `frontend/` menggunakan Vite + React + TypeScript + Tailwind CSS:
> 1. Setup proyek, Tailwind, `api/client.ts` (dengan auto-refresh token saat 401), dan `RoleGuard`.
> 2. Bangun halaman Public & Auth (termasuk Digital Waiver & Trial Pass).
> 3. Bangun portal per role (`member`, `staff` dengan QR scanner, `trainer`, dan `owner`) sesuai kontrak JSON API."
