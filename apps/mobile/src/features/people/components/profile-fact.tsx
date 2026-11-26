import { jsonObjectTextSchema } from '@recto/contracts';
import { formatLocalDate, orderForDay, toLocalDateTime } from '@recto/core';
import { Text, radius, useTheme } from '@recto/ui';
import { useQuery } from '@powersync/react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { isFieldLabelKey } from '../field-labels';
import { formatFieldValue } from '../field-values';
import {
  FACT_PROFILES_SQL,
  FACT_SUGGESTIONS_SQL,
  type FactProfileRow,
  type FactSuggestionRow,
} from '../queries';

interface Fact {
  id: string;
  profileId: string;
  profileName: string;
  label: string;
  value: string;
}

/**
 * Home's "Did you know" (rule 48): one filled field of a person or place a day ("Léo: likes
 * filter coffee"), never a date that makes an event (those are "Dates coming up"). The pick
 * changes daily and stays all day.
 */
export function ProfileFact() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const timeZone = useUserTimeZone();
  const profiles = useQuery<FactProfileRow>(FACT_PROFILES_SQL);
  const suggestions = useQuery<FactSuggestionRow>(FACT_SUGGESTIONS_SQL);
  const labelOf = (model: string, key: string) => {
    const suggestion = suggestions.data.find((row) => row.model === model && row.key === key);
    if (suggestion?.creates_event === 1) return undefined;
    const labelKey = suggestion?.label_key ?? null;
    if (isFieldLabelKey(labelKey)) return t(labelKey);
    return suggestion?.label ?? key;
  };
  const facts = profiles.data.flatMap((profile): Fact[] =>
    Object.entries(jsonObjectTextSchema.catch({}).parse(profile.fields)).flatMap(([key, raw]) => {
      const label = labelOf(profile.model, key);
      const value = formatFieldValue(raw, i18n.language);
      if (!label || value === '' || !profile.name) return [];
      return [
        {
          id: `${profile.id}:${key}`,
          profileId: profile.id,
          profileName: profile.name,
          label,
          value,
        },
      ];
    }),
  );
  const today = formatLocalDate(toLocalDateTime(new Date(), timeZone));
  const fact = orderForDay(facts, today)[0];
  if (!fact) return null;
  return (
    <Pressable
      testID="profile-fact"
      accessibilityRole="link"
      onPress={() => {
        router.push({ pathname: '/people/[id]', params: { id: fact.profileId } });
      }}
      style={({ pressed }) => [
        styles.card,
        { borderColor: colors.border },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.labelRow}>
        <Text variant="label" tone="muted">
          {t('home.fact')}
        </Text>
        <Text variant="caption" tone="accent">
          {fact.profileName}
        </Text>
      </View>
      <Text variant="title" numberOfLines={3}>
        {fact.value}
      </Text>
      <Text variant="caption" tone="muted">
        {fact.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 1, padding: 18, gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pressed: { opacity: 0.85 },
});
