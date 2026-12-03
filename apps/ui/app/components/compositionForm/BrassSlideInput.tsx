import type {
  SlideDirection,
  SlideStyle,
} from '@one-step-at-a-time/web-components';
import {
  SLIDE_DIRECTIONS,
  SLIDE_STYLES,
} from '@one-step-at-a-time/web-components';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import { OptionalSelect } from './entryControls';
import type { ChordEntry, ChordNote, NoteEntry, SlideMarks } from './types';

const WAVY: SlideStyle[] = SLIDE_STYLES.filter((style) => style !== 'curved');

// A slide in and a slide out, each a direction and, once set, its style.
function SlideFields({
  marks,
  onChange,
}: {
  marks: SlideMarks;
  onChange: (patch: SlideMarks) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <OptionalSelect<SlideDirection>
        label="Slide in (up: scoop or rip; down: plop)"
        options={SLIDE_DIRECTIONS}
        value={marks.slideIn}
        onChange={(slideIn) =>
          onChange(slideIn ? { slideIn } : { slideIn, slideInStyle: null })
        }
      />
      {marks.slideIn && (
        <OptionalSelect<SlideStyle>
          label="Slide in style"
          options={WAVY}
          value={marks.slideInStyle}
          noneLabel="curved"
          onChange={(slideInStyle) => onChange({ slideInStyle })}
        />
      )}
      <OptionalSelect<SlideDirection>
        label="Slide out (down: fall; up: doit)"
        options={SLIDE_DIRECTIONS}
        value={marks.slideOut}
        onChange={(slideOut) =>
          onChange(slideOut ? { slideOut } : { slideOut, slideOutStyle: null })
        }
      />
      {marks.slideOut && (
        <OptionalSelect<SlideStyle>
          label="Slide out style"
          options={WAVY}
          value={marks.slideOutStyle}
          noneLabel="curved"
          onChange={(slideOutStyle) => onChange({ slideOutStyle })}
        />
      )}
    </div>
  );
}

// Jazz slides from or to an unspecified pitch: a chord's own, into or out of
// its outer head, or a tone's own.
export function BrassSlideInput({ entry }: { entry: NoteEntry | ChordEntry }) {
  const { updateEntry } = useCompositionFormSession();

  return (
    <div
      className="flex flex-col gap-3 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      <SlideFields
        marks={entry}
        onChange={(patch) => updateEntry({ ...entry, ...patch })}
      />
      {entry.type === 'chord' &&
        entry.notes.map((tone: ChordNote, index) => (
          <fieldset key={index} className="flex flex-col gap-1">
            <legend className="text-sm text-fg">
              {tone.value}
              {tone.octave ?? ''} alone
            </legend>
            <SlideFields
              marks={tone}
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
      <span className="text-xs text-fg-subtle">
        No slide in on a note tied into or ending a glissando; no slide out
        where a tie runs on or beside a bend or glissando; neither on a tremolo
        member or a headless note. Write a slide&rsquo;s length as technique
        text (&ldquo;long|fall off&rdquo;).
      </span>
    </div>
  );
}
