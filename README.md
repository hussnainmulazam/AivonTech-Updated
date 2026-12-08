# AivonTech Full-Stack Platform

Full-stack web platform for **AivonTech** (`aivontech/` Next.js 16 frontend + `backend/` FastAPI + SQLModel + Neon Postgres backend).

---

## Project Structure

```text
AivonTech/
├── README.md                    # Root project documentation
├── aivontech/                   # Next.js 16 (App Router, React 19, Tailwind CSS v4)
│   ├── app/                     # Public pages, /login, /signup, /dashboard, /admin, /admin/login
│   ├── components/              # UI components, Navbar, Footer, Logo, ForcePasswordChangeCard
│   ├── lib/                     # API client (lib/api.ts), SEO helpers, static services data
│   ├── public/                  # Static assets, icons, companylogo/, images/
│   ├── scripts/seed-admin.mjs   # Node wrapper for idempotent admin seeding
│   ├── middleware.ts            # Session cookie route guard for /dashboard and /admin
│   └── next.config.ts           # Same-origin /api/* rewrite proxy to FastAPI backend
└── backend/                     # FastAPI + SQLModel + Alembic + Neon PostgreSQL
    ├── alembic/versions/        # Database migrations (0001 -> 0003)
    ├── app/
    │   ├── api/v1/              # Routers: auth, users, contact, newsletter, careers, chat
    │   ├── core/                # config, security (Argon2 + JWT), deps (RBAC), rate_limit
    │   ├── db/                  # SQLModel/SQLAlchemy Neon session engine & seed helpers
    │   ├── models/              # user, contact, newsletter, careers, chat SQLModel tables
    │   ├── schemas/             # Pydantic v2 request/response schemas
    │   ├── services/            # auth, email, oauth, chat, rag, storage business logic
    │   └── main.py              # FastAPI factory, CORS, security/size middleware, probes
    ├── scripts/seed_admin.py    # Idempotent admin seed CLI (--force supported)
    ├── tests/                   # Pytest + FastAPI TestClient suite
    ├── Dockerfile               # Production container entrypoint (alembic upgrade + uvicorn)
    └── requirements.txt
```

---

## Tech Stack

### Frontend (`aivontech/`)
- **Framework:** Next.js `16.2.2` (App Router + Turbopack) with React `19.2.4` and TypeScript `5`
- **Styling & UI:** Tailwind CSS v4, Framer Motion, Lucide React, Tabler Icons, shadcn
- **API Integration:** Same-origin `/api/*` Next.js rewrite in `next.config.ts` (`BACKEND_API_URL` -> `http://127.0.0.1:8000`) so `HttpOnly` auth cookies work cleanly without cross-origin friction
- **SEO:** `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`, `lib/seo.ts`

### Backend (`backend/`)
- **Framework:** FastAPI + Pydantic v2 + `pydantic-settings`
- **Database:** SQLModel + SQLAlchemy + `psycopg` 3 + Alembic migrations against Neon Serverless PostgreSQL
- **Authentication & Security:**
  - Argon2id password hashing (`argon2-cffi`) with server-side complexity rules (`validate_password_strength`)
  - Short-lived HS256 JWT access tokens (`15 min`) + SHA-256 hashed rotating refresh tokens (`14 days`) in `HttpOnly`, `SameSite=Lax` cookies
  - Google OAuth 2.0 / OpenID Connect via Authlib (`state` + PKCE)
  - Brute-force login protection (`LoginAttemptTracker`: max **5 failed attempts per 15 minutes** per IP/email -> HTTP `429`) + `slowapi` route rate limits + `MAX_REQUEST_SIZE_BYTES` (`6 MB`)
  - Role-Based Access Control (`user` / `admin`) + forced first-login password rotation (`must_change_password`)
- **AI Chatbot (RAG):** AI Sentinel assistant backed by `openai-agents` + grounded RAG over company services and open job data (`app/services/rag_service.py`)

---

## Prerequisites

- **Node.js** 20+ and **npm**
- **Python** 3.12+ (or `uv`)
- **Neon PostgreSQL** database (pooled connection string with `sslmode=require`)

---

## Quick Start (Local Development)

### 1. Backend Setup (`backend/`)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1        # macOS/Linux: source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env            # macOS/Linux: cp .env.example .env
```

Edit `backend/.env` and set required secrets (never commit `.env`):

```env
ENVIRONMENT=development
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
CORS_ORIGINS=["http://localhost:3000"]
COOKIE_SECURE=false

DATABASE_URL=postgresql://user:password@ep-example-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
JWT_SECRET_KEY=<generate-64-byte-secret>
SESSION_SECRET_KEY=<generate-different-64-byte-secret>

# Initial Admin Seed Credentials (used only by seed_admin script)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<initial-temporary-password>
```

Generate strong secrets with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Apply Alembic migrations and start the backend:

```powershell
cd backend
.venv\Scripts\python.exe -m alembic upgrade head
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Verify probes:
- `GET http://127.0.0.1:8000/health` -> `{"status":"ok"}`
- `GET http://127.0.0.1:8000/ready` -> `{"status":"ready","database":"ok"}`

