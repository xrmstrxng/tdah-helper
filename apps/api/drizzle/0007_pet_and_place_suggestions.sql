-- App default field suggestions for pets and places (people and tags rule 24). Labels are
-- translation keys under fieldSuggestions in the app's locale files.
INSERT INTO field_suggestions (id, user_id, model, key, label_key, type, "group", sort_order, creates_event) VALUES
  ('00000000-0000-7000-8000-00000000000b', NULL, 'pet', 'species', 'fieldSuggestions.species', 'text', 'about', 1, false),
  ('00000000-0000-7000-8000-00000000000c', NULL, 'pet', 'birthday', 'fieldSuggestions.birthday', 'date', 'dates', 2, true),
  ('00000000-0000-7000-8000-00000000000d', NULL, 'pet', 'food', 'fieldSuggestions.food', 'text', 'care', 3, false),
  ('00000000-0000-7000-8000-00000000000e', NULL, 'pet', 'vet', 'fieldSuggestions.vet', 'text', 'care', 4, false),
  ('00000000-0000-7000-8000-00000000000f', NULL, 'pet', 'vaccines', 'fieldSuggestions.vaccines', 'list', 'care', 5, false),
  ('00000000-0000-7000-8000-000000000010', NULL, 'place', 'address', 'fieldSuggestions.address', 'text', 'about', 1, false),
  ('00000000-0000-7000-8000-000000000011', NULL, 'place', 'order', 'fieldSuggestions.order', 'list', 'likes', 2, false),
  ('00000000-0000-7000-8000-000000000012', NULL, 'place', 'look_for', 'fieldSuggestions.lookFor', 'list', 'likes', 3, false),
  ('00000000-0000-7000-8000-000000000013', NULL, 'place', 'hours', 'fieldSuggestions.hours', 'text', 'about', 4, false)
ON CONFLICT (id) DO NOTHING;
