import { removeDateMention } from '@recto/core';
import { useLocalSearchParams } from 'expo-router';
import { CaptureScreen } from '../../src/features/notes/components/capture-screen';
import { EchoPicker } from '../../src/features/scheduling/components/echo-picker';
import { useCaptureDate } from '../../src/features/scheduling/hooks/use-capture-date';

/** Capture with "Bring it back"; a date typed in the text pre-fills "At a time". */
export default function NewNoteRoute() {
  const { collectionId } = useLocalSearchParams<{ collectionId?: string }>();
  const echo = useCaptureDate();
  return (
    <CaptureScreen
      collectionId={collectionId}
      onTextChange={echo.readText}
      onSaved={echo.save}
      // Scheduling rule 28: the date's words leave the text; the date is kept apart.
      cleanContent={(content) =>
        echo.mentionText ? removeDateMention(content, echo.mentionText) : content
      }
      extra={
        <EchoPicker
          mode={echo.mode}
          when={echo.when}
          isPrefilled={echo.isPrefilled}
          onPick={echo.pick}
          onPickLater={echo.pickLater}
          onClear={echo.clear}
        />
      }
    />
  );
}
