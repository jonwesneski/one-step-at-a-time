import type {
  HarmonicSeriesRoot,
  NoteSign,
  SlideDirection,
  SlideStyle,
} from '@one-step-at-a-time/web-components';
import { parseHarmonicSeriesRoot } from '@one-step-at-a-time/web-components';
import type {
  CompositionStructure,
  SlideMarks,
  TechniqueText,
  ToneMarks,
} from './types';

// The woodwind notation shared across panels and rendering: how its fields are
// written to the `<music-*>` elements, and the checks its controls need.

export type ToneAttributes = {
  'quarter-tone'?: ToneMarks['quarterTone'] & string;
  bend?: ToneMarks['bend'] & string;
  'bend-to'?: ToneMarks['bendTo'] & string;
  'bend-to-quarter-tone'?: ToneMarks['bendToQuarterTone'] & string;
  'bend-contour'?: string;
  unpitched?: ToneMarks['unpitched'] & string;
} & SlideAttributes;

export type SlideAttributes = {
  'slide-in'?: SlideDirection;
  'slide-in-style'?: SlideStyle;
  'slide-out'?: SlideDirection;
  'slide-out-style'?: SlideStyle;
};

// A style is written only beside its slide.
export function serializeSlides(marks: SlideMarks): SlideAttributes {
  return {
    'slide-in': marks.slideIn ?? undefined,
    'slide-in-style': marks.slideIn
      ? marks.slideInStyle ?? undefined
      : undefined,
    'slide-out': marks.slideOut ?? undefined,
    'slide-out-style': marks.slideOut
      ? marks.slideOutStyle ?? undefined
      : undefined,
  };
}

export function serializeToneMarks(tone: ToneMarks): ToneAttributes {
  return {
    ...serializeSlides(tone),
    'quarter-tone': tone.quarterTone ?? undefined,
    bend: tone.bend ?? undefined,
    'bend-to': tone.bendTo ?? undefined,
    'bend-to-quarter-tone': tone.bendToQuarterTone ?? undefined,
    'bend-contour': tone.bendContour || undefined,
    unpitched: tone.unpitched ?? undefined,
  };
}

export function serializeTechniqueText(
  value: TechniqueText | null | undefined
) {
  const text = value?.text ? value : null;
  return {
    'technique-text': text?.text,
    'technique-text-placement': text?.placement ?? undefined,
    'technique-text-style': text?.style ?? undefined,
  };
}

export const serializeSigns = (
  signs: NoteSign[] | null | undefined
): string | undefined => (signs?.length ? signs.join(',') : undefined);

// The harmonic-series root a typed value names (`Eb`, `F#`, `II`), or null
// for one the library would ignore.
export function harmonicSeriesRootOf(text: string): HarmonicSeriesRoot | null {
  return parseHarmonicSeriesRoot(text.trim());
}

// `o` open, `x` closed, `h` half open; `,` between keys, `|` between groups.
export function isFingeringText(text: string): boolean {
  return /^[oxh](\s*[,|]\s*[oxh])*$/.test(text.trim());
}

// Whether a slur covers the entry without ending on it, where a breath mark
// would contradict the slur.
export function isBreathUnderSlur(
  structure: CompositionStructure,
  entryId: string,
  documentOrder: readonly string[]
): boolean {
  const index = documentOrder.indexOf(entryId);
  return Object.values(structure.connectorsById).some(
    (connector) =>
      connector.kind === 'slur' &&
      documentOrder.indexOf(connector.startEntryId) <= index &&
      index < documentOrder.indexOf(connector.endEntryId)
  );
}
