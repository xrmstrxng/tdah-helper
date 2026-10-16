import type { AutomaticView } from '@echodump/core';

/** The translated name of each automatic view, for Browse and the view's own header. */
export const viewTitleKeys = {
  'this-week': 'views.thisWeek',
  'about-people': 'views.aboutPeople',
  lists: 'views.lists',
  links: 'views.links',
} as const satisfies Record<AutomaticView, string>;
