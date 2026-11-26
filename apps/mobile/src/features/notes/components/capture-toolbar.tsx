import { IconButton } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

export type CapturePanel = 'when' | 'about' | 'priority';

interface CaptureToolbarProps {
  /** The microphone, the camera and the clip, composed by the route. */
  leading: ReactNode;
  open: CapturePanel | undefined;
  /** Which options already have a value: their icon stays navy with the panel closed. */
  isSet: Record<CapturePanel, boolean>;
  /** No people or collections yet: the person icon has nothing to offer. */
  hasAbout: boolean;
  onToggle: (panel: CapturePanel) => void;
}

/**
 * One row of icons under the capture text, like most composers: nothing else shows until an
 * icon is tapped (maintainer, 2026-11-26). An icon is navy when its panel is open or its
 * option is set, so a date read from the text shows on the clock at once.
 */
export function CaptureToolbar({ leading, open, isSet, hasAbout, onToggle }: CaptureToolbarProps) {
  const { t } = useTranslation();
  const tool = (panel: CapturePanel, name: 'time-outline' | 'person-outline' | 'flag-outline') => (
    <IconButton
      testID={`capture-${panel}`}
      name={name}
      label={t(`capture.tools.${panel}`)}
      active={open === panel || isSet[panel]}
      accessibilityState={{ expanded: open === panel, selected: isSet[panel] }}
      onPress={() => {
        onToggle(panel);
      }}
    />
  );
  return (
    <View style={styles.toolbar} testID="capture-toolbar">
      {leading}
      {tool('when', 'time-outline')}
      {hasAbout ? tool('about', 'person-outline') : null}
      {tool('priority', 'flag-outline')}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
});
