import { Text, radius, useTheme } from '@recto/ui';
import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ActionSheetProps {
  visible: boolean;
  title?: string | undefined;
  onClose: () => void;
  children: ReactNode;
  testID?: string | undefined;
}

/**
 * A card at the bottom of the screen over a blurred scrim (asked by the maintainer on
 * 2026-11-25: the screen stays visible behind, out of focus). Tapping outside closes it.
 */
export function ActionSheet({ visible, title, onClose, children, testID }: ActionSheetProps) {
  const { t } = useTranslation();
  const { colors, appearance, highContrast, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root} testID={testID}>
        {highContrast ? null : (
          <BlurView tint={appearance} intensity={30} style={StyleSheet.absoluteFill} />
        )}
        <Pressable
          testID="sheet-backdrop"
          accessibilityRole="button"
          accessibilityLabel={t('sheet.close')}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
        />
        <View
          style={[styles.card, { backgroundColor: colors.bg, paddingBottom: 24 + insets.bottom }]}
        >
          {title ? (
            <Text variant="title" accessibilityRole="header" numberOfLines={2}>
              {title}
            </Text>
          ) : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  card: {
    width: '100%',
    maxWidth: 700,
    alignSelf: 'center',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
});
