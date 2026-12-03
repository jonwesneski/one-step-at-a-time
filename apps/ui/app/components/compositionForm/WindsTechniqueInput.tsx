import { Checkbox } from '@/design-system';
import type {
  StemMark,
  TextPlacement,
  TextStyle,
  UnpitchedPlacement,
} from '@one-step-at-a-time/web-components';
import {
  STEM_MARKS,
  TEXT_PLACEMENTS,
  TEXT_STYLES,
  UNPITCHED_PLACEMENTS,
} from '@one-step-at-a-time/web-components';
import { CommitTextInput } from './CommitTextInput';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import { OptionalSelect } from './entryControls';
import type { ChordNote, PitchedEntry, TechniqueText } from './types';

function TechniqueTextFields({
  value,
  onChange,
  aboveOnly,
}: {
  value: TechniqueText | null | undefined;
  onChange: (value: TechniqueText | null) => void;
  aboveOnly: boolean;
}) {
  return (
    <>
      <CommitTextInput
        label="Technique text"
        placeholder="e.g. air only"
        hint="| starts a new line; _text_ sets italics."
        value={value?.text}
        onCommit={(text) => onChange(text ? { ...value, text } : null)}
      />
      {value && (
        <>
          {!aboveOnly && (
            <OptionalSelect<TextPlacement>
              label="Text placement"
              options={TEXT_PLACEMENTS.filter((p) => p !== 'above')}
              value={value.placement}
              noneLabel="above"
              onChange={(placement) => onChange({ ...value, placement })}
            />
          )}
          <OptionalSelect<TextStyle>
            label="Text style"
            options={TEXT_STYLES.filter((s) => s !== 'normal')}
            value={value.style}
            noneLabel="normal"
            onChange={(style) => onChange({ ...value, style })}
          />
        </>
      )}
    </>
  );
}

function UnpitchedSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: UnpitchedPlacement | null | undefined;
  onChange: (value: UnpitchedPlacement | null) => void;
}) {
  return (
    <OptionalSelect<UnpitchedPlacement>
      label={label}
      options={UNPITCHED_PLACEMENTS}
      value={value}
      noneLabel="no (pitched)"
      onChange={onChange}
    />
  );
}

// Extended techniques. A rest only takes technique text, and a rhythm line's
// note text above and cue size.
export function WindsTechniqueInput({
  entry,
  isDrum,
  isRhythmLine = false,
}: {
  entry: PitchedEntry;
  isDrum: boolean;
  isRhythmLine?: boolean;
}) {
  const { updateEntry } = useCompositionFormSession();

  return (
    <div
      className="flex flex-col gap-2 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      <TechniqueTextFields
        value={entry.techniqueText}
        onChange={(techniqueText) => updateEntry({ ...entry, techniqueText })}
        aboveOnly={isRhythmLine}
      />
      {entry.type !== 'rest' && (
        <>
          {!isRhythmLine && (
            <OptionalSelect<StemMark>
              label="Stem mark (× air, M multiphonic)"
              options={
                isDrum ? STEM_MARKS.filter((m) => m === 'cross') : STEM_MARKS
              }
              value={entry.stemMark}
              onChange={(stemMark) => updateEntry({ ...entry, stemMark })}
            />
          )}
          <Checkbox
            label="Cue size"
            checked={entry.size === 'cue'}
            onChange={(e) =>
              updateEntry({ ...entry, size: e.target.checked ? 'cue' : null })
            }
          />
        </>
      )}
      {!isDrum && !isRhythmLine && entry.type === 'note' && (
        <UnpitchedSelect
          label="Unpitched sound"
          value={entry.unpitched}
          onChange={(unpitched) => updateEntry({ ...entry, unpitched })}
        />
      )}
      {!isDrum &&
        entry.type === 'chord' &&
        entry.notes.map((tone: ChordNote, index) => (
          <UnpitchedSelect
            key={index}
            label={`Unpitched: ${tone.value}${tone.octave ?? ''}`}
            value={tone.unpitched}
            onChange={(unpitched) =>
              updateEntry({
                ...entry,
                notes: entry.notes.map((n, i) =>
                  i === index ? { ...n, unpitched } : n
                ),
              })
            }
          />
        ))}
      {!isDrum && !isRhythmLine && entry.type !== 'rest' && (
        <CommitTextInput
          label="Phonemes under the staff"
          placeholder="e.g. u>i,a"
          hint="A comma separates phonemes; > draws an arrow to the next."
          value={entry.phonemes}
          onCommit={(phonemes) => updateEntry({ ...entry, phonemes })}
        />
      )}
    </div>
  );
}
