import { Button, Checkbox, Select } from '@/design-system';
import type {
  AccidentalReminder,
  DurationType,
  Note,
  Octave,
  PercussionInstrument,
} from '@one-step-at-a-time/web-components';
import {
  ACCIDENTAL_REMINDERS,
  ARTICULATIONS,
  DURATIONS,
  DYNAMICS,
  NOTES,
  OCTAVES,
  PERCUSSION_INSTRUMENTS,
  STRESSES,
} from '@one-step-at-a-time/web-components';
import { drumPosition, type DrumPosition } from './percussionHelpers';
import type { ChordNote, EntryMarkings } from './types';
import { STEM_DIRECTION_OPTIONS } from './types';

// Shared pitch / octave / duration / chord-note controls used by the Add* panels
// (AddNoteInput / AddChordInput / AddRestInput) and by EntryEditInput.

export function PitchSelect({
  value,
  onChange,
  className,
}: {
  value: Note;
  onChange: (value: Note) => void;
  className?: string;
}) {
  return (
    <Select
      className={className}
      value={value}
      onChange={(e) => onChange(e.target.value as Note)}
    >
      {NOTES.map((n) => (
        <option key={n} value={n}>
          {n}
        </option>
      ))}
    </Select>
  );
}

const CLEF_DEFAULT = 'clef';

export function OctaveSelect({
  value,
  onChange,
  className,
}: {
  value: Octave | null | undefined;
  onChange: (value: Octave | null) => void;
  className?: string;
}) {
  return (
    <Select
      className={className}
      value={value ?? CLEF_DEFAULT}
      onChange={(e) =>
        onChange(
          e.target.value === CLEF_DEFAULT
            ? null
            : (Number(e.target.value) as Octave)
        )
      }
    >
      <option value={CLEF_DEFAULT}>clef default</option>
      {OCTAVES.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </Select>
  );
}

export function DurationSelect({
  value,
  onChange,
  options = DURATIONS,
}: {
  value: DurationType;
  onChange: (value: DurationType) => void;
  options?: readonly DurationType[];
}) {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value as DurationType)}
    >
      {options.map((d) => (
        <option key={d} value={d}>
          {d}
        </option>
      ))}
    </Select>
  );
}

const NONE = 'none';

export function InstrumentSelect({
  value,
  onChange,
  taken = [],
  className,
}: {
  value: PercussionInstrument;
  onChange: (position: DrumPosition) => void;
  // A drum chord's other instruments.
  taken?: readonly (PercussionInstrument | null | undefined)[];
  className?: string;
}) {
  return (
    <Select
      aria-label="Instrument"
      className={className}
      value={value}
      onChange={(e) =>
        onChange(drumPosition(e.target.value as PercussionInstrument))
      }
    >
      {PERCUSSION_INSTRUMENTS.map((instrument) => (
        <option
          key={instrument}
          value={instrument}
          disabled={taken.includes(instrument)}
        >
          {instrument}
        </option>
      ))}
    </Select>
  );
}

export function OptionalSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  noneLabel = 'none',
}: {
  label: string;
  options: readonly T[];
  value: T | null | undefined;
  onChange: (value: T | null) => void;
  noneLabel?: string;
}) {
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-fg-muted">{label}</span>
      <Select
        value={value ?? NONE}
        onChange={(e) =>
          onChange(e.target.value === NONE ? null : (e.target.value as T))
        }
      >
        <option value={NONE}>{noneLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </Select>
    </label>
  );
}

