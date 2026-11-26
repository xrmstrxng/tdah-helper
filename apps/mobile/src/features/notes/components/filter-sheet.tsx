import { RATING_MAX } from '@recto/contracts';
import {
  dayFilters,
  searchDocuments,
  statusFilters,
  type DayFilter,
  type StatusFilter,
} from '@recto/core';
import { Button, Chip, Text, TextField } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ActionSheet } from '../../../shared/sheet/action-sheet';
import { pickFeatured, type RankedOption } from '../featured-options';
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
  /** "+N": the options kept out of view, and how to see them all. */
  more?: { count: number; onPress: () => void } | undefined;
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
  emptyText: string;
}

/** One section of the sheet: a label, then chips that toggle one by one. */
function FilterGroup({ title, all, options, more, selectedIds, onToggle, emptyText }: GroupProps) {
  const { t } = useTranslation();
  const isEmpty = options.length === 0 && (more?.count ?? 0) === 0;
  return (
    <View style={styles.group}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {title}
      </Text>
      {isEmpty ? (
        <Text tone="muted" variant="caption">
          {emptyText}
        </Text>
      ) : (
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
          {more && more.count > 0 ? (
            <Chip
              testID={`${title}-more`}
              label={t('search.filters.more', { count: more.count })}
              accessibilityLabel={t('search.filters.seeAll')}
              onPress={more.onPress}
            />
          ) : null}
        </View>
      )}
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

interface AllOptionsProps {
  options: readonly RankedOption[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
}

/** The whole list of a group, with a search by name (typo tolerant, like the notes search). */
function AllOptions({ options, selectedIds, onToggle }: AllOptionsProps) {
  const { t } = useTranslation();
  const [typed, setTyped] = useState('');
  const byId = new Map(options.map((option) => [option.id, option]));
  const shown =
    typed.trim() === ''
      ? options
      : searchDocuments(
          typed,
          options.map((option) => ({ id: option.id, text: option.label })),
        ).flatMap((result) => byId.get(result.id) ?? []);
  return (
    <>
      <TextField
        testID="filter-name-search"
        label={t('search.filters.searchName')}
        labelHidden
        placeholder={t('search.filters.searchName')}
        value={typed}
        onChangeText={setTyped}
        autoFocus
        autoCorrect={false}
      />
      <View style={styles.chips}>
        {shown.map((option) => (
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
        {shown.length === 0 ? (
          <Text tone="muted" variant="caption">
            {t('search.noResults')}
          </Text>
        ) : null}
      </View>
    </>
  );
}

interface FilterSheetProps {
  visible: boolean;
  search: FilteredSearch;
  onClose: () => void;
}

type ProfileKind = 'person' | 'place';

/**
 * The Filters sheet (notes and collections rule 43): people, places and the user's collections
 * (any of the picked ones, "Léo or Lisboa"), tags, days and status. People and places show
 * their three busiest pages and "+N" for the rest, which opens the whole list with a search by
 * name. Picks apply as they are tapped; the sheet is where they are added, changed or taken away.
 */
export function FilterSheet({ visible, search, onClose }: FilterSheetProps) {
  const { t } = useTranslation();
  const { filters } = search;
  const [listing, setListing] = useState<ProfileKind | undefined>(undefined);
  const close = () => {
    setListing(undefined);
    onClose();
  };
  const dayOptions = dayFilters.map((id) => ({ id, label: t(`search.day.${id}`) }));
  const statusOptions = statusFilters.map((id) => ({ id, label: t(`search.status.${id}`) }));
  const ratingOptions = Array.from({ length: RATING_MAX }, (_, index) => RATING_MAX - index).map(
    (stars) => ({ id: String(stars), label: t('search.rating.atLeast', { count: stars }) }),
  );
  const profileOptions = (kind: ProfileKind) => (kind === 'person' ? search.people : search.places);
  const profileGroup = (kind: ProfileKind) => {
    const options = profileOptions(kind);
    const featured = pickFeatured(options, filters.collectionIds);
    return (
      <FilterGroup
        title={t(`search.filters.${kind}`)}
        all={
          options.length === 0
            ? undefined
            : {
                label: t('search.filters.all'),
                selected: filters.profileModels.includes(kind),
                onPress: () => {
                  search.toggleProfileModel(kind);
                },
              }
        }
        options={featured.shown}
        more={{
          count: featured.hiddenCount,
          onPress: () => {
            setListing(kind);
          },
        }}
        selectedIds={filters.collectionIds}
        onToggle={search.toggleCollection}
        emptyText={t('search.filters.none')}
      />
    );
  };
  return (
    <ActionSheet
      visible={visible}
      title={listing ? t(`search.filters.${listing}`) : t('search.filters.title')}
      action={
        listing ? (
          <Button
            testID="filters-back"
            label={t('search.filters.back')}
            variant="quiet"
            onPress={() => {
              setListing(undefined);
            }}
          />
        ) : (
          <Button
            testID="filters-done"
            label={t('search.filters.done')}
            variant="quiet"
            onPress={close}
          />
        )
      }
      onClose={close}
      testID="filter-sheet"
    >
      {listing ? (
        <AllOptions
          options={profileOptions(listing)}
          selectedIds={filters.collectionIds}
          onToggle={search.toggleCollection}
        />
      ) : (
        <>
          {profileGroup('person')}
          {profileGroup('place')}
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
          <SingleChoice
            title={t('search.filters.rating')}
            options={ratingOptions}
            picked={filters.minRating === undefined ? undefined : String(filters.minRating)}
            onPick={(value) => {
              search.setMinRating(value === undefined ? undefined : Number(value));
            }}
          />
          {search.filterCount > 0 ? (
            <Button
              testID="filters-clear"
              label={t('search.filters.clearAll')}
              variant="quiet"
              style={styles.clear}
              onPress={search.clearFilters}
            />
          ) : null}
        </>
      )}
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  clear: { alignSelf: 'flex-start' },
});
