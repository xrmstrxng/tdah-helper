-- Search uses the `simple` config with unaccent and trigram matching (ADR 0019).
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
