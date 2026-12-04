# ADR 0012 — RustFS as the local S3 store

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
[ADR 0006](0006-video-storage-and-delivery.md) planned **MinIO** as the local stand-in for Cloudflare R2 in dev and tests. MinIO no longer publishes its community Docker image: `minio/minio` is gone from Docker Hub. We need another S3-compatible store that runs in Docker and in Testcontainers.

## Options considered
### Option A — RustFS (`rustfs/rustfs`)
- ✅ A real S3 server (Apache 2.0, 1.0 released), actively maintained, MinIO-like setup (two env vars).
- ✅ Validates SigV4 signatures, so tests prove presigned URLs work and unsigned requests are refused, like R2.
- ✅ Has a `/health` endpoint and a web console.
- ❌ Younger project than MinIO.

### Option B — Adobe S3Mock
- ✅ Built for tests, creates buckets from an env var.
- ❌ Doesn't check signatures, so a broken presigning setup would still pass the tests.

### Option C — SeaweedFS / Garage / LocalStack
- ✅ Mature (SeaweedFS, Garage).
- ❌ More setup (identities file, cluster layout) for a dev-only need. LocalStack is a heavy, AWS-specific emulator.

## Decision
We choose **RustFS**, pinned to one version in `compose.yml` and `TestcontainersConfiguration`.

- Dev: the `storage` service in `compose.yml`. The backend creates the `videos` and `media` buckets on startup (dev profile only).
- Tests: a RustFS Testcontainer, wired through `DynamicPropertyRegistrar`.
- Dev and tests use region `us-east-1` (RustFS default). Production R2 uses `auto`.
- In Docker the backend reaches the store as `storage:9000`, but presigned URLs must work in the browser. So `STORAGE_PUBLIC_ENDPOINT` (`localhost:9000`) is used only for presigning. In production both are the R2 endpoint.

## Consequences
- Environment variables are named `STORAGE_*` (endpoint, region, keys, buckets), not `R2_*` as ADR 0006 sketched, because they also point at RustFS.
- If RustFS ever falls behind, swapping it is a change to two image references and the env var names of the container. The app code only speaks the S3 API.
