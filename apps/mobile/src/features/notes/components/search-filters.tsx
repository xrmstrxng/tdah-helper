import { dayFilters, statusFilters } from '@recto/core';
import { Button, Chip, Text } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActionSheet } from '../../../shared/sheet/action-sheet';
import type { SearchFilterState } from '../hooks/use-filtered-search';

type FilterKind = 'person' | 'place' | 'tag' | 'day' | 'status';
const kinds: readonly FilterKind[] = ['person', 'place', 'tag', 'day', 'status'];

interface Option {
  id: string;
  label: string;
}

interface SearchFiltersProps {
  filters: SearchFilterState;
  people: readonly Option[];
  places: readonly Option[];
  tags: readonly Option[];
  onChange: (patch: SearchFilterState) => void;
}

type Translate = (key: string) => string;

/** The options a kind offers: the user's profiles and tags, or the fixed days and statuses. */
function optionsFor(kind: FilterKind, props: SearchFiltersProps, t: Translate): Option[] {
  if (kind === 'person') return [...props.people];
  if (kind === 'place') return [...props.places];
  if (kind === 'tag') return [...props.tags];
  if (kind === 'day') return dayFilters.map((id) => ({ id, label: t(`search.day.${id}`) }));
  return statusFilters.map((id) => ({ id, label: t(`search.status.${id}`) }));
}

const stateKey: Record<FilterKind, keyof SearchFilterState> = {
  person: 'personId',
  place: 'placeId',
  tag: 'tagId',
  day: 'day',
  status: 'status',
};

/**
 * One chip per filter under the search box (notes and collections rule 43): a chip names
 * its pick, or the kind when nothing is picked. Tapping one opens the options in a sheet.
 */
export function SearchFilters(props: SearchFiltersProps) {
  const { filters, onChange } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState<FilterKind | undefined>(undefined);
  const pickOf = (kind: FilterKind) => {
    const value = filters[stateKey[kind]];
    return value === undefined
      ? undefined
      : optionsFor(kind, props, t).find((option) => option.id === value);
  };
  const choose = (kind: FilterKind, id: string | undefined) => {
    onChange({ [stateKey[kind]]: id });
    setOpen(undefined);
  };
  const options = open ? optionsFor(open, props, t) : [];
  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        keyboardShouldPersistTaps="handled"
      >
        {kinds.map((kind) => {
          const pick = pickOf(kind);
          return (
            <Chip
              key={kind}
              testID={`filter-${kind}`}
              label={pick?.label ?? t(`search.filters.${kind}`)}
              selected={pick !== undefined}
              accessibilityState={{ selected: pick !== undefined }}
              onPress={() => {
                setOpen(kind);
              }}
            />
          );
        })}
      </ScrollView>
      <ActionSheet
        visible={open !== undefined}
        title={open ? t(`search.filters.${open}`) : undefined}
        onClose={() => {
          setOpen(undefined);
        }}
        testID="filter-sheet"
      >
        {options.length === 0 ? (
          <Text tone="muted">{t('search.filters.none')}</Text>
        ) : (
          <View style={styles.options}>
            {options.map((option) => (
              <Chip
                key={option.id}
                label={option.label}
                selected={open !== undefined && filters[stateKey[open]] === option.id}
                onPress={() => {
                  if (open) choose(open, option.id);
                }}
              />
            ))}
          </View>
        )}
        {open && filters[stateKey[open]] !== undefined ? (
          <Button
            testID="filter-clear"
            label={t('search.filters.clear')}
            variant="quiet"
            style={styles.clear}
            onPress={() => {
              choose(open, undefined);
            }}
          />
        ) : null}
      </ActionSheet>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  clear: { alignSelf: 'flex-start' },
});
