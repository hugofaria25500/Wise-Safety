# Docker guide

Everything runs with Docker Compose. Ports and dev values work without a `.env` file.

## Pick a mode

| You want to… | Run | Open |
|---|---|---|
| See the whole app | `docker compose up --build` | http://localhost:3000 |
| Work on the **frontend** (hot reload) | `docker compose up -d db backend` then `cd frontend && pnpm dev` | http://localhost:5173 |
| Work on the **backend** | `docker compose up -d db` then `cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` (or run it from your IDE) | API on http://localhost:8080 |
| Browse the database | `docker compose up -d db`, then any client (IDE, DBeaver) | `localhost:5432`, database/user/password `wisesafety` |

Demo login (dev profile): **demo@example.com / Password123!**
Swagger UI (dev only): http://localhost:8080/swagger-ui.html

## Everyday commands

| Task | Command |
|---|---|
| Start in the background and wait until healthy | `docker compose up -d --build --wait` |
| See what's running | `docker compose ps` |
| Follow the backend logs | `docker compose logs -f backend` |
| Stop (keep data) | `docker compose down` |
| Stop and **delete the database** | `docker compose down -v` |
| Rebuild one image after a change | `docker compose up -d --build frontend` |

Change a port: `APP_PORT=4000 docker compose up` (also `BACKEND_PORT`, `DB_PORT`).

## How it fits together

```
browser ──► frontend (nginx :8080 → host :3000)
              ├─ /          the built SPA (index.html, /assets/*)
              └─ /api/*  ─► backend (Spring Boot :8080) ─► db (PostgreSQL :5432)
```

| File | What |
|---|---|
| `compose.yml` | Dev stack (dev profile, demo data, published ports) |
| `infra/backend/Dockerfile` | JDK build → JRE runtime, non-root |
| `infra/frontend/Dockerfile` | Node build → nginx runtime, non-root |
| `infra/nginx/` | SPA serving, `/api` proxy, security headers (CSP) |

Why these choices: [ADR 0004](../adr/0004-containers-ci-and-git-hooks.md) and [ADR 0005](../adr/0005-simplify-boilerplate-tooling.md).

## Production
The two images (`infra/backend`, `infra/frontend`) are production-ready; how to run them depends on where you deploy. What they need:
- Backend: `SPRING_PROFILES_ACTIVE=prod` and every variable in [.env.example](../../.env.example) with real values. Actuator listens on internal port 8081 (`/actuator/health/readiness`).
- Frontend: `API_UPSTREAM` = the backend URL (default `http://backend:8080`).
- An HTTPS proxy or load balancer in front of the frontend; it handles TLS and HSTS.

## Troubleshooting
| Symptom | Cause / fix |
|---|---|
| `docker compose up` fails with a 500 error on Windows | Docker Desktop isn't running, or WSL isn't installed |
| Port already in use | Another app uses it: change it (`APP_PORT=4000 …`) or stop the other app |
| Backend `unhealthy` | `docker compose logs backend` — usually the database isn't reachable |
| Login returns 403 through nginx | The proxy must send `Host` with the port (`$http_host`) — see `infra/nginx/default.conf.template` |
| Old data / broken schema in dev | `docker compose down -v` deletes the database volume; it's recreated on the next start |
