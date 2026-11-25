import { moodValues } from '@recto/contracts';
import { Button, Text, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTodayMood } from '../hooks/use-today-mood';
import { MoodFace } from './mood-face';

/**
 * Five faces, centered; one tap saves today's mood, tapping it again clears it (mood rule 2).
 * Centered on Home since the Phase 7 review: the faces are the first thing on the screen.
 */
export function MoodPicker() {
  const { t } = useTranslation();
  const { colors, moodScale, appearance } = useTheme();
  const today = useTodayMood();
  const router = useRouter();
  // On a light fill (dark mode) the features are drawn dark; on a dark fill, white.
  const features = appearance === 'dark' ? colors.bg : colors.onNow;
  return (
    <View style={styles.section}>
      <Text variant="caption" tone="muted" accessibilityRole="header" style={styles.centered}>
        {today.mood ? t('mood.feeling', { mood: t(`mood.value.${today.mood}`) }) : t('mood.ask')}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {moodValues.map((value, index) => {
          const isPicked = today.mood === value;
          // moodValues go best to worst, like the scale: green to wine.
          const color = moodScale[index] ?? colors.muted;
          return (
            <Pressable
              key={value}
              testID={`mood-${value}`}
              accessibilityRole="radio"
              accessibilityLabel={t(`mood.value.${value}`)}
              accessibilityState={{ checked: isPicked }}
              onPress={() => void today.tap(value)}
              style={[styles.face, isPicked && { backgroundColor: `${color}29` }]}
            >
              <MoodFace
                value={value}
                size={28}
                ink={color}
                picked={isPicked ? { fill: color, features } : undefined}
              />
            </Pressable>
          );
        })}
      </View>
      <Button
        testID="mood-calendar"
        label={t('calendar.open')}
        variant="quiet"
        size="small"
        style={styles.calendarLink}
        onPress={() => {
          router.push('/calendar');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  calendarLink: { alignSelf: 'center' },
  centered: { textAlign: 'center' },
  section: { gap: 6, alignItems: 'center' },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  face: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
