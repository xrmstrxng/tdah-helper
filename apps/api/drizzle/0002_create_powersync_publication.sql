-- PowerSync replicates these tables to devices through logical replication (ADR 0006).
-- Every table a device syncs must be added here, in the migration that creates it.
-- Requires wal_level=logical on the server (infra/docker-compose.yml sets it).
CREATE PUBLICATION powersync FOR TABLE collections, notes, note_collections;