### 2. Frontend Setup (`aivontech/`)

```powershell
cd aivontech
copy .env.example .env.local      # macOS/Linux: cp .env.example .env.local
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`. For a production build locally:

```powershell
cd aivontech
npm run build
npm run start -- --port 3000
```

---

## Admin Account Seeding & Portal

Public `/signup` strictly assigns `role="user"` and rejects any supplied `role` field (`HTTP 422`). Create or reset the initial admin from `backend/.env` using the idempotent CLI:

```powershell
cd aivontech

# Create admin user if not already present (idempotent, hashes with Argon2id)
npm run seed:admin

# Force-reset admin password hash from backend/.env & require password change on next login
npm run seed:admin -- --force
```

- **Admin Login Page:** `http://localhost:3000/admin/login`
- **Admin Console:** `http://localhost:3000/admin` (redirects unauthenticated users to `/admin/login`)
- **First-Login Requirement:** Seeded admins have `must_change_password=True` and must set a permanent password (`>= 8` chars, uppercase, lowercase, digit, special character) before unlocking admin tables and user role controls.

---

## Key Frontend Routes & Backend Endpoints

### Frontend Pages (`aivontech/app/`)
- Public: `/`, `/services`, `/services/[id]`, `/pricing`, `/about`, `/careers`, `/contact`, `/faq`, `/security`, `/privacy`, `/terms`
- Auth & User Portal: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/dashboard`
- Admin Portal: `/admin/login`, `/admin`

### Backend API v1 (`/api/v1`)
| Prefix | Purpose |
| :--- | :--- |
| `/api/v1/auth` | Signup, login, `/admin/login`, `/change-password`, refresh rotation, logout, session, verification, password reset, OAuth |
| `/api/v1/users` | `/me` profile read/update; admin-only user directory (`GET /`) and role assignment (`PATCH /{user_id}/role`) |
| `/api/v1/contact` | Public inquiry intake (honeypot-protected), user inquiries (`/me`), admin status management |
| `/api/v1/newsletter` | Subscribe / unsubscribe & admin subscriber list |
| `/api/v1/careers` | Active job postings, resume file upload applications (`PDF`/`DOCX` up to 5 MB), admin review & download |
| `/api/v1/chat` | RAG-powered AI Sentinel chat sessions & messages |

---

## Testing & Quality Checks

### Backend (`pytest`)

```powershell
cd backend
.venv\Scripts\python.exe -m pytest -v
```

Runs an isolated in-memory SQLite test database covering auth, JWT/cookie rotation, password reset, mocked OAuth, RBAC, admin seeding (`--force` + idempotency + `must_change_password`), login brute-force rate limiting (`429`), contact, newsletter, careers uploads, and RAG chat.

### Frontend (`tsc` + `eslint`)

```powershell
cd aivontech
npx tsc --noEmit
npm run lint
```

---

## Live Deployments (Vercel)

- **Frontend:** https://aivontechfrontend.vercel.app/
- **Backend API:** https://aivontechbackend.vercel.app/
- **Google Auth (Frontend Same-Origin Flow):** `https://aivontechfrontend.vercel.app/api/v1/auth/google/login`
- **Google OAuth Redirect URI (Primary):** `https://aivontechfrontend.vercel.app/api/v1/auth/google/callback`

Add these to **Google Cloud Console -> APIs & Services -> Credentials**:
- **Authorized JavaScript origins:** `https://aivontechfrontend.vercel.app`, `https://aivontechbackend.vercel.app`, `http://localhost:3000`
- **Authorized redirect URIs:** `https://aivontechfrontend.vercel.app/api/v1/auth/google/callback`, `https://aivontechbackend.vercel.app/api/v1/auth/google/callback`, `http://localhost:8000`, `http://localhost:3000/api/v1/auth/google/callback`

In Vercel Project Environment Variables:
- **Frontend (`aivontech`):** `BACKEND_API_URL=https://aivontechbackend.vercel.app`, `NEXT_PUBLIC_SITE_URL=https://aivontechfrontend.vercel.app`
- **Backend (`backend`):** `FRONTEND_URL=https://aivontechfrontend.vercel.app`, `BACKEND_URL=https://aivontechbackend.vercel.app`, `CORS_ORIGINS=["https://aivontechfrontend.vercel.app","https://aivontechbackend.vercel.app"]`, `COOKIE_SECURE=true`, `GOOGLE_REDIRECT_URI=https://aivontechfrontend.vercel.app/api/v1/auth/google/callback`

---

## Production Notes

- Set `ENVIRONMENT=production` and `COOKIE_SECURE=true` in `backend/.env` when deploying behind HTTPS.
- Set `BACKEND_API_URL` in `aivontech/` and `CORS_ORIGINS` / `FRONTEND_URL` in `backend/` to match your production domains.
- In multi-instance deployments, switch `RATE_LIMIT_STORAGE_URI` from `memory://` to Redis and back `UPLOAD_DIR` / resume storage with persistent object storage (`STORAGE_BUCKET`).
- See [backend/README.md](backend/README.md) and [aivontech/README.md](aivontech/README.md) for service-specific details.
