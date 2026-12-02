import type { AccidentalType, HarmonicSeriesRoot } from '../types/theory';
import { ROMAN_NUMERALS } from '../utils/consts';
import { parseHarmonicSeriesRoot } from '../utils/parsers';

export const HARMONIC_SERIES_ATTRIBUTES = [
  'harmonic-series',
  'harmonic-series-stop',
] as const;

export type HarmonicSeriesEntry = {
  root: HarmonicSeriesRoot | null;
  stop: boolean;
};

/**
 * A dashed line from the label at `start` to its stop at `end`, inclusive.
 * `start` is null for a line running in from an earlier bar, `end` null for
 * one running on past the last entry.
 */
export type HarmonicSeriesSpan = { start: number | null; end: number | null };

/**
 * One voice's harmonic-series lines, in order. Only a passage closed by a
 * `harmonic-series-stop` draws a line: a new label while one is open ends the
 * open one with none, and so does the last entry (unless `openEnd`, where the
 * line runs on). A stop with nothing open warns.
 */
export function harmonicSeriesSpans(
  entries: readonly HarmonicSeriesEntry[],
  { openStart = false, openEnd = false } = {}
): {
  spans: HarmonicSeriesSpan[];
  warnings: { index: number; message: string }[];
} {
  const spans: HarmonicSeriesSpan[] = [];
  const warnings: { index: number; message: string }[] = [];
  let open: { start: number | null } | null = openStart
    ? { start: null }
    : null;
  for (let i = 0; i < entries.length; i++) {
    const { root, stop } = entries[i];
    if (root !== null) {
      open = { start: i };
    }
    if (!stop) {
      continue;
    }
    if (open === null) {
      warnings.push({
        index: i,
        message:
          'harmonic-series-stop closes no harmonic-series; drawing no line',
      });
      continue;
    }
    spans.push({ start: open.start, end: i });
    open = null;
  }
  if (open !== null && openEnd) {
    spans.push({ start: open.start, end: null });
  }
  return { spans, warnings };
}

/**
 * A label's parts: its text with the root's accidental, drawn as a glyph,
 * between `before` and `after`. A restated label is bracketed.
 */
export type HarmonicSeriesLabelParts = {
  before: string;
  accidental: AccidentalType | null;
  after: string;
};

const ACCIDENTALS: Record<string, AccidentalType> = {
  '#': 'sharp',
  '##': 'double-sharp',
  b: 'flat',
  bb: 'double-flat',
};

export function harmonicSeriesLabelParts(
  root: HarmonicSeriesRoot,
  bracketed = false
): HarmonicSeriesLabelParts {
  const [open, close] = bracketed ? ['(', ')'] : ['', ''];
  if ((ROMAN_NUMERALS as string[]).includes(root)) {
    return { before: `${open}${root}${close}`, accidental: null, after: '' };
  }
  const accidental = ACCIDENTALS[root.slice(1)] ?? null;
  return accidental === null
    ? { before: `${open}${root}${close}`, accidental, after: '' }
    : { before: `${open}${root.charAt(0)}`, accidental, after: close };
}

/** A warning for a `harmonic-series` value that doesn't parse. */
export function harmonicSeriesValueWarning(
  name: string,
  value: string | null
): string | null {
  return name === 'harmonic-series' &&
    value !== null &&
    parseHarmonicSeriesRoot(value) === null
    ? `harmonic-series="${value}" isn't a pitch letter (Eb, F, …) or a slide position (I–VII); ignoring it`
    : null;
}
