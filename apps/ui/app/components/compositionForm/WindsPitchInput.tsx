import { Checkbox, Select } from '@/design-system';
import type {
  BendShape,
  Note,
  QuarterTone,
} from '@one-step-at-a-time/web-components';
import {
  BEND_SHAPES,
  GLISSANDO_LABELS,
  NOTES,
  QUARTER_TONES,
} from '@one-step-at-a-time/web-components';
import { useState } from 'react';
import { CommitTextInput } from './CommitTextInput';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import { OptionalSelect } from './entryControls';
import { fieldLabelClass } from './formLabelHelpers';
import type { ChordEntry, ChordNote, NoteEntry, ToneMarks } from './types';
import { harmonicSeriesRootOf } from './windsHelpers';

const NONE = '';
const CUSTOM = 'custom';

function QuarterToneSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: QuarterTone | null | undefined;
  onChange: (value: QuarterTone | null) => void;
}) {
  return (
    <OptionalSelect<QuarterTone>
      label={label}
      options={QUARTER_TONES}
      value={value}
      onChange={onChange}
    />
  );
}

// One note's quarter-tone and bend: a lone note's, or a chord tone's.
function ToneFields({
  tone,
  onChange,
}: {
  tone: ToneMarks;
  onChange: (patch: ToneMarks) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <QuarterToneSelect
        label="Quarter-tone"
        value={tone.quarterTone}
        onChange={(quarterTone) => onChange({ quarterTone })}
      />
      <OptionalSelect<BendShape>
        label="Bend after the note"
        options={BEND_SHAPES}
        value={tone.bend}
        // A contour draws its own shape, so choosing one drops it.
        onChange={(bend) => onChange({ bend, bendContour: null })}
      />
      <OptionalSelect<Note>
        label="Bend to"
        options={NOTES}
        value={tone.bendTo}
        onChange={(bendTo) => onChange({ bendTo })}
      />
      {tone.bendTo && (
        <QuarterToneSelect
          label="Target’s quarter-tone"
          value={tone.bendToQuarterTone}
          onChange={(bendToQuarterTone) => onChange({ bendToQuarterTone })}
        />
      )}
      <CommitTextInput
        label="Bend through pitches"
        placeholder="e.g. G5,B4"
        value={tone.bendContour}
        validate={(text) =>
          /^[A-G][#b]?\d(\s*,\s*[A-G][#b]?\d)*$/.test(text)
            ? null
            : 'Use pitches with octaves, separated by commas.'
        }
        onCommit={(bendContour) => onChange({ bendContour, bend: null })}
      />
    </div>
  );
}

function GlissandoLabelField({
  value,
  onChange,
}: {
  value: string | null | undefined;
  onChange: (value: string | null) => void;
}) {
  const isNamed = GLISSANDO_LABELS.some((label) => label === value);
  const [custom, setCustom] = useState(false);
  const showCustom = custom || Boolean(value && !isNamed);

  return (
    <>
      <label className="flex flex-col gap-0.5">
        <span className={fieldLabelClass}>Glissando label above</span>
        <Select
          value={showCustom ? CUSTOM : value ?? NONE}
          onChange={(e) => {
            const next = e.target.value;
            setCustom(next === CUSTOM);
            if (next !== CUSTOM) {
              onChange(next || null);
            }
          }}
        >
          <option value={NONE}>none</option>
          {GLISSANDO_LABELS.map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
          <option value={CUSTOM}>other text…</option>
        </Select>
      </label>
      {showCustom && (
        <CommitTextInput
          label="Label text"
          hint="| starts a new line; _text_ sets italics."
          value={isNamed ? null : value}
          onCommit={onChange}
        />
      )}
    </>
  );
}

const withAt = <T,>(
  list: (T | null)[] | undefined,
  length: number,
  index: number,
  value: T | null
): (T | null)[] =>
  Array.from({ length }, (_, i) => (i === index ? value : list?.[i] ?? null));

export function WindsPitchInput({ entry }: { entry: NoteEntry | ChordEntry }) {
  const { updateEntry } = useCompositionFormSession();
  const { grace, trill } = entry;
  const finish = trill?.finish;

  return (
    <div
      className="flex flex-col gap-3 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      {entry.type === 'note' ? (
        <ToneFields
          tone={entry}
          onChange={(patch) => updateEntry({ ...entry, ...patch })}
        />
      ) : (
        <>
          <OptionalSelect<BendShape>
            label="Bend every tone"
            options={BEND_SHAPES}
            value={entry.bend}
            onChange={(bend) => updateEntry({ ...entry, bend })}
          />
          {entry.notes.map((tone: ChordNote, index) => (
            <fieldset key={index} className="flex flex-col gap-1">
              <legend className="text-sm text-fg">
                {tone.value}
                {tone.octave ?? ''}
              </legend>
              <ToneFields
                tone={tone}
                onChange={(patch) =>
                  updateEntry({
                    ...entry,
                    notes: entry.notes.map((n, i) =>
                      i === index ? { ...n, ...patch } : n
                    ),
                  })
                }
              />
            </fieldset>
          ))}
        </>
      )}

      <GlissandoLabelField
        key={entry.id}
        value={entry.glissandoLabel}
        onChange={(glissandoLabel) => updateEntry({ ...entry, glissandoLabel })}
      />

      <CommitTextInput
        label="Harmonic series"
        placeholder="e.g. Eb or II"
        hint="A pitch letter such as Eb (horn) or I–VII (trombone slide)."
        value={entry.harmonicSeries}
        validate={(text) =>
          harmonicSeriesRootOf(text)
            ? null
            : 'Use a pitch letter (Eb, F#) or a numeral from I to VII.'
        }
        onCommit={(text) =>
          updateEntry({
            ...entry,
            harmonicSeries: text === null ? null : harmonicSeriesRootOf(text),
          })
        }
      />
      <Checkbox
        label="Harmonic series ends here"
        checked={entry.harmonicSeriesStop ?? false}
        onChange={(e) =>
          updateEntry({ ...entry, harmonicSeriesStop: e.target.checked })
        }
      />

      {grace?.notes.map((note, index) => (
        <QuarterToneSelect
          key={index}
          label={`Grace note ${index + 1} (${note}) quarter-tone`}
          value={grace.quarterTones?.[index]}
          onChange={(value) =>
            updateEntry({
              ...entry,
              grace: {
                ...grace,
                quarterTones: withAt(
                  grace.quarterTones,
                  grace.notes.length,
                  index,
                  value
                ),
              },
            })
          }
        />
      ))}

      {trill && (
        <QuarterToneSelect
          label="Trilling note’s quarter-tone"
          value={trill.quarterTone}
          onChange={(quarterTone) =>
            updateEntry({ ...entry, trill: { ...trill, quarterTone } })
          }
        />
      )}
      {trill &&
        finish?.notes.map((note, index) => (
          <QuarterToneSelect
            key={index}
            label={`Closing note ${index + 1} (${note}) quarter-tone`}
            value={finish.quarterTones?.[index]}
            onChange={(value) =>
              updateEntry({
                ...entry,
                trill: {
                  ...trill,
                  finish: {
                    ...finish,
                    quarterTones: withAt(
                      finish.quarterTones,
                      finish.notes.length,
                      index,
                      value
                    ),
                  },
                },
              })
            }
          />
        ))}
    </div>
  );
}
