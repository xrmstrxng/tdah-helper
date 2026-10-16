import { calculateThisWeekStart, containsWebLink, type AutomaticView } from '@echodump/core';
import { useQuery } from '@powersync/react';
import { useState } from 'react';
import { getNoteFieldsView } from '../note-fields';
import {
  ABOUT_PEOPLE_SQL,
  CHECKLIST_ITEMS_SQL,
  LIVE_NOTES_SQL,
  TOUCHED_SINCE_SQL,
  type SearchableNoteRow,
} from '../queries';

const sqlByView: Record<AutomaticView, string> = {
  'this-week': TOUCHED_SINCE_SQL,
  'about-people': ABOUT_PEOPLE_SQL,
  lists: CHECKLIST_ITEMS_SQL,
  links: LIVE_NOTES_SQL,
};

const isUnchecked = (note: SearchableNoteRow) => {
  const view = getNoteFieldsView(note.kind, note.fields);
  return view.kind !== 'shopping_item' || !view.fields.checked;
};

const hasWebLink = (note: SearchableNoteRow) =>
  containsWebLink(`${note.title ?? ''} ${note.content ?? ''}`);

/** One automatic view's notes. Archived notes are included (auto-archive rule 4). */
export function useAutomaticView(view: AutomaticView) {
  // Fixed when the view opens, so the live query keeps the same parameters.
  const [weekStart] = useState(() => calculateThisWeekStart(new Date()).toISOString());
  const notes = useQuery<SearchableNoteRow>(
    sqlByView[view],
    view === 'this-week' ? [weekStart] : [],
  );
  const filter = view === 'lists' ? isUnchecked : view === 'links' ? hasWebLink : () => true;
  return { isLoading: notes.isLoading, notes: notes.data.filter(filter) };
}
