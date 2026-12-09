# 06. 프론트엔드 아키텍처 (Static SPA)

서버 CPU/RAM 사용량을 최소화하기 위해 모든 UI 렌더링을 브라우저에서 처리하는 **Static SPA (`Vite + React + TypeScript + Tailwind CSS`)**를 사용합니다.

* **기술 스택:** `Vite`, `React 19`, `TypeScript`, `Tailwind CSS`, `TanStack Query`, `React Router`, `qrcode.react`, `html5-qrcode`, `lucide-react`.
* **동적 화이트라벨:** `ThemeProvider`가 `/api/public/tenant-config`를 조회하여 `--color-primary`, `--color-secondary`, 로고 및 센터명을 즉시 적용합니다.
* **배포:** `npm run build`로 생성된 정적 `dist/` 폴더를 CDN(Cloudflare Pages / Vercel) 또는 Nginx/Axum `ServeDir`로 서빙합니다.
