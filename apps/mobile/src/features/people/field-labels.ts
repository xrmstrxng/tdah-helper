import en from '../../i18n/locales/en.json';

type FieldLabelKey = `fieldSuggestions.${keyof typeof en.fieldSuggestions}`;

const PREFIX = 'fieldSuggestions.';

/** App default suggestions store a translation key; anything else is shown as typed. */
export function isFieldLabelKey(key: string | null): key is FieldLabelKey {
  return key !== null && key.startsWith(PREFIX) && key.slice(PREFIX.length) in en.fieldSuggestions;
}
