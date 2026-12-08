# AivonTech Frontend (Next.js 16 App Router)

Frontend web application for **AivonTech**, built with Next.js `16.2.2`, React `19.2.4`, TypeScript, and Tailwind CSS v4.

See the root [README.md](../README.md) for full-stack architecture, database migrations, and backend configuration.

---

## Scripts

Run from `aivontech/`:

```bash
npm install
npm run dev                  # Start development server at http://localhost:3000
npm run lint                 # Run ESLint
npx tsc --noEmit             # Run TypeScript type check
npm run build                # Build production bundle
npm run start -- --port 3000 # Start production server
npm run seed:admin           # Idempotently seed default admin via backend/.venv
```

## Environment Variables (`.env.local`)

Copy `.env.example` to `.env.local`:

```env
BACKEND_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- `BACKEND_API_URL` powers same-origin `/api/*` rewrites in `next.config.ts` so `HttpOnly` JWT/refresh cookies stay first-party on `localhost:3000`.
- `NEXT_PUBLIC_SITE_URL` configures canonical and OpenGraph URLs (`app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`).

## Key Directories

- `app/` — App Router pages (public pages, `/login`, `/signup`, `/dashboard`, `/admin/login`, `/admin`, `/verify-email`, `/forgot-password`, `/reset-password`)
- `components/` — Shared UI components (`Navbar`, `Footer`, `Logo`, `ForcePasswordChangeCard`, AI chat widget)
- `lib/api.ts` — Typed `fetch` client with automatic cookie refresh handling
- `middleware.ts` — Edge route protection for `/dashboard` and `/admin`
- `scripts/seed-admin.mjs` — Cross-platform wrapper executing `../backend/scripts/seed_admin.py`
