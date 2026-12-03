# CampusConnect

Full-stack campus event management and placement prediction platform built with **React (Vite)**, **Express 5**, **PostgreSQL**, **FastAPI + scikit-learn**, and **Docker**.

**Live App:** [https://campusconnect-swart-zeta.vercel.app/](https://campusconnect-swart-zeta.vercel.app/)

---

## Architecture

| Component | Stack | Folder | Local / Docker Port | Production Host |
| --- | --- | --- | --- | --- |
| **Frontend (`web`)** | React 19 + Vite + Nginx | `campus-connect/` | `5173` / `8080` | Vercel (Static SPA) |
| **Backend (`api`)** | Node.js + Express 5 + `pg` | `campus-connect-api/` | `3001` / `3002` | Render (Node Web Service) |
| **ML Service (`ml`)** | Python 3.12 + FastAPI + scikit-learn | `ml-service/` | `8000` | Render (Docker Web Service) |
| **Database (`db`)** | PostgreSQL | `campus-connect-api/db/` | `5432` | Render PostgreSQL |
| **Cache (`redis`)** | Redis 7 *(Compose)* | — | `6379` | — |

---

## Features

- **Authentication & RBAC:** JWT login/registration (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`), rate-limited login, and `student` / `admin` role enforcement.
- **Events & RSVPs:** Browse, search (`?q=`), filter by category (`?category=`), RSVP / cancel RSVP with seat-limit checks, and admin event creation/deletion.
- **API Performance & Health:** Optional server-side pagination (`?page=&limit=` with `X-Total-Count`), 30s in-memory TTL cache (`X-Cache: HIT/MISS`), lightweight liveness probe (`GET /healthz`), DB-backed readiness check (`GET /health`), `trust proxy`, `CORS_ORIGIN` restriction, JSON request logs in production, fail-fast env validation, and graceful `SIGTERM` shutdown.
- **ML Placement Predictor (`/predict`):** FastAPI service serving versioned models (`v1` Logistic Regression, `v2` Random Forest) trained during Docker build, Pydantic validation (`422`), batch scoring (`POST /predict/batch`), JSONL/stdout prediction logging (`PREDICTION_LOG=stdout`), shadow mode, and PSI drift monitoring. *(Toy synthetic dataset — for educational demo use only.)*
- **Frontend SPA:** Route-level lazy loading (`React.lazy` + `Suspense`), cold-start waking-up message after 4 seconds on `/predict`, and SPA rewrites (`campus-connect/vercel.json`).

---

## Quick Start (Docker Compose)

```bash
docker compose up --build
```

- **Frontend:** `http://localhost:8080` (`http://localhost:8080/predict`)
- **Backend API:** `http://localhost:3002/health`
- **ML Service Docs:** `http://localhost:8000/docs`

---

## Local Development & Testing

### 1. Backend (`campus-connect-api`)
```bash
cd campus-connect-api
npm install
npm run db:setup
npm run db:seed
npm run dev       # Express server on http://localhost:3001
npm test          # Vitest unit + Supertest integration suite (31 tests)
```

### 2. ML Service (`ml-service`)
```bash
# Activate the root virtual environment first:
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate
cd ml-service
pip install -r requirements-dev.txt
python train.py
pytest -v         # API contract, validation, batch, logging & quality-gate tests (13 tests)
uvicorn main:app --reload --port 8000
```

### 3. Frontend (`campus-connect`)
```bash
cd campus-connect
npm install
npm run dev       # Vite dev server on http://localhost:5173
npm run lint      # ESLint check
npm run build     # Production build in dist/
```

---

## Production Deployment Summary (Render + Vercel)

Services are deployed in dependency order (**Database → API → ML → Frontend → CORS**):

1. **PostgreSQL (`campus-connect-db` on Render):** Initialize schema and seed data remotely using the External Database URL with SSL enabled:
   ```powershell
   cd campus-connect-api
   $env:DATABASE_URL="YOUR_EXTERNAL_DATABASE_URL"
   $env:DATABASE_SSL="true"
   node db/run.js db/schema.sql
   node db/run.js db/seed.sql
   ```
2. **Backend API (Render Node Web Service, Root Directory: `campus-connect-api`):**
   - Build: `npm ci --omit=dev` | Start: `npm start` | Health Check Path: `/healthz`
   - Env: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGIN=https://campusconnect-swart-zeta.vercel.app`
3. **ML Service (Render Docker Web Service, Root Directory: `ml-service`):**
   - Uses `ml-service/Dockerfile` (installs dependencies, trains models at build time, and binds to `$PORT`) | Health Check Path: `/health`
   - Env: `MODEL_VERSION=v1`, `PREDICTION_LOG=stdout`, `CORS_ORIGINS=https://campusconnect-swart-zeta.vercel.app`
4. **Frontend (Vercel Vite Project, Root Directory: `campus-connect`):**
   - Build-time Env: `VITE_API_URL` and `VITE_ML_URL` pointing to the Render services
   - SPA routing handled by `campus-connect/vercel.json`
5. **Smoke Test:**
   ```bash
   node smoke-test.mjs https://YOUR-API.onrender.com https://YOUR-ML.onrender.com https://YOUR-WEBSITE.example
   ```

Hosted on free plans: the first load can take up to a minute.
