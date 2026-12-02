# CampusConnect Frontend

React + Vite single-page application for discovering campus events, managing RSVPs, creating events (admin), and predicting placement probability via the ML microservice.

## Pages

- `/` — Event discovery, search, category filter, and RSVP toggle
- `/events/:id` — Event details and admin deletion
- `/create` — Admin-only event creation
- `/login` & `/register` — Authentication
- `/predict` — Placement Predictor connected to `ml-service`

## Setup & Commands

```bash
npm install
npm run dev      # start Vite dev server (http://localhost:5173)
npm run lint     # run ESLint
npm run build    # build production bundle into dist/
```

## Environment Variables (Build-Time)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3001` | Express API base URL |
| `VITE_ML_URL` | `http://localhost:8000` | FastAPI ML service base URL |

## Docker

```bash
docker build --build-arg VITE_API_URL=http://localhost:3002 --build-arg VITE_ML_URL=http://localhost:8000 -t campus-web .
docker run --rm -p 8080:80 campus-web
```
