# 0008. S3 compatible object storage with presigned uploads

- Status: Accepted
- Date: 2026-10-14

## Context

Notes can have image attachments. Storing images in the database bloats it and its backups.

## Options considered

- **S3 compatible storage with presigned uploads** (chosen).
- Images in the database.

## Decision

Attachments go to S3 compatible storage: a local service in development, Cloudflare R2 or AWS S3 in production. The device uploads directly with a presigned URL from `/v1/attachments/presign`. The API readiness check verifies the bucket.

## Consequences

- Any S3 compatible provider works (`S3_ENDPOINT`, `S3_FORCE_PATH_STYLE`).
- The local service changed from MinIO to SeaweedFS ([ADR 0024](0024-seaweedfs-for-local-object-storage.md)).
