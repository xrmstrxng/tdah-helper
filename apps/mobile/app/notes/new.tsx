import { removeDateMention } from '@recto/core';
import { useLocalSearchParams } from 'expo-router';
import { CaptureImages } from '../../src/features/attachments/components/capture-images';
import { useCaptureImages } from '../../src/features/attachments/hooks/use-capture-images';
import { CaptureScreen } from '../../src/features/notes/components/capture-screen';
import { VoiceCaptureButton } from '../../src/features/voice/components/voice-capture-button';
import { EchoPicker } from '../../src/features/scheduling/components/echo-picker';
import { useCaptureDate } from '../../src/features/scheduling/hooks/use-capture-date';

/** Capture with "Bring it back"; a date typed in the text pre-fills "At a time". */
export default function NewNoteRoute() {
  const { collectionId } = useLocalSearchParams<{ collectionId?: string }>();
  const echo = useCaptureDate();
  const images = useCaptureImages();
  return (
    <CaptureScreen
      collectionId={collectionId}
      onTextChange={echo.readText}
      onSaved={async (noteId) => {
        await echo.save(noteId);
        await images.attachTo(noteId);
      }}
      // Scheduling rule 28: the date's words leave the text; the date is kept apart.
      cleanContent={(content) =>
        echo.mentionText ? removeDateMention(content, echo.mentionText) : content
      }
      voice={(addText) => <VoiceCaptureButton onText={addText} />}
      images={<CaptureImages images={images} />}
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
