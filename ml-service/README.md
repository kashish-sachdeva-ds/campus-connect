# CampusConnect ML Service

FastAPI microservice serving the CampusConnect Placement Predictor (`v1` Logistic Regression and `v2` Random Forest), with Pydantic validation, batch scoring, prediction logging, shadow mode, and PSI drift monitoring.

> **Disclaimer:** Trained on synthetic toy data for educational purposes only. Do not use for real-world hiring or student evaluation decisions.

## Setup & Run Locally

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate
pip install -r requirements-dev.txt
python train.py
pytest -v
uvicorn main:app --reload --port 8000
```

Interactive Swagger docs: `http://localhost:8000/docs`

## Endpoints

- `GET /health` — Service health and active `model_version`
- `GET /model-info` — Active model metadata, metrics, and `shadow_version`
- `POST /predict` — Single student placement probability prediction
- `POST /predict/batch` — Vectorised batch predictions (1–1000 students)
- `GET /stats` — In-memory request count and average inference latency

## MLOps Scripts

```bash
python simulate_traffic.py normal 100
python simulate_traffic.py drift 100
python compare_shadow.py
python drift_check.py predictions.jsonl v1
python compare_batch.py
```

## Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `MODEL_VERSION` | `v1` | Active model (`v1` or `v2`) |
| `SHADOW_VERSION` | `""` | Optional shadow model logged without affecting responses |
| `PREDICTION_LOG` | `predictions.jsonl` | Path for JSONL prediction logs, or `stdout` for cloud log collectors (`/tmp/predictions.jsonl` in Docker) |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:8080` | Comma-separated allowed frontend origins |

## Docker

```bash
docker build -t ml-service:1.0 .
docker run --rm -p 8000:8000 -e MODEL_VERSION=v1 ml-service:1.0
```
