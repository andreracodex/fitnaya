# 06. Frontend Architecture (Static SPA)

Uses a **Static Single-Page Application (SPA)** (`Vite + React + TypeScript + Tailwind CSS`) so all UI rendering runs in the browser, keeping server RAM/CPU usage near zero.

* **Stack:** `Vite`, `React 19`, `TypeScript`, `Tailwind CSS`, `TanStack Query`, `React Router`, `qrcode.react`, `html5-qrcode`, `lucide-react`.
* **Dynamic White-Label:** `ThemeProvider` fetches `/api/public/tenant-config` and applies `--color-primary`, `--color-secondary`, logo, and gym name.
* **Deployment:** Build static `dist/` (`npm run build`) and serve via CDN (Cloudflare Pages / Vercel) or Nginx/Axum `ServeDir`.
