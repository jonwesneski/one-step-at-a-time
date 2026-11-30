import type { NoteSign } from '../types/theory';
import { NOTE_SIGNS } from '../utils/consts';
import {
  SIGN_CIRCLE_DIAMETER_PX,
  SIGN_CROSS_SIZE_PX,
} from '../utils/notationDimensions';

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
