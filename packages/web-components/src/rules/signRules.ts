import type { NoteSign, SignLine } from '../types/theory';
import { NOTE_SIGNS } from '../utils/consts';
import {
  SIGN_ARROW_GAP_PX,
  SIGN_ARROW_HEADED_MIN_PX,
  SIGN_ARROW_MIN_PX,
  SIGN_CIRCLE_DIAMETER_PX,
  SIGN_CROSS_SIZE_PX,
  SIGN_ROW_GAP_PX,
} from '../utils/notationDimensions';
import { parseSignDirection, parseSignLine } from '../utils/parsers';

const VALID_SIGNS = new Set<string>(NOTE_SIGNS);

/**
 * The signs of a comma-separated `sign` list, nearest the note first; unknown
 * entries are dropped. Null when nothing is left.
 */
export function parseSigns(value: string | null): NoteSign[] | null {
  if (value === null) {
    return null;
  }
  const signs = value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry): entry is NoteSign => VALID_SIGNS.has(entry));
  return signs.length === 0 ? null : signs;
}

/** A warning for the entries of a `sign` list that aren't signs. */
export function signWarning(value: string | null): string | null {
  if (value === null) {
    return null;
  }
  const unknown = value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => !VALID_SIGNS.has(entry));
  if (unknown.length === 0) {
    return null;
  }
  return `sign: ignoring ${unknown
    .map((entry) => `"${entry}"`)
    .join(', ')}; use ${NOTE_SIGNS.join(', ')}, comma-separated.`;
}

/** Height (px) of one sign's ink. */
export const signHeightPx = (sign: NoteSign): number =>
  sign === 'plus' || sign === 'cross'
    ? SIGN_CROSS_SIZE_PX
    : SIGN_CIRCLE_DIAMETER_PX;

/** Width (px) of one sign's ink; every sign is as wide as it is tall. */
export const signWidthPx = signHeightPx;

/**
 * Signs side by side, read left to right, SIGN_ROW_GAP_PX apart: the row's
 * width and each sign's centre, from the row's middle.
 */
export function horizontalSignLayout(signs: readonly NoteSign[]): {
  width: number;
  centersX: number[];
} {
  const widths = signs.map(signWidthPx);
  const width =
    widths.reduce((sum, w) => sum + w, 0) +
    Math.max(0, widths.length - 1) * SIGN_ROW_GAP_PX;
  const centersX: number[] = [];
  let left = -width / 2;
  for (const w of widths) {
    centersX.push(left + w / 2);
    left += w + SIGN_ROW_GAP_PX;
  }
  return { width, centersX };
}

/** An entry of a voice, as a passage line sees it. */
export type SignLineEntry = {
  signLine: SignLine | null;
  signed: boolean;
  rest: boolean;
};

/**
 * A passage line from `start` to `end` (entry indices). A null `start` runs
 * in from an earlier bar and a null `end` on past this one; `hook` closes the
 * line at `end`.
 */
export type SignLineSpan = {
  start: number | null;
  end: number | null;
  hook: boolean;
};

/**
 * Pairs a voice's `sign-line` starts and ends in order. `openStart` carries a
 * line in from an earlier bar; `openEnd` lets one still open run on past the
 * last entry instead of closing there.
 */
export function signLineSpans(
  entries: readonly SignLineEntry[],
  options: { openStart?: boolean; openEnd?: boolean } = {}
): { spans: SignLineSpan[]; warnings: { index: number; message: string }[] } {
  const spans: SignLineSpan[] = [];
  const warnings: { index: number; message: string }[] = [];
  // undefined: no line open; null: one carried in from an earlier bar.
  let open: number | null | undefined = options.openStart ? null : undefined;
  let lastEntry = -1;
  entries.forEach((entry, i) => {
    if (entry.rest) {
      return;
    }
    if (entry.signLine === 'start') {
      if (!entry.signed) {
        warnings.push({
          index: i,
          message:
            'sign-line="start" needs a sign on its entry; drawing no line',
        });
      } else {
        if (open !== undefined) {
          warnings.push({
            index: i,
            message:
              'sign-line="start" while a line is open; closing that line on the entry before',
          });
          if (lastEntry >= 0) {
            spans.push({ start: open, end: lastEntry, hook: true });
          }
        }
        open = i;
      }
    } else if (entry.signLine === 'end') {
      if (open === undefined) {
        warnings.push({
          index: i,
          message: 'sign-line="end" with no line open; ignoring it',
        });
      } else {
        spans.push({ start: open, end: i, hook: true });
        open = undefined;
      }
    }
    lastEntry = i;
  });
  if (open !== undefined) {
    if (options.openEnd) {
      spans.push({ start: open, end: null, hook: false });
    } else if (lastEntry >= 0) {
      warnings.push({
        index: open ?? lastEntry,
        message:
          'sign-line="start" has no sign-line="end"; the line ends on the last entry',
      });
      spans.push({ start: open, end: lastEntry, hook: true });
    }
  }
  return { spans, warnings };
}

/**
 * Where an arrow meets an entry's signs: `right`, the signs' right edge (the
 * head's centre with none); `left`, the bottom sign's left edge (the first in
 * a row); `y`, that sign's middle.
 */
export type SignBox = {
  left: number;
  right: number;
  y: number;
  signed: boolean;
};

/**
 * A sign arrow from one entry to the next one's signs, level with them: null
 * when the next entry has none or there's no room for it. Short, it has no
 * head.
 */
export function signArrowSegments(
  from: SignBox,
  to: SignBox | null
): { x1: number; x2: number; y: number; head: boolean } | null {
  if (to === null || !to.signed) {
    return null;
  }
  const x1 = from.signed ? from.right + SIGN_ARROW_GAP_PX : from.right;
  const x2 = to.left - SIGN_ARROW_GAP_PX;
  const length = x2 - x1;
  if (length < SIGN_ARROW_MIN_PX) {
    return null;
  }
  return { x1, x2, y: to.y, head: length >= SIGN_ARROW_HEADED_MIN_PX };
}

/** The attributes that draw from a note's signs, beside `sign` itself. */
export const SIGN_LAYOUT_ATTRIBUTES = [
  'sign-line',
  'sign-arrow',
  'sign-direction',
  'sign-trill',
] as const;

/** A warning for a `sign-line` or `sign-direction` value that doesn't parse. */
export function signValueWarning(
  name: string,
  value: string | null
): string | null {
  if (value === null) {
    return null;
  }
  if (name === 'sign-line' && parseSignLine(value) === null) {
    return `sign-line="${value}" isn't start or end; drawing no line`;
  }
  if (name === 'sign-direction' && parseSignDirection(value) === null) {
    return `sign-direction="${value}" isn't vertical or horizontal; stacking the signs`;
  }
  return null;
}

/** Warnings for a sign trill that can't be drawn. */
export function signTrillWarnings(input: {
  signTrill: boolean;
  signed: boolean;
  trill: boolean;
}): string[] {
  if (!input.signTrill) {
    return [];
  }
  if (input.trill) {
    return ['sign-trill with trill: drawing only the trill'];
  }
  return input.signed ? [] : ['sign-trill needs a sign; drawing no trill'];
}

/** Whether an entry's sign trill is drawn. */
export const drawsSignTrill = (input: {
  signTrill: boolean;
  signed: boolean;
  trill: boolean;
}): boolean => input.signTrill && input.signed && !input.trill;
