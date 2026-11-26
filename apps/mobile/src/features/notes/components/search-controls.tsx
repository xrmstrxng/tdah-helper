import { Chip, useTheme } from '@recto/ui';
import type { TFunction } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInRight, FadeOut, LinearTransition } from 'react-native-reanimated';
import type { FilteredSearch } from '../hooks/use-filtered-search';
import { FilterSheet } from './filter-sheet';
import { SortChips } from './sort-chips';

interface Pick {
  key: string;
  label: string;
  remove: () => void;
}

const named = (ids: readonly string[], options: readonly { id: string; label: string }[]) =>
  ids.flatMap((id) => options.find((option) => option.id === id) ?? []);

/** The picks on, in the order they are read: all-of-a-kind, places, tags, day, status. */
function listPicks(search: FilteredSearch, t: TFunction): Pick[] {
  const { filters } = search;
  return [
    ...filters.profileModels.map((model) => ({
      key: `model:${model}`,
      label: t(model === 'person' ? 'search.filters.allPeople' : 'search.filters.allPlaces'),
      remove: () => {
        search.toggleProfileModel(model);
      },
    })),
    ...named(filters.collectionIds, [
      ...search.people,
      ...search.places,
      ...search.collections,
    ]).map((option) => ({
      key: `collection:${option.id}`,
      label: option.label,
      remove: () => {
        search.toggleCollection(option.id);
      },
    })),
    ...named(filters.tagIds, search.tags).map((option) => ({
      key: `tag:${option.id}`,
      label: option.label,
      remove: () => {
        search.toggleTag(option.id);
      },
    })),
    ...(filters.day
      ? [
          {
            key: 'day',
            label: t(`search.day.${filters.day}`),
            remove: () => {
              search.setDay(undefined);
            },
          },
        ]
      : []),
    ...(filters.status
      ? [
          {
            key: 'status',
            label: t(`search.status.${filters.status}`),
            remove: () => {
              search.setStatus(undefined);
            },
          },
        ]
      : []),
    ...(filters.minRating
      ? [
          {
            key: 'rating',
            label: t('search.rating.atLeast', { count: filters.minRating }),
            remove: () => {
              search.setMinRating(undefined);
            },
          },
        ]
      : []),
  ];
}

/**
 * Under the search box (notes and collections rules 43 and 44): two buttons. "Filters" opens
 * the sheet where picks are added, changed or taken away, and shows how many are on; "Order"
 * unfolds Recent, Upcoming and Priority. Under them, the picks on, each one removable.
 */
export function SearchControls({ search }: { search: FilteredSearch }) {
  const { t } = useTranslation();
  const { reduceMotion } = useTheme();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const { filterCount, order } = search;
  const picks = listPicks(search, t);
  const pickMotion = reduceMotion
    ? {}
    : {
        entering: FadeInRight.duration(180),
        exiting: FadeOut.duration(120),
        layout: LinearTransition.duration(180),
      };
  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <Chip
          testID="search-filters"
          label={
            filterCount > 0
              ? `${t('search.filters.title')} · ${String(filterCount)}`
              : t('search.filters.title')
          }
          selected={filterCount > 0}
          onPress={() => {
            setIsSheetOpen(true);
          }}
        />
        <Chip
          testID="search-order"
          label={order === 'recent' ? t('search.orderBy') : t(`search.order.${order}`)}
          selected={isOrderOpen || order !== 'recent'}
          accessibilityState={{ expanded: isOrderOpen }}
          onPress={() => {
            setIsOrderOpen(!isOrderOpen);
          }}
        />
      </View>
      {isOrderOpen ? <SortChips order={order} onChange={search.setOrder} /> : null}
      {picks.length > 0 ? (
        <View style={styles.row} testID="active-filters">
          {picks.map((pick) => (
            <Animated.View key={pick.key} {...pickMotion}>
              <Chip
                label={`${pick.label} ×`}
                selected
                accessibilityLabel={t('search.filters.remove', { name: pick.label })}
                onPress={pick.remove}
              />
            </Animated.View>
          ))}
        </View>
      ) : null}
      <FilterSheet
        visible={isSheetOpen}
        search={search}
        onClose={() => {
          setIsSheetOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
