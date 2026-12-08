# AIvontech Backend (FastAPI + SQLModel + Neon Postgres)

Production-ready FastAPI backend powering authentication (Argon2 + JWT + rotating HttpOnly refresh cookies + Google OAuth 2.0/OIDC), project inquiries, enterprise newsletter subscriptions, careers (job postings + validated resume uploads), and the AI Sentinel support chat.

---

## Architecture Overview

- **Framework:** FastAPI + Pydantic v2 + `pydantic-settings`
- **Database:** SQLModel + SQLAlchemy 2 + `psycopg` 3 + Alembic migrations (tuned for Neon serverless Postgres)
- **Authentication:**
  - Email + password with **Argon2id** (`argon2-cffi`) and strict server-side password complexity rules
  - Short-lived **JWT access tokens** (`15 min`) + **rotating refresh tokens** (`14 days`, SHA-256 hashed in DB with token-family reuse detection) stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies
  - **Google OAuth 2.0 / OpenID Connect** via Authlib (`state` + `S256` PKCE), auto-linking verified emails to existing users, structured via `OAUTH_PROVIDER_REGISTRY` so adding GitHub/Microsoft is config-only
  - **1-hour single-use tokens** for email verification and forgot/reset password via pluggable `EmailSender` (`console`, `resend`, `smtp`)
- **Security:** CORS allowlist (`allow_credentials=True`), security headers, request body size limit (`6 MB`), `slowapi` rate limiting (stricter on `/api/v1/auth/*` and public forms), honeypot spam protection, generic auth errors (no user enumeration), structured JSON logging, `/health` & `/ready` probes.

---

## 1. Local Setup

### Prerequisites
- Python 3.12+ (or `uv`)
- Node.js 20+ (for `aivontech/` frontend)
- A [Neon](https://neon.tech) PostgreSQL database

### Backend Virtual Environment & Dependencies

```bash
cd backend

# Create & activate virtual environment (Windows PowerShell)
python -m venv .venv
.venv\Scripts\Activate.ps1

# Or on macOS / Linux:
# python3 -m venv .venv && source .venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt
```

### Environment Variables

```bash
cp .env.example .env
```

Generate two distinct cryptographic secrets for `JWT_SECRET_KEY` and `SESSION_SECRET_KEY`:

```bash
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

For **local HTTP development** (`http://localhost:3000`), set in `backend/.env`:
```env
ENVIRONMENT=development
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
CORS_ORIGINS=["http://localhost:3000"]
COOKIE_SECURE=false
```

### Run Database Migrations & Start Server

```bash
# Apply Alembic migrations to Neon
alembic upgrade head

# Start FastAPI
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Verify health probes:
- `GET http://localhost:8000/health` -> `{"status":"ok"}`
- `GET http://localhost:8000/ready` -> `{"status":"ready","database":"ok"}`

### Connect the Next.js Frontend

In `aivontech/`:
```bash
cp .env.example .env.local
npm install
npm run dev
```
Next.js rewrites `/api/*` directly to `BACKEND_API_URL` (`http://127.0.0.1:8000`), keeping browser requests **same-origin** on `http://localhost:3000` so `HttpOnly` cookies work seamlessly without cross-origin friction.

---

## 2. Neon Serverless Postgres Setup

1. Create a project and database in the [Neon Console](https://console.neon.tech).
2. Click **Connect** and select the **Pooled connection** toggle (the hostname will include `-pooler`, e.g. `ep-cool-river-123456-pooler.us-east-2.aws.neon.tech`).
3. Copy the connection string with `?sslmode=require`:
   ```env
   DATABASE_URL=postgresql://neondb_owner:PASSWORD@ep-example-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
   *(The backend automatically normalizes `postgresql://` / `postgres://` to `postgresql+psycopg://` for `psycopg` 3.)*
4. Keep `DB_POOL_SIZE=5` and `DB_MAX_OVERFLOW=5` with `pool_pre_ping=True` (already configured in `app/db/session.py`).
5. Always use Alembic (`alembic upgrade head`) for schema changes — never `create_all` in production.

---

## 3. Google Cloud Console Setup (OAuth 2.0 / OIDC)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Go to **APIs & Services → OAuth consent screen**:
   - Choose **External** (or Internal for Google Workspace).
   - Fill in App Name (`AIvontech`), Support Email, and Developer Contact.
   - Add scopes: `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized JavaScript origins:**
     - Local: `http://localhost:3000`
     - Production: `https://yourdomain.com`
   - **Authorized redirect URIs:**
     - Local (via Next.js `/api/*` rewrite — recommended for same-origin session cookies):
       `http://localhost:3000/api/v1/auth/google/callback`
     - Production:
       `https://yourdomain.com/api/v1/auth/google/callback`
4. Copy **Client ID** and **Client Secret** into `backend/.env`:
   ```env
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/v1/auth/google/callback
   ```

---

## 4. Running Tests

```bash
cd backend
.venv\Scripts\python.exe -m pytest -v
```

Tests run hermetically against an isolated in-memory SQLite database (`tests/conftest.py`), covering signup/login/logout, Argon2 hashing, refresh token rotation + reuse-family revocation, email verification, password reset, mocked Google OAuth callback + account linking, contact inquiries, newsletter, careers job postings + resume upload validation, and AI Sentinel chat.

---

## 5. Production Deployment Notes

- **HTTPS & Cookies:** Set `ENVIRONMENT=production` and `COOKIE_SECURE=true` so both access/refresh cookies and OAuth session cookies require HTTPS and HSTS is emitted.
- **Same-origin Proxy:** Point `aivontech` `BACKEND_API_URL` to your deployed FastAPI URL (e.g. Render, Railway, Fly.io, Cloud Run) so `/api/*` stays same-origin on your frontend domain.
- **CORS:** Set `CORS_ORIGINS=["https://yourdomain.com"]` and `FRONTEND_URL=https://yourdomain.com`.
- **Docker:** Build and run with the included `Dockerfile`:
  ```bash
  docker build -t aivontech-api .
  docker run --env-file .env -p 8000:8000 aivontech-api
  ```
  The container entrypoint runs `alembic upgrade head` automatically before starting `uvicorn`.
- **Resume Storage:** Resumes are stored on disk under `UPLOAD_DIR` (`uploads/resumes`). In multi-instance or ephemeral container deployments, mount a persistent volume or swap `app/services/storage.py` to S3/R2.
- **Admin Seeding & Role Governance:** Newly registered public accounts always default to `role="user"` (`POST /api/v1/auth/signup` rejects supplied roles). Seed or reset the initial admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` using `scripts/seed_admin.py` (or `cd ../aivontech && npm run seed:admin`; pass `--force` to update an existing account and re-enable `must_change_password=True`). Existing admins can promote/demote other users via `PATCH /api/v1/users/{user_id}/role`.
