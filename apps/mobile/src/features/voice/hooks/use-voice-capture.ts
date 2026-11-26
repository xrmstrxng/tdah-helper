import { RECORDING_MAX_SECONDS } from '@recto/contracts';
import { useStatus } from '@powersync/react';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getErrorTranslationKey } from '../../../shared/api/api-error';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { removeRecording } from '../remove-recording';
import { transcribeRecording } from '../transcribe-recording';

export type VoiceState = 'idle' | 'recording' | 'transcribing';

type VoiceMessage =
  | 'voice.offline'
  | 'voice.permissionDenied'
  | 'voice.nothingHeard'
  | ReturnType<typeof getErrorTranslationKey>;

/**
 * Record, then transcribe on the server (voice capture rules 1 to 5). `onText` gets what
 * was said; the recording is deleted either way.
 */
export function useVoiceCapture(onText: (text: string) => void) {
  const { i18n } = useTranslation();
  const { connected } = useStatus();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [state, setState] = useState<VoiceState>('idle');
  const [message, setMessage] = useState<VoiceMessage | undefined>();
  const autoStop = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      clearTimeout(autoStop.current);
    },
    [],
  );

  async function stop() {
    clearTimeout(autoStop.current);
    setState('transcribing');
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    const uri = recorder.uri;
    try {
      if (!uri) throw new Error('No recording');
      const text = await transcribeRecording(
        authSession,
        uri,
        i18n.language.startsWith('pt') ? 'pt' : 'en',
      );
      if (text === '') setMessage('voice.nothingHeard');
      else onText(text);
    } catch (error) {
      // The message the user sees is generic; the cause goes to the dev log (no audio, no text).
      console.warn(
        `[voice] transcription failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      setMessage(getErrorTranslationKey(error));
    } finally {
      if (uri) removeRecording(uri);
      setState('idle');
    }
  }

  async function start() {
    setMessage(undefined);
    // Rule 4: offline there is no one to transcribe; say so before recording anything.
    if (!connected) {
      setMessage('voice.offline');
      return;
    }
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setMessage('voice.permissionDenied');
      return;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setState('recording');
    // Rule 3: two minutes at most.
    autoStop.current = setTimeout(() => void stop(), RECORDING_MAX_SECONDS * 1000);
  }

  return {
    state,
    message,
    toggle: () => {
      if (state === 'idle') void start();
      else if (state === 'recording') void stop();
    },
  };
}
