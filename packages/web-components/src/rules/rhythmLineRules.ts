import {
  RHYTHM_LINE_INK_GAP_PX,
  RHYTHM_LINE_STAFF_GAP_PX,
} from '../utils/notationDimensions';

// What a rhythm line's note draws: rhythm, its connectors and hand positions.
const HONOURED = new Set([
  'duration',
  'tie',
  'tie-style',
  'lv-label',
  'slur',
  'slur-style',
  'slur-group',
  'sign',
  'sign-line',
  'sign-arrow',
  'sign-direction',
  'sign-trill',
  'notehead',
  'size',
  'technique-text',
  'technique-text-style',
  'articulation',
  'stress',
]);

// A rhythm line's note needs no pitch, so these are ignored without a word.
const PITCH = new Set([
  'note',
  'octave',
  'quarter-tone',
  'accidental-reminder',
  'unpitched',
]);

const isGlobal = (name: string): boolean =>
  ['id', 'class', 'style', 'slot', 'title', 'lang', 'dir', 'hidden'].includes(
    name
  ) ||
  name.startsWith('data-') ||
  name.startsWith('aria-');

/**
 * Whether a rhythm line's note draws an attribute: its rhythm, connectors,
 * signs, notehead shape, size, text above and articulation. Text below the
 * stave belongs to the played notes.
 */
export function rhythmLineDraws(
  name: string,
  value: (name: string) => string | null
): boolean {
  if (name === 'technique-text') {
    return value('technique-text-placement') !== 'below';
  }
  return HONOURED.has(name) || isGlobal(name);
}

/**
 * The attributes of a rhythm line's note it ignores and warns about (see
 * rhythmLineDraws); its pitch is ignored without a word.
 */
export function rhythmLineIgnoredAttributes(
  names: readonly string[],
  value: (name: string) => string | null = () => null
): string[] {
  return names.filter(
    (name) =>
      !PITCH.has(name) &&
      !rhythmLineDraws(name, value) &&
      !(
        name === 'technique-text-placement' &&
        value('technique-text-placement') !== 'below'
      )
  );
}

/**
 * Where a rhythm line's heads sit (container Y): `RHYTHM_LINE_STAFF_GAP_PX`
 * over the top stave line, or higher so its lowest ink, `belowHeadPx` under
 * the heads, clears the staff's own ink by `RHYTHM_LINE_INK_GAP_PX`.
 */
export function rhythmLineY({
  staffTopY,
  ownInkTopY,
  belowHeadPx,
}: {
  staffTopY: number;
  ownInkTopY: number | null;
  belowHeadPx: number;
}): number {
  return Math.min(
    staffTopY - RHYTHM_LINE_STAFF_GAP_PX,
    Math.min(staffTopY, ownInkTopY ?? staffTopY) -
      RHYTHM_LINE_INK_GAP_PX -
      belowHeadPx
  );
}
