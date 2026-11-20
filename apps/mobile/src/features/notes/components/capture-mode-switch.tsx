import { Text, radius, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

/** Voice and photo arrive with attachments (Phase 7). */
export type CaptureMode = 'text' | 'link';
const modes: readonly CaptureMode[] = ['text', 'link'];

interface CaptureModeSwitchProps {
  mode: CaptureMode;
  onChange: (mode: CaptureMode) => void;
}

export function CaptureModeSwitch({ mode, onChange }: CaptureModeSwitchProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.track, { backgroundColor: colors.surface }]}>
      {modes.map((option) => {
        const isActive = option === mode;
        return (
          <Pressable
            key={option}
            testID={`capture-mode-${option}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => {
              onChange(option);
            }}
            style={[styles.segment, isActive && { backgroundColor: colors.bg }]}
          >
            <Text
              variant="caption"
              font="bodyStrong"
              style={{ color: isActive ? colors.text : colors.muted }}
            >
              {t(`capture.mode.${option}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 4, borderRadius: radius.control, gap: 4 },
  segment: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control - 4,
  },
});
