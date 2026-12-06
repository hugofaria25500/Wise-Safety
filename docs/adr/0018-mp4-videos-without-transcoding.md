# ADR 0018 — MP4 lesson videos without transcoding

- **Status:** Accepted
- **Date:** 2026-12-07

## Context
[ADR 0006](0006-video-storage-and-delivery.md) planned HLS: upload an original, transcode it with ffmpeg on the app server, serve playlists with presigned segments. It gives adaptive quality but needs an ffmpeg worker, a job table and a lot of CPU and code. We have about 5 hours of video and a free tier to respect.

## Options considered
### Option A — HLS with ffmpeg (ADR 0006)
- ✅ Adaptive quality, fast start on slow connections.
- ❌ Heavy to build and run; the server must transcode.

### Option B — Store the MP4 as uploaded and play it directly
- ✅ Simple: no worker, no job table. Browsers play MP4 natively and support seeking (range requests) from the storage.
- ✅ Same storage (Cloudflare R2: 10 GB free, no egress fees; RustFS in dev) and the same presigned URLs.
- ❌ One quality only; the admin must upload web-friendly files (H.264/AAC).

## Decision
We choose **Option B**.
- Only `video/mp4` is accepted, with a maximum size from configuration.
- The browser uploads straight to the storage with a presigned URL. Playback uses a presigned GET URL that lasts a few hours.
- The video is private: there are no public links.

## Consequences
- ADR 0006's transcoding part is not built. If long videos or slow connections become a problem, we add HLS with a new ADR that supersedes this one.
- The lesson stores the storage key, size and duration.
