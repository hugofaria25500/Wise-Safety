# ADR 0006 — Video storage and delivery

- **Status:** Accepted — local emulator changed to RustFS by [ADR 0012](0012-rustfs-as-local-s3-store.md); the HLS transcoding part is superseded by [ADR 0018](0018-mp4-videos-without-transcoding.md)
- **Date:** 2026-12-04

## Context
The Academy streams private training videos to logged-in trainees only.

- Total video: about **5 hours** (≈300 min), uploaded by WiseSafety staff from the admin panel.
- About **5,000 trainees** in the first year.
- **Free tier only**: we pay nothing until a real need appears.
- Videos must not be reachable by people without an account (no public links).
- Videos never go into PostgreSQL. The database keeps only metadata and progress.

## Options considered
### Option A — Cloudflare R2 + HLS made with ffmpeg + presigned URLs
- ✅ Free tier: 10 GB storage, 1M writes and 10M reads per month, **no egress fees**.
- ✅ S3-compatible: we use the AWS SDK for Java we already know, with no vendor-specific code.
- ✅ HLS gives adaptive quality and fast seeking.
- ❌ We transcode ourselves (ffmpeg) and run a small job queue.
- ❌ Presigned URLs stop link sharing, not screen recording (no DRM).

### Option B — Cloudflare Stream / Mux / Bunny Stream
- ✅ Transcoding, player and signed playback built in.
- ❌ Not free: billed per minute stored and/or delivered. With 5,000 trainees, delivery cost grows quickly.

### Option C — YouTube / Vimeo "unlisted"
- ✅ Free and zero work.
- ❌ Not private (anyone with the link can watch), no control over progress tracking, external branding.

## Decision
We choose **Option A**.

**Budget fit:** 300 min in HLS with two renditions (720p ≈ 1.5 Mbps, 480p ≈ 0.8 Mbps, plus audio) is about **5–6 GB**. That leaves room in the 10 GB free tier for publication images (see [ADR 0009](0009-hosting-dns-and-free-tier-infrastructure.md)).

**Flow:**
1. **Upload:** the admin panel asks the backend for a presigned **multipart** upload. The browser sends the original file **straight to R2** (`uploads/` prefix). Multi-GB files never pass through Spring.
2. **Transcode:** a `video_jobs` row is created. A backend `@Scheduled` worker takes one job at a time (`SELECT … FOR UPDATE SKIP LOCKED`), downloads the original, runs **ffmpeg** to HLS (10-second segments, 720p + 480p), uploads the result under `videos/<id>/`, and **deletes the original** to keep within the free tier. WiseSafety keeps the master files on its own drive.
3. **Playback:** the backend checks that the user is enrolled and the video is unlocked. It returns the `.m3u8` playlists **rewritten with presigned GET URLs** for each segment, valid for 4 hours. Segments are downloaded straight from R2. The frontend plays them with **hls.js** (native HLS on Safari).

**Why 10-second segments:** fewer files means fewer R2 read operations. 5,000 trainees × 5 h ≈ 9M segment reads in total, spread over the year, which stays under 10M per month.

**New dependencies:**
| Dependency | Why |
|---|---|
| AWS SDK for Java v2 (S3 + presigner) | Talks to R2 through its S3 API |
| ffmpeg (in the backend image) | Transcoding to HLS |
| hls.js (frontend) | HLS playback in Chrome/Firefox/Edge |

## Consequences
- Running cost: €0 inside the free tier. Past 10 GB, about $0.015 per GB per month.
- The backend image can no longer be plain distroless: it needs ffmpeg. The production Dockerfile changes, and a short note goes into [ADR 0004](0004-containers-ci-and-git-hooks.md)'s follow-ups.
- Transcoding uses CPU on the app server. A 25-minute video takes about the same time to transcode. Jobs run one at a time, so the API stays responsive.
- A trainee can still screen-record. A visible watermark with the user's email can be added later if needed.
- Dev: we add **MinIO** to `compose.yml` as a local S3/R2 stand-in, so tests and local runs never touch the real bucket. Integration tests use the Testcontainers MinIO module.
- New env vars: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_VIDEOS` (listed in `.env.example`).
- Follow-up: an admin "storage used" indicator, so staff see when they approach 10 GB.
