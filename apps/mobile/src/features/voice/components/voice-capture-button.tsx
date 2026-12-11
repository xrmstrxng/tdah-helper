import { IconButton, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { useVoiceCapture } from '../hooks/use-voice-capture';

/**
 * The microphone on the capture toolbar (voice capture rule 1): a tap records (the icon turns
 * wine, a stop square), another tap stops; a spinner while the server transcribes. A message,
 * when there is one, wraps to its own line under the toolbar.
 */
export function VoiceCaptureButton({ onText }: { onText: (text: string) => void }) {
  const { t } = useTranslation();
  const voice = useVoiceCapture(onText);
  const isRecording = voice.state === 'recording';
  return (
    <>
      <IconButton
        testID="capture-voice"
        name={isRecording ? 'stop' : 'mic-outline'}
        label={isRecording ? t('voice.stop') : t('voice.record')}
        alert={isRecording}
        busy={voice.state === 'transcribing'}
        onPress={voice.toggle}
      />
      {voice.message ? (
        <Text tone="muted" variant="caption" accessibilityRole="alert" style={styles.message}>
          {t(voice.message)}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  message: { width: '100%' },
});
