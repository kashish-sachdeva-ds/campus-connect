# CampusConnect API

![CI](https://github.com/YOUR_USERNAME/campus-connect-api/actions/workflows/ci.yml/badge.svg)

REST API for the CampusConnect event and RSVP platform, built with Express 5, PostgreSQL, JWT authentication, in-memory TTL caching, and Vitest + Supertest.

> Replace `YOUR_USERNAME` in the badge URL above with your GitHub username after pushing.

## Features

- JWT authentication (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`) with rate-limited login
- Role-based authorization (`student` / `admin`)
- Events CRUD & RSVPs (`GET /events`, `GET /events/:id`, `POST /events`, `PUT /events/:id`, `DELETE /events/:id`, `POST/DELETE /events/:id/rsvp`)
- Server-side filtering (`?category=&q=`), pagination (`?page=&limit=` with `X-Total-Count`), and 30s TTL caching (`X-Cache`)
- Database readiness check at `GET /health` and lightweight liveness check at `GET /healthz`
- Production-ready Express config: `trust proxy`, `CORS_ORIGIN` allowlist, JSON request logs in production, fail-fast env check, and `SIGTERM` graceful shutdown

## Setup & Commands

Create a `.env` file (never commit it):
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/campus_connect
PORT=3001
JWT_SECRET=replace-with-a-strong-secret
```

```bash
npm install
npm run db:setup
npm run db:seed
npm run dev       # start dev server on port 3001
npm test          # run Vitest unit + integration tests
```

## Docker

```bash
docker build -t campus-api .
docker run --rm --env-file .env -p 3002:3001 campus-api
```
