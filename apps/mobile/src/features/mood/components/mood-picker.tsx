import { moodValues } from '@recto/contracts';
import { Text, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTodayMood } from '../hooks/use-today-mood';
import { MoodFace } from './mood-face';

/** Five faces; one tap saves today's mood, tapping it again clears it (mood rule 2). */
export function MoodPicker() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const today = useTodayMood();
  return (
    <View style={styles.section}>
      <Text variant="caption" tone="muted" accessibilityRole="header">
        {today.mood ? t('mood.feeling', { mood: t(`mood.value.${today.mood}`) }) : t('mood.ask')}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {moodValues.map((value) => {
          const isPicked = today.mood === value;
          return (
            <Pressable
              key={value}
              testID={`mood-${value}`}
              accessibilityRole="radio"
              accessibilityLabel={t(`mood.value.${value}`)}
              accessibilityState={{ checked: isPicked }}
              onPress={() => void today.tap(value)}
              style={[styles.face, isPicked && { backgroundColor: colors.attBg }]}
            >
              <MoodFace
                value={value}
                size={28}
                ink={colors.muted}
                picked={isPicked ? { fill: colors.now, features: colors.onNow } : undefined}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 6 },
  row: { flexDirection: 'row', gap: 4 },
  face: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
