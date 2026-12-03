import { Button, Checkbox, Select } from '@/design-system';
import type {
  FingeringDirection,
  NoteSign,
  SignLine,
  TextPlacement,
} from '@one-step-at-a-time/web-components';
import {
  FINGERING_DIRECTIONS,
  NOTE_SIGNS,
  SIGN_LINES,
  TEXT_PLACEMENTS,
} from '@one-step-at-a-time/web-components';
import { CommitTextInput } from './CommitTextInput';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import { OptionalSelect } from './entryControls';
import { fieldLabelClass } from './formLabelHelpers';
import type { ChordEntry, NoteEntry } from './types';
import { isFingeringText } from './windsHelpers';

const SIGN_LABELS: Record<NoteSign, string> = {
  circle: '○ circle (harmonic, open)',
  filled: '● filled (dark)',
  half: '◑ half',
  plus: '+ plus (key slap, stopped)',
  cross: '× cross',
  'circle-plus': '⊕ circle-plus (half-stopped)',
};

// The small signs above a note, and its fingering diagram and chart number.
export function WindsFingeringInput({
  entry,
  isDrum,
  isRhythmLine,
}: {
  entry: NoteEntry | ChordEntry;
  isDrum: boolean;
  isRhythmLine: boolean;
}) {
  const { updateEntry } = useCompositionFormSession();
  const signs = entry.signs ?? [];
  const setSigns = (next: NoteSign[]) =>
    updateEntry({ ...entry, signs: next.length > 0 ? next : null });

  return (
    <div
      className="flex flex-col gap-2 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col gap-1.5">
        <span className={fieldLabelClass}>Signs, nearest the note first</span>
        {signs.map((sign, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <span className="flex-1 text-sm text-fg">{SIGN_LABELS[sign]}</span>
            <Button
              type="button"
              variant="secondary"
              aria-label={`Remove ${sign} sign`}
              onClick={() => setSigns(signs.filter((_, i) => i !== index))}
            >
              −
            </Button>
          </div>
        ))}
        <Select
          aria-label="Add a sign"
          value=""
          onChange={(e) => setSigns([...signs, e.target.value as NoteSign])}
        >
          <option value="" disabled>
            Add a sign…
          </option>
          {NOTE_SIGNS.map((sign) => (
            <option key={sign} value={sign}>
              {SIGN_LABELS[sign]}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className={fieldLabelClass}>Hand positions</span>
        <Checkbox
          label="Side by side (a sudden change)"
          disabled={signs.length === 0}
          checked={entry.signDirection === 'horizontal'}
          onChange={(e) =>
            updateEntry({
              ...entry,
              signDirection: e.target.checked ? 'horizontal' : null,
            })
          }
        />
        <Checkbox
          label="Arrow to the next sign"
          checked={entry.signArrow ?? false}
          onChange={(e) =>
            updateEntry({ ...entry, signArrow: e.target.checked })
          }
        />
        <Checkbox
          label="Trill between signs"
          disabled={signs.length === 0 || Boolean(entry.trill)}
          checked={entry.signTrill ?? false}
          onChange={(e) =>
            updateEntry({ ...entry, signTrill: e.target.checked })
          }
        />
        <OptionalSelect<SignLine>
          label="Passage line"
          options={SIGN_LINES.filter(
            (role) => role === 'end' || signs.length > 0
          )}
          value={entry.signLine}
          onChange={(signLine) => updateEntry({ ...entry, signLine })}
        />
      </div>

      {!isDrum && !isRhythmLine && (
        <>
          <CommitTextInput
            label="Fingering keys"
            placeholder="e.g. x,x,o|x,o,o"
            hint="o open, x closed, h half; | starts a new group."
            value={entry.fingering}
            validate={(text) =>
              isFingeringText(text)
                ? null
                : 'Use o, x or h, separated by , or |.'
            }
            onCommit={(fingering) => updateEntry({ ...entry, fingering })}
          />
          {entry.fingering && (
            <>
              <OptionalSelect<FingeringDirection>
                label="Keys run"
                options={FINGERING_DIRECTIONS.filter((d) => d !== 'vertical')}
                value={entry.fingeringDirection}
                noneLabel="vertical"
                onChange={(fingeringDirection) =>
                  updateEntry({ ...entry, fingeringDirection })
                }
              />
              <OptionalSelect<TextPlacement>
                label="Diagram placement"
                options={TEXT_PLACEMENTS.filter((p) => p !== 'above')}
                value={entry.fingeringPlacement}
                noneLabel="above"
                onChange={(fingeringPlacement) =>
                  updateEntry({ ...entry, fingeringPlacement })
                }
              />
            </>
          )}
          <CommitTextInput
            label="Fingering chart reference"
            placeholder="e.g. 1"
            value={entry.fingeringRef}
            onCommit={(fingeringRef) => updateEntry({ ...entry, fingeringRef })}
          />
        </>
      )}
    </div>
  );
}