// dynamic / articulation / stress / stem — the marks shared by notes and
// chords. Edits are merged onto the entry by the caller. `canShareDynamic`
// offers the both-hands toggle; `showStemDirection` is false where the
// ancestor measure owns the stem (a cross-staff beam member).
export function MarkingsFields({
  markings,
  onChange,
  canShareDynamic = false,
  showStemDirection = true,
  canTakeLoco = false,
  isChord = false,
  isDrum = false,
  isRhythmLine = false,
}: {
  markings: EntryMarkings;
  onChange: (patch: EntryMarkings) => void;
  canShareDynamic?: boolean;
  showStemDirection?: boolean;
  canTakeLoco?: boolean;
  isChord?: boolean;
  isDrum?: boolean;
  // A rhythm line's note takes only its articulation and stress here.
  isRhythmLine?: boolean;
}) {
  if (isRhythmLine) {
    return (
      <>
        <OptionalSelect
          label="Articulation"
          options={ARTICULATIONS}
          value={markings.articulation}
          onChange={(articulation) => onChange({ articulation })}
        />
        <OptionalSelect
          label="Stress"
          options={STRESSES}
          value={markings.stress}
          onChange={(stress) => onChange({ stress })}
        />
      </>
    );
  }
  return (
    <>
      <OptionalSelect
        label="Dynamic"
        options={DYNAMICS}
        value={markings.dynamic}
        onChange={(dynamic) => onChange({ dynamic })}
      />
      {(canShareDynamic || markings.dynamicShared) && (
        <Checkbox
          label="Shared between hands"
          checked={markings.dynamicShared ?? false}
          onChange={(e) => onChange({ dynamicShared: e.target.checked })}
        />
      )}
      {markings.dynamic && (
        <Checkbox
          label="Bracketed reminder, e.g. (f)"
          checked={markings.dynamicReminder ?? false}
          onChange={(e) => onChange({ dynamicReminder: e.target.checked })}
        />
      )}
      <OptionalSelect
        label="Articulation"
        options={ARTICULATIONS}
        value={markings.articulation}
        onChange={(articulation) => onChange({ articulation })}
      />
      <OptionalSelect
        label="Stress"
        options={STRESSES}
        value={markings.stress}
        onChange={(stress) => onChange({ stress })}
      />
      {showStemDirection && (
        <OptionalSelect
          label="Stem"
          options={STEM_DIRECTION_OPTIONS}
          value={markings.stemDirection}
          onChange={(stemDirection) => onChange({ stemDirection })}
          noneLabel="auto"
        />
      )}
      {!isDrum && (
        <OptionalSelect<AccidentalReminder>
          label={
            isChord
              ? 'Accidental reminders on every tone'
              : 'Accidental reminder'
          }
          options={ACCIDENTAL_REMINDERS}
          value={markings.accidentalReminder}
          onChange={(accidentalReminder) => onChange({ accidentalReminder })}
        />
      )}
      {canTakeLoco && (
        <Checkbox
          label="(loco) reminder"
          checked={markings.loco ?? false}
          onChange={(e) => onChange({ loco: e.target.checked })}
        />
      )}
    </>
  );
}

export function ChordNoteRows({
  notes,
  onChange,
  isDrum = false,
}: {
  notes: ChordNote[];
  onChange: (notes: ChordNote[]) => void;
  isDrum?: boolean;
}) {
  const unusedInstrument = PERCUSSION_INSTRUMENTS.find(
    (instrument) => !notes.some((note) => note.instrument === instrument)
  );
  const setNote = (index: number, next: Partial<ChordNote>) => {
    onChange(notes.map((n, i) => (i === index ? { ...n, ...next } : n)));
  };

  return (
    <div className="flex flex-col gap-2">
      {notes.map((note, i) => (
        <div key={i} className="flex items-center gap-1.5">
          {isDrum && note.instrument ? (
            <InstrumentSelect
              className="flex-1"
              value={note.instrument}
              taken={notes
                .filter((_, idx) => idx !== i)
                .map((other) => other.instrument)}
              onChange={(position) => setNote(i, position)}
            />
          ) : (
            <>
              <PitchSelect
                className="flex-1"
                value={note.value}
                onChange={(value) => setNote(i, { value })}
              />
              <OctaveSelect
                value={note.octave}
                onChange={(octave) => setNote(i, { octave })}
              />
              <Select
                aria-label="Accidental reminder on this tone"
                title="Accidental reminder on this tone"
                value={note.accidentalReminder ?? NONE}
                onChange={(e) =>
                  setNote(i, {
                    accidentalReminder:
                      e.target.value === NONE
                        ? null
                        : (e.target.value as AccidentalReminder),
                  })
                }
              >
                <option value={NONE}>no reminder</option>
                {ACCIDENTAL_REMINDERS.map((reminder) => (
                  <option key={reminder} value={reminder}>
                    {reminder}
                  </option>
                ))}
              </Select>
            </>
          )}
          {notes.length > 1 && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => onChange(notes.filter((_, idx) => idx !== i))}
            >
              −
            </Button>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        disabled={isDrum && !unusedInstrument}
        onClick={() =>
          onChange([
            ...notes,
            isDrum && unusedInstrument
              ? drumPosition(unusedInstrument)
              : { value: 'C' },
          ])
        }
      >
        + Add Note
      </Button>
    </div>
  );
}

type LaissezVibrer = NonNullable<EntryMarkings['laissezVibrer']>;

// An open "let ring" tie. It shares the element's tie slot, so the caller
// disables it while the entry is a tie endpoint.
export function LaissezVibrerFields({
  value,
  onChange,
  disabledReason,
}: {
  value: LaissezVibrer | null;
  onChange: (value: LaissezVibrer | null) => void;
  disabledReason: string | null;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Checkbox
        label="Let ring (l.v. tie)"
        checked={value !== null}
        disabled={value === null && disabledReason !== null}
        onChange={(e) => onChange(e.target.checked ? {} : null)}
      />
      {value === null && disabledReason && (
        <div className="text-xs text-fg-subtle">{disabledReason}</div>
      )}
      {value !== null && (
        <div className="flex flex-col gap-1 pl-5">
          <Checkbox
            label="Show “l.v.”"
            checked={value.label ?? false}
            onChange={(e) => onChange({ ...value, label: e.target.checked })}
          />
          <Checkbox
            label="Dotted"
            checked={value.style === 'dotted'}
            onChange={(e) =>
              onChange({
                ...value,
                style: e.target.checked ? 'dotted' : null,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
