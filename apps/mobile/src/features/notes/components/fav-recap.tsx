import Ionicons from '@expo/vector-icons/Ionicons';
import { formatLocalDate, orderForDay, toLocalDateTime } from '@recto/core';
import { Text, radius, useTheme } from '@recto/ui';
import { useQuery } from '@powersync/react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { useIsNoteHidden } from '../../../shared/lock/locked-content';
import { getNotePreview } from '../note-preview';
import { FAVORITE_NOTES_SQL, type NoteListRow } from '../queries';

/**
 * Home's "Fav recap" (rule 48): one favorite note a day, on a navy tint so it does not read
 * as one more row. The pick changes every day and stays the same all day (`orderForDay`).
 */
export function FavRecap() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const timeZone = useUserTimeZone();
  const favorites = useQuery<NoteListRow>(FAVORITE_NOTES_SQL);
  const today = formatLocalDate(toLocalDateTime(new Date(), timeZone));
  const note = orderForDay(favorites.data, today)[0];
  const isHidden = useIsNoteHidden(note?.id ?? '');
  if (!note) return null;
  const preview = getNotePreview(note);
  const heading = isHidden ? t('lock.lockedNote') : preview.heading;
  const body = isHidden ? null : preview.body;
  return (
    <Pressable
      testID="fav-recap"
      accessibilityRole="link"
      onPress={() => {
        router.push({ pathname: '/notes/[id]', params: { id: note.id } });
      }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.attBg },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.labelRow}>
        <Text variant="label" tone="accent">
          {t('home.favRecap')}
        </Text>
        <Ionicons name="heart" size={14} color={colors.late} />
        {favorites.data.length > 1 ? (
          <Text variant="caption" tone="muted">
            {t('home.favCount', { count: favorites.data.length })}
          </Text>
        ) : null}
      </View>
      <Text variant="title" numberOfLines={2}>
        {heading}
      </Text>
      {body ? (
        <Text tone="muted" numberOfLines={2}>
          {body}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, padding: 18, gap: 8 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pressed: { opacity: 0.85 },
});
