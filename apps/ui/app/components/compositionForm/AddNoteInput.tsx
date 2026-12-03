import { Button } from '@/design-system';
import type {
  DurationType,
  Note,
  Octave,
} from '@one-step-at-a-time/web-components';
import { useState } from 'react';
import {
  DurationSelect,
  InstrumentSelect,
  OctaveSelect,
  PitchSelect,
} from './entryControls';
import { durationFits, fittingDurations } from './measureCapacityHelpers';
import { drumPosition } from './percussionHelpers';
import { RHYTHM_LINE_PITCH } from './rhythmLineHelpers';
import type { DraftMusicEntry } from './types';

interface AddNoteInputProps {
  onAdd: (entry: DraftMusicEntry) => void;
  remainingBeats: number;
  isDrum?: boolean;
  // A rhythm line's note: a duration only.
  pitchless?: boolean;
}

export function AddNoteInput({
  onAdd,
  remainingBeats,
  isDrum = false,
  pitchless = false,
}: AddNoteInputProps) {
  const [drum, setDrum] = useState(() => drumPosition('snare'));
  const [value, setValue] = useState<Note>('C');
  const [octave, setOctave] = useState<Octave | null>(null);
  const [duration, setDuration] = useState<DurationType>('quarter');

  const canAdd = durationFits(duration, remainingBeats);
  const durationOptions = fittingDurations(remainingBeats, duration);

  return (
    <div
      className="flex flex-col gap-2 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      {!pitchless && (
        <div className="flex items-center gap-1.5">
          {isDrum ? (
            <InstrumentSelect
              className="flex-1"
              value={drum.instrument}
              onChange={setDrum}
            />
          ) : (
            <>
              <PitchSelect
                className="flex-1"
                value={value}
                onChange={setValue}
              />
              <OctaveSelect value={octave} onChange={setOctave} />
            </>
          )}
        </div>
      )}
      <DurationSelect
        value={duration}
        options={durationOptions}
        onChange={setDuration}
      />
      <Button
        type="button"
        disabled={!canAdd}
        onClick={() =>
          onAdd({
            type: 'note',
            ...(pitchless
              ? RHYTHM_LINE_PITCH
              : isDrum
              ? drum
              : { value, octave }),
            duration,
          })
        }
      >
        Add
      </Button>
    </div>
  );
}
