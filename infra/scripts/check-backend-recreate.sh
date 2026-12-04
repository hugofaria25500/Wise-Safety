#!/usr/bin/env bash
# Regression test: nginx must keep reaching the backend after its container is recreated with a
# new IP (it used to cache the IP from startup and answer 502 until restarted).
# Needs the stack running: docker compose up -d --build --wait
set -euo pipefail

app_url="http://127.0.0.1:${APP_PORT:-3000}"
backend_id="$(docker compose ps -q backend)"
network="$(docker inspect -f '{{range $name, $_ := .NetworkSettings.Networks}}{{$name}}{{end}}' "$backend_id")"

docker compose rm -sf backend
# Take the IP the backend just freed, so the new backend container is forced onto another one.
squatter="$(docker run -d --rm --network "$network" postgres:18-alpine sleep 300)"
trap 'docker rm -f "$squatter" >/dev/null' EXIT
docker compose up -d --wait backend

status="$(curl -s -o /dev/null -w '%{http_code}' -X POST "$app_url/api/v1/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email": "nobody@example.com", "password": "wrong-password"}')"

if [[ "$status" != "401" ]]; then
  echo "FAIL: /api answered $status after the backend was recreated (expected 401)" >&2
  exit 1
fi
echo "OK: /api still reaches the recreated backend"
