import { useLocalSearchParams } from 'expo-router';
import { CaptureScreen } from '../../src/features/notes/components/capture-screen';
import { DateChips } from '../../src/features/scheduling/components/date-chips';
import { useCaptureDate } from '../../src/features/scheduling/hooks/use-capture-date';

/** Capture with optional date chips; a date typed in the text pre-fills them. */
export default function NewNoteRoute() {
  const { collectionId } = useLocalSearchParams<{ collectionId?: string }>();
  const date = useCaptureDate();
  return (
    <CaptureScreen
      collectionId={collectionId}
      onTextChange={date.readText}
      onSaved={date.save}
      extra={
        <DateChips
          when={date.when}
          isPrefilled={date.isPrefilled}
          onPick={date.pick}
          onClear={date.clear}
        />
      }
    />
  );
}
