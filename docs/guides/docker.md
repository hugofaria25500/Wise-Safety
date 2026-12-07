# Docker guide

Everything runs with Docker Compose. Ports and dev values work without a `.env` file.

## Pick a mode

| You want to… | Run | Open |
|---|---|---|
| See the whole app | `docker compose up --build` | http://localhost:3000 |
| Work on the **frontend** (hot reload) | `docker compose up -d backend` (starts db, storage, mail too) then `cd frontend && pnpm dev` | http://localhost:5173 |
| Work on the **backend** | `docker compose up -d db storage mail` then `cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` (or run it from your IDE) | API on http://localhost:8080 |
| Browse the database | `docker compose up -d db`, then any client (IDE, DBeaver) | `localhost:5432`, database/user/password `wisesafety` |

| Read the emails the app sent | `docker compose up -d mail` | http://localhost:8025 (Mailpit) |
| Browse stored files (videos, images) | `docker compose up -d storage` | http://localhost:9001 (RustFS console, `wisesafety` / `wisesafety-dev-secret`) |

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

Change a port: `APP_PORT=4000 docker compose up` (also `BACKEND_PORT`, `DB_PORT`, `STORAGE_PORT`, `STORAGE_CONSOLE_PORT`, `MAIL_UI_PORT`, `MAIL_SMTP_PORT`).

## How it fits together

```
browser ──► frontend (nginx :8080 → host :3000)
              ├─ /          the built SPA (index.html, /assets/*)
              └─ /api/*  ─► backend (Spring Boot :8080) ─┬► db (PostgreSQL :5432)
                                                        ├► storage (RustFS :9000, S3 API — R2 in prod)
                                                        └► mail (Mailpit SMTP :1025 — Brevo in prod)
browser ──► storage (:9000) directly, with presigned URLs (video upload/playback)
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
- Frontend: `API_UPSTREAM` = the backend URL (default `http://backend:8080`). Build argument `VITE_SITE_URL` = the public origin used in canonical URLs and link previews (e.g. `https://wisesafety.pt`; default `http://localhost:3000`). **Set it for production images**: the build prints a warning when it is missing.
- An HTTPS proxy or load balancer in front of the frontend; it handles TLS and HSTS.

## Troubleshooting
| Symptom | Cause / fix |
|---|---|
| `docker compose up` fails with a 500 error on Windows | Docker Desktop isn't running, or WSL isn't installed |
| Port already in use | Another app uses it: change it (`APP_PORT=4000 …`) or stop the other app |
| Backend `unhealthy` | `docker compose logs backend` — usually the database isn't reachable |
| Login returns 403 through nginx | The proxy must send `Host` with the port (`$http_host`) — see `infra/nginx/default.conf.template` |
| Old data / broken schema in dev | `docker compose down -v` deletes the database volume; it's recreated on the next start |

## Video upload: what the storage must allow
The browser sends lesson videos straight to the storage and plays them from there, so two things must be set:

| Where | What | Dev (automatic) | Production (R2, once, by hand) |
|---|---|---|---|
| Bucket CORS | Allow `PUT`, `GET`, `HEAD` from the site's origin | The backend sets it on startup (`DevStorageInitializer`) | Cloudflare dashboard → the videos bucket → Settings → CORS policy |
| Content-Security-Policy | The storage origin in `connect-src` and `media-src`; `blob:` in `media-src` so the browser can read the length of a chosen video | `STORAGE_ORIGIN` in `compose.yml` | Set `STORAGE_ORIGIN` on the frontend container to the R2 endpoint |
