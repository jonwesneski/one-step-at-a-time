import { Button, Checkbox } from '@/design-system';
import type { TimeSignature } from '@one-step-at-a-time/web-components';
import { useFormContext } from 'react-hook-form';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import type { CompositionFormValues } from './types';
import { rhythmLineIdOf } from './types';
import { addRhythmLineToStaff, setVoiceSize } from './voiceHelpers';

interface VoiceInputProps {
  staffId: string;
  timeSignature: TimeSignature;
}

// Mirrors voiceHelpers.ts's own MAX_VOICES cap (and the library's) — surfaced
// visibly here (a disabled button) rather than left to a silently-ignored
// click.
const MAX_VOICES = 3;

export function VoiceInput({ staffId, timeSignature }: VoiceInputProps) {
  const { watch } = useFormContext<CompositionFormValues>();
  const staff = watch(`stavesById.${staffId}`);
  const { addVoice, removeVoice, editStructure } = useCompositionFormSession();

  const rhythmLineId = rhythmLineIdOf(staff);
  const takesRhythmLine =
    staff.type !== 'vocal' &&
    staff.type !== 'percussion' &&
    staff.type !== 'guitar-tab';

  function handleRemove(voiceId: string, name: string) {
    const entryCount = staff.voicesById[voiceId].entryIds.length;
    if (entryCount > 0) {
      const noun = entryCount === 1 ? 'entry' : 'entries';
      const confirmed = window.confirm(
        `${name} has ${entryCount} ${noun}. Remove it and its ${noun}?`
      );
      if (!confirmed) {
        return;
      }
    }
    removeVoice(staffId, voiceId);
  }

  return (
    <div className="flex flex-col gap-2 p-3">
      <div className="flex flex-col gap-1.5">
        {staff.voiceOrder.map((voiceId, index) => (
          <div
            key={voiceId}
            className="flex items-center justify-between gap-2"
          >
            <span className="text-sm text-fg">Voice {index + 1}</span>
            <Checkbox
              label="Cue size"
              checked={staff.voicesById[voiceId].size === 'cue'}
              onChange={(e) =>
                editStructure((s) =>
                  setVoiceSize(
                    s,
                    staffId,
                    voiceId,
                    e.target.checked ? 'cue' : null
                  )
                )
              }
            />
            <Button
              type="button"
              variant="secondary"
              disabled={staff.voiceOrder.length <= 1}
              onClick={() => handleRemove(voiceId, `Voice ${index + 1}`)}
            >
              Remove
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="secondary"
        disabled={staff.voiceOrder.length >= MAX_VOICES}
        onClick={() => addVoice(staffId)}
      >
        Add Voice
      </Button>
      {takesRhythmLine &&
        (rhythmLineId ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-fg">Rhythm line above the stave</span>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleRemove(rhythmLineId, 'The rhythm line')}
            >
              Remove rhythm line
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              editStructure((s) =>
                addRhythmLineToStaff(s, staffId, timeSignature)
              )
            }
          >
            Add rhythm line above the stave
          </Button>
        ))}
    </div>
  );
}
