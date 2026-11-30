import { Button } from '@/design-system';
import type { DurationType } from '@one-step-at-a-time/web-components';
import { useState } from 'react';
import { ChordNoteRows, DurationSelect } from './entryControls';
import { durationFits, fittingDurations } from './measureCapacityHelpers';
import { drumPosition } from './percussionHelpers';
import type { ChordNote, DraftMusicEntry } from './types';

interface AddChordInputProps {
  onAdd: (entry: DraftMusicEntry) => void;
  remainingBeats: number;
  isDrum?: boolean;
}

export function AddChordInput({
  onAdd,
  remainingBeats,
  isDrum = false,
}: AddChordInputProps) {
  const [notes, setNotes] = useState<ChordNote[]>(() =>
    isDrum
      ? [drumPosition('kick'), drumPosition('hi-hat')]
      : [{ value: 'C' }, { value: 'E' }]
  );
  const [duration, setDuration] = useState<DurationType>('quarter');

  const canAdd = durationFits(duration, remainingBeats);
  const durationOptions = fittingDurations(remainingBeats, duration);

  return (
    <div
      className="flex flex-col gap-2 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      <ChordNoteRows notes={notes} onChange={setNotes} isDrum={isDrum} />
      <DurationSelect
        value={duration}
        options={durationOptions}
        onChange={setDuration}
      />
      <Button
        type="button"
        disabled={!canAdd}
        onClick={() => onAdd({ type: 'chord', notes, duration })}
      >
        Add
      </Button>
    </div>
  );
}
