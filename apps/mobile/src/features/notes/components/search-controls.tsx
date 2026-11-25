import type { NoteOrder } from '@recto/core';
import { Chip } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { SearchFilterState } from '../hooks/use-filtered-search';
import { SearchFilters } from './search-filters';
import { SortChips } from './sort-chips';

interface Option {
  id: string;
  label: string;
}

interface SearchControlsProps {
  filters: SearchFilterState;
  onChange: (patch: SearchFilterState) => void;
  order: NoteOrder;
  onChangeOrder: (order: NoteOrder) => void;
  people: readonly Option[];
  places: readonly Option[];
  tags: readonly Option[];
}

const scopes = ['person', 'place'] as const;

/**
 * Under the search box (notes and collections rules 43 and 44): "People" and "Places" narrow
 * to everything written on those pages; "Advanced filters" unfolds the specific picks; "Order"
 * unfolds Recent, Upcoming and Priority. Folded by default: the maintainer wanted the row short.
 */
export function SearchControls(props: SearchControlsProps) {
  const { filters, onChange, order, onChangeOrder } = props;
  const { t } = useTranslation();
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const hasAdvanced =
    filters.personId !== undefined ||
    filters.placeId !== undefined ||
    filters.tagId !== undefined ||
    filters.day !== undefined ||
    filters.status !== undefined;
  return (
    <View style={styles.section}>
      <View style={styles.row}>
        {scopes.map((scope) => (
          <Chip
            key={scope}
            testID={`scope-${scope}`}
            label={t(`search.about.${scope}`)}
            selected={filters.about === scope}
            accessibilityState={{ selected: filters.about === scope }}
            onPress={() => {
              onChange({ about: filters.about === scope ? undefined : scope });
            }}
          />
        ))}
        <Chip
          testID="search-advanced"
          label={t('search.advanced')}
          selected={isAdvancedOpen || hasAdvanced}
          accessibilityState={{ expanded: isAdvancedOpen }}
          onPress={() => {
            setIsAdvancedOpen(!isAdvancedOpen);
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
      {isAdvancedOpen ? (
        <SearchFilters
          filters={filters}
          people={props.people}
          places={props.places}
          tags={props.tags}
          onChange={onChange}
        />
      ) : null}
      {isOrderOpen ? <SortChips order={order} onChange={onChangeOrder} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
