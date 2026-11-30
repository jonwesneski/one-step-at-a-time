import type {
  BreathMark,
  DynamicMarking,
  SwellShape,
  TremoloLabel,
} from '@one-step-at-a-time/web-components';
import {
  BREATH_MARKS,
  DYNAMICS,
  FLUTTER_TONGUE_LABELS,
  SWELL_SHAPES,
} from '@one-step-at-a-time/web-components';
import { CommitTextInput } from './CommitTextInput';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import { OptionalSelect } from './entryControls';
import { isTremoloOnlyLabel } from './markingsHelpers';
import type { ChordEntry, NoteEntry } from './types';

const ORDINARY_LABELS: readonly TremoloLabel[] = ['ord', 'nat', 'norm'];

// Breath, flutter tonguing and the dynamics of one sustained sound.
export function WindsBreathInput({
  entry,
  isUnderSlur,
  isDrum,
}: {
  entry: NoteEntry | ChordEntry;
  isUnderSlur: boolean;
  isDrum: boolean;
}) {
  const { updateEntry } = useCompositionFormSession();
  const flutter =
    entry.tremoloLabel && !isTremoloOnlyLabel(entry.tremoloLabel)
      ? entry.tremoloLabel
      : null;
  // `ord.` ends a flutter passage, so a note that is itself a tremolo can't
  // carry it.
  const flutterOptions = entry.tremolo
    ? FLUTTER_TONGUE_LABELS
    : [...FLUTTER_TONGUE_LABELS, ...ORDINARY_LABELS];

  return (
    <div
      className="flex flex-col gap-2 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      {!isDrum && (
        <>
          <OptionalSelect<BreathMark>
            label="Breath after this note"
            options={BREATH_MARKS}
            value={entry.breathMark}
            onChange={(breathMark) => updateEntry({ ...entry, breathMark })}
          />
          {entry.breathMark && isUnderSlur && (
            <div className="text-xs text-warning">
              This note is under a slur, which a breath would break.
            </div>
          )}
        </>
      )}
      <OptionalSelect<TremoloLabel>
        label="Flutter tonguing (ord. ends it)"
        options={flutterOptions}
        value={flutter}
        onChange={(tremoloLabel) => updateEntry({ ...entry, tremoloLabel })}
      />
      <OptionalSelect<SwellShape>
        label="Swell on this note or tie chain"
        options={SWELL_SHAPES}
        value={entry.swell}
        onChange={(swell) => updateEntry({ ...entry, swell })}
      />
      <OptionalSelect<DynamicMarking>
        label="Dynamic at its end"
        options={DYNAMICS}
        value={entry.dynamicEnd}
        onChange={(dynamicEnd) => updateEntry({ ...entry, dynamicEnd })}
      />
      {entry.dynamic ? (
        <CommitTextInput
          label={`Text after “${entry.dynamic}”`}
          placeholder="e.g. , but audible"
          value={entry.dynamicText}
          onCommit={(dynamicText) => updateEntry({ ...entry, dynamicText })}
        />
      ) : (
        <div className="text-xs text-fg-subtle">
          Give the note a dynamic (Edit tab) to add text after it.
        </div>
      )}
    </div>
  );
}
