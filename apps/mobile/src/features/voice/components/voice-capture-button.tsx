import { Button, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useVoiceCapture } from '../hooks/use-voice-capture';

/** "Record": speak instead of typing; the text joins the note (voice capture rule 1). */
export function VoiceCaptureButton({ onText }: { onText: (text: string) => void }) {
  const { t } = useTranslation();
  const voice = useVoiceCapture(onText);
  const label =
    voice.state === 'recording'
      ? t('voice.stop')
      : voice.state === 'transcribing'
        ? t('voice.transcribing')
        : t('voice.record');
  return (
    <View style={styles.voice}>
      <Button
        testID="capture-voice"
        label={label}
        variant={voice.state === 'recording' ? 'accent' : 'secondary'}
        disabled={voice.state === 'transcribing'}
        accessibilityState={{ busy: voice.state !== 'idle' }}
        style={styles.button}
        onPress={voice.toggle}
      />
      {voice.message ? (
        <Text tone="muted" variant="caption" accessibilityRole="alert">
          {t(voice.message)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  voice: { gap: 8 },
  button: { alignSelf: 'flex-start' },
});
