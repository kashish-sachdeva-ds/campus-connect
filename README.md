# CampusConnect

Full-stack campus event management and placement prediction platform built with React, Express, PostgreSQL, Redis, FastAPI, and Docker.

## Architecture

| Service | Tech | Folder | Default Port |
| --- | --- | --- | --- |
| Frontend (`web`) | React + Vite + Nginx | `campus-connect/` | `5173` (dev) / `8080` (Docker) |
| Backend (`api`) | Node.js + Express + PostgreSQL | `campus-connect-api/` | `3001` (dev) / `3002` (Docker) |
| ML Service (`ml`) | Python + FastAPI + scikit-learn | `ml-service/` | `8000` |
| Database (`db`) | PostgreSQL 17 | — | `5432` |
| Cache (`redis`) | Redis 7 | — | `6379` |

## Quick Start (Docker Compose)

```bash
docker compose up --build
```

- Frontend: `http://localhost:8080`
- Placement Predictor page: `http://localhost:8080/predict`
- Backend API health: `http://localhost:3002/health`
- ML Service Swagger docs: `http://localhost:8000/docs`

## Local Development

### 1. Backend (`campus-connect-api`)
```bash
cd campus-connect-api
npm install
npm run db:setup
npm run db:seed
npm run dev
npm test
```

### 2. ML Service (`ml-service`)
```bash
# From the root folder (where .venv is located)
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate
cd ml-service
pip install -r requirements-dev.txt
python train.py
pytest
uvicorn main:app --reload --port 8000
```

### 3. Frontend (`campus-connect`)
```bash
cd campus-connect
npm install
npm run dev
npm run lint
npm run build
```

## Environment Variables

- **Backend:** `DATABASE_URL`, `JWT_SECRET`, `PORT`
- **ML Service:** `MODEL_VERSION` (`v1` or `v2`), `SHADOW_VERSION`, `PREDICTION_LOG`, `CORS_ORIGINS`
- **Frontend (build-time):** `VITE_API_URL`, `VITE_ML_URL`