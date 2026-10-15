-- 1. Devices sync the new tables (ADR 0027).
ALTER PUBLICATION powersync ADD TABLE tags, collection_tags, note_links, field_suggestions;
--> statement-breakpoint

-- 2. Server search (ADR 0019): `simple` config over unaccented text, plus trigrams for typos.
-- unaccent() is not IMMUTABLE, so generated columns and indexes go through this wrapper.
CREATE OR REPLACE FUNCTION immutable_unaccent(input text)
  RETURNS text
  LANGUAGE sql
  IMMUTABLE PARALLEL SAFE STRICT
  AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, input) $$;
--> statement-breakpoint
-- Generated columns are not published to PowerSync (Postgres default), so this stays server-only.
ALTER TABLE notes ADD COLUMN search tsvector GENERATED ALWAYS AS (
  to_tsvector('simple', immutable_unaccent(coalesce(title, '') || ' ' || content || ' ' || fields::text))
) STORED;
--> statement-breakpoint
CREATE INDEX notes_search_idx ON notes USING gin (search);
--> statement-breakpoint
CREATE INDEX notes_search_trigram_idx ON notes
  USING gin (immutable_unaccent(lower(coalesce(title, '') || ' ' || content)) gin_trgm_ops);
--> statement-breakpoint

-- 3. App default field suggestions for people (people and tags rules 8 to 13). Labels are
-- translation keys under fieldSuggestions in the app's locale files.
INSERT INTO field_suggestions (id, user_id, model, key, label_key, type, "group", sort_order, creates_event) VALUES
  ('00000000-0000-7000-8000-000000000001', NULL, 'person', 'birthday', 'fieldSuggestions.birthday', 'date', 'dates', 1, true),
  ('00000000-0000-7000-8000-000000000002', NULL, 'person', 'favorite_color', 'fieldSuggestions.favoriteColor', 'text', 'likes', 2, false),
  ('00000000-0000-7000-8000-000000000003', NULL, 'person', 'favorite_food', 'fieldSuggestions.favoriteFood', 'text', 'likes', 3, false),
  ('00000000-0000-7000-8000-000000000004', NULL, 'person', 'favorite_series', 'fieldSuggestions.favoriteSeries', 'list', 'likes', 4, false),
  ('00000000-0000-7000-8000-000000000005', NULL, 'person', 'gift_ideas', 'fieldSuggestions.giftIdeas', 'list', 'likes', 5, false),
  ('00000000-0000-7000-8000-000000000006', NULL, 'person', 'pets', 'fieldSuggestions.pets', 'list', 'home', 6, false),
  ('00000000-0000-7000-8000-000000000007', NULL, 'person', 'address', 'fieldSuggestions.address', 'text', 'home', 7, false),
  ('00000000-0000-7000-8000-000000000008', NULL, 'person', 'allergies', 'fieldSuggestions.allergies', 'list', 'care', 8, false),
  ('00000000-0000-7000-8000-000000000009', NULL, 'person', 'clothing_size', 'fieldSuggestions.clothingSize', 'text', 'sizes', 9, false),
  ('00000000-0000-7000-8000-00000000000a', NULL, 'person', 'shoe_size', 'fieldSuggestions.shoeSize', 'text', 'sizes', 10, false)
ON CONFLICT (id) DO NOTHING;
