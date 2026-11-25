import { dayFilters, statusFilters, type DayFilter, type StatusFilter } from '@recto/core';
import { Button, Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ActionSheet } from '../../../shared/sheet/action-sheet';
import type { FilteredSearch } from '../hooks/use-filtered-search';

interface Option {
  id: string;
  label: string;
}

interface GroupProps {
  title: string;
  /** "All": the whole model at once, when the group is people or places. */
  all?: { label: string; selected: boolean; onPress: () => void } | undefined;
  options: readonly Option[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
  emptyText: string;
}

/** One section of the sheet: a label, then chips that toggle one by one. */
function FilterGroup({ title, all, options, selectedIds, onToggle, emptyText }: GroupProps) {
  return (
    <View style={styles.group}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.chips}>
        {all ? (
          <Chip
            label={all.label}
            selected={all.selected}
            accessibilityState={{ selected: all.selected }}
            onPress={all.onPress}
          />
        ) : null}
        {options.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            selected={selectedIds.includes(option.id)}
            accessibilityState={{ selected: selectedIds.includes(option.id) }}
            onPress={() => {
              onToggle(option.id);
            }}
          />
        ))}
        {options.length === 0 && !all ? (
          <Text tone="muted" variant="caption">
            {emptyText}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

interface SingleChoiceProps {
  title: string;
  options: readonly Option[];
  picked: string | undefined;
  onPick: (value: string | undefined) => void;
}

/** Days or status: one pick, tapped again to clear. */
function SingleChoice({ title, options, picked, onPick }: SingleChoiceProps) {
  return (
    <View style={styles.group}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.chips}>
        {options.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            selected={option.id === picked}
            accessibilityState={{ selected: option.id === picked }}
            onPress={() => {
              onPick(option.id === picked ? undefined : option.id);
            }}
          />
        ))}
      </View>
    </View>
  );
}

interface FilterSheetProps {
  visible: boolean;
  search: FilteredSearch;
  onClose: () => void;
}

/**
 * The Filters sheet (notes and collections rule 43): people, places and the user's collections
 * (any of the picked ones, "Léo or Lisboa"), tags, days and status. Picks apply as they are
 * tapped; the sheet is where they are added, changed or taken away.
 */
export function FilterSheet({ visible, search, onClose }: FilterSheetProps) {
  const { t } = useTranslation();
  const { filters } = search;
  const dayOptions = dayFilters.map((id) => ({ id, label: t(`search.day.${id}`) }));
  const statusOptions = statusFilters.map((id) => ({ id, label: t(`search.status.${id}`) }));
  const profileGroup = (model: 'person' | 'place', options: readonly Option[]) => (
    <FilterGroup
      title={t(`search.filters.${model}`)}
      all={{
        label: t('search.filters.all'),
        selected: filters.profileModels.includes(model),
        onPress: () => {
          search.toggleProfileModel(model);
        },
      }}
      options={options}
      selectedIds={filters.collectionIds}
      onToggle={search.toggleCollection}
      emptyText={t('search.filters.none')}
    />
  );
  return (
    <ActionSheet
      visible={visible}
      title={t('search.filters.title')}
      onClose={onClose}
      testID="filter-sheet"
    >
      {profileGroup('person', search.people)}
      {profileGroup('place', search.places)}
      <FilterGroup
        title={t('search.filters.collections')}
        options={search.collections}
        selectedIds={filters.collectionIds}
        onToggle={search.toggleCollection}
        emptyText={t('search.filters.none')}
      />
      <FilterGroup
        title={t('search.filters.tag')}
        options={search.tags}
        selectedIds={filters.tagIds}
        onToggle={search.toggleTag}
        emptyText={t('search.filters.none')}
      />
      <SingleChoice
        title={t('search.filters.day')}
        options={dayOptions}
        picked={filters.day}
        onPick={(value) => {
          search.setDay(value as DayFilter | undefined);
        }}
      />
      <SingleChoice
        title={t('search.filters.status')}
        options={statusOptions}
        picked={filters.status}
        onPick={(value) => {
          search.setStatus(value as StatusFilter | undefined);
        }}
      />
      <View style={styles.actions}>
        <Button testID="filters-done" label={t('search.filters.done')} onPress={onClose} />
        {search.filterCount > 0 ? (
          <Button
            testID="filters-clear"
            label={t('search.filters.clearAll')}
            variant="quiet"
            onPress={search.clearFilters}
          />
        ) : null}
      </View>
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
