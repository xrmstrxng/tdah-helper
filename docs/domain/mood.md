# Mood of the day

Added in Phase 4b (moved from Phase 7).

1. The mood is one of five faces, from best to worst: great, good, okay, low, rough. Nothing else is stored with it.
2. There is at most one mood per user and local day (the day in the user's timezone). Picking another face changes that day's mood; tapping the picked face again clears it. Devices reuse the day's row, so a second row for the same day is rejected (`SYNC_INVALID_OPERATION`).
3. A mood is never required and nothing reminds the user to set one.
4. Mood data never leaves through any AI related code path (no such path exists in the MVP).
