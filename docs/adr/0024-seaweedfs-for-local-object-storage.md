# 0024. SeaweedFS instead of MinIO for local object storage

- Status: Accepted
- Date: 2026-10-14

## Context

The brief chose MinIO for local S3 storage. MinIO stopped publishing community Docker images in October 2025 and its community repository was archived in 2026, so `minio/minio` can no longer be pulled with current fixes.

## Options considered

- **SeaweedFS (`weed mini`)** (chosen): Apache-2.0, actively maintained, one container, credentials and bucket set by environment variables.
- Garage: AGPL, light, but needs a cluster layout setup step before first use.
- RustFS: MinIO-like, but very new.
- The last MinIO image: frozen, no security fixes.

## Decision

Docker compose runs `chrislusf/seaweedfs` with `weed mini`, S3 on port 8333, bucket `echodump` created on first start. The API only depends on the S3 API, so production keeps using R2 or S3.

## Consequences

- `S3_ENDPOINT` is `http://localhost:8333` locally.
- Swapping the local service again only changes `infra/docker-compose.yml`.
