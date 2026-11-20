import { fieldTypeSchema, jsonObjectTextSchema, type FieldType } from '@recto/contracts';
import {
  findNextSuggestion,
  isFieldFilled,
  resolveFieldSuggestions,
  type FieldSuggestion,
} from '@recto/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthState } from '../../../shared/auth/use-auth-state';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { isFieldLabelKey } from '../field-labels';
import {
  PERSON_FIELD_SUGGESTIONS_SQL,
  PERSON_FIELDS_SQL,
  type FieldSuggestionRow,
} from '../queries';
import { addCustomField, setPersonField, turnOffSuggestion } from '../repository';

export interface PersonField {
  key: string;
  label: string;
  type: FieldType;
  value: unknown;
}

const toSuggestion = (row: FieldSuggestionRow): FieldSuggestion => ({
  key: row.key,
  labelKey: row.label_key,
  label: row.label,
  type: fieldTypeSchema.catch('text').parse(row.type),
  sortOrder: row.sort_order ?? 0,
  active: row.active !== 0,
  createsEvent: row.creates_event === 1,
  userId: row.user_id,
});

/**
 * A profile's filled fields (rule 5) and the invite card's one question at a time (rule 9),
 * from the suggestions of its model (rule 24).
 */
export function usePersonFields(personId: string) {
  const { t } = useTranslation();
  const db = usePowerSync();
  const auth = useAuthState();
  const timeZone = useUserTimeZone();
  const person = useQuery<{ fields: string | null; model: string }>(PERSON_FIELDS_SQL, [personId]);
  const model = person.data[0]?.model ?? 'person';
  const rows = useQuery<FieldSuggestionRow>(PERSON_FIELD_SUGGESTIONS_SQL, [model]);
  // Skips last for this card session only: leaving the page asks again next time.
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  const userId = auth.status === 'signed-in' ? auth.user.id : '';

  const values = jsonObjectTextSchema.catch({}).parse(person.data[0]?.fields ?? '{}');
  const suggestions = resolveFieldSuggestions(rows.data.map(toSuggestion));
  const labelOf = (key: string) => {
    const suggestion = suggestions.find((candidate) => candidate.key === key);
    if (suggestion?.label) return suggestion.label;
    const labelKey = suggestion?.labelKey ?? null;
    return isFieldLabelKey(labelKey) ? t(labelKey) : key;
  };
  const toField = (key: string, type: FieldType): PersonField => ({
    key,
    label: labelOf(key),
    type,
    value: values[key],
  });
  const typeOf = (key: string) => suggestions.find((s) => s.key === key)?.type ?? 'text';
  const next = findNextSuggestion(suggestions, values, skipped);
  const eventContext = {
    eventFieldKeys: suggestions.filter((s) => s.createsEvent).map((s) => s.key),
    timeZone,
  };

  return {
    isLoading: person.isLoading || rows.isLoading,
    filled: Object.keys(values)
      .filter((key) => isFieldFilled(values[key]))
      .map((key) => toField(key, typeOf(key))),
    question: next ? toField(next.key, next.type) : undefined,
    save: (key: string, value: unknown) =>
      setPersonField(db, { personId, key, value }, eventContext, new Date()),
    skip: (key: string) => {
      setSkipped(new Set([...skipped, key]));
    },
    neverAsk: async (key: string) => {
      const row =
        rows.data.find((candidate) => candidate.key === key && candidate.user_id) ??
        rows.data.find((candidate) => candidate.key === key);
      if (row) await turnOffSuggestion(db, row, userId, new Date());
    },
    addCustom: async (label: string, type: FieldType, value: unknown) => {
      const takenKeys = new Set([...suggestions.map((s) => s.key), ...Object.keys(values)]);
      const key = await addCustomField(db, { model, label, type, userId, takenKeys }, new Date());
      await setPersonField(db, { personId, key, value }, eventContext, new Date());
    },
  };
}
