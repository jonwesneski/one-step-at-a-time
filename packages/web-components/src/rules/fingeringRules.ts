import type { FingeringDirection, FingeringKey } from '../types/theory';
import {
  FINGERING_KEY_DIAMETER_PX,
  FINGERING_KEY_GAP_PX,
  FINGERING_REF_PADDING_PX,
  FINGERING_RULE_GAP_PX,
  FINGERING_RULE_LENGTH_PX,
  TECHNIQUE_LABEL_FONT_SIZE_PX,
} from '../utils/notationDimensions';
import { estimateTextWidthPx } from './techniqueTextRules';

const KEYS: Record<string, FingeringKey> = {
  o: 'open',
  x: 'closed',
  h: 'half',
};

const groupsOf = (value: string): string[][] =>
  value.split('|').map((group) =>
    group
      .split(',')
      .map((key) => key.trim().toLowerCase())
      .filter((key) => key !== '')
  );

/**
 * The keys of a `fingering` value: `o` open, `x` closed, `h` half open,
 * comma-separated, `|` starting a new group. Unknown keys and empty groups
 * are dropped; null when nothing is left.
 */
export function parseFingering(value: string | null): FingeringKey[][] | null {
  if (value === null) {
    return null;
  }
  const groups = groupsOf(value)
    .map((group) => group.flatMap((key) => (key in KEYS ? [KEYS[key]] : [])))
    .filter((group) => group.length > 0);
  return groups.length === 0 ? null : groups;
}

/** A warning for a `fingering` value with unknown keys or empty groups. */
export function fingeringWarning(value: string | null): string | null {
  if (value === null) {
    return null;
  }
  const groups = groupsOf(value);
  const unknown = groups.flat().filter((key) => !(key in KEYS));
  const problems = [
    ...(unknown.length > 0
      ? [`ignoring ${unknown.map((key) => `"${key}"`).join(', ')}`]
      : []),
    ...(groups.some((group) => group.length === 0)
      ? ['ignoring an empty group']
      : []),
  ];
  return problems.length === 0
    ? null
    : `fingering: ${problems.join(
        '; '
      )}; write keys as o, x or h, comma-separated, with | between groups.`;
}

export type FingeringLayout = {
  width: number;
  height: number;
  /** Each key's centre, from the diagram's top-left. */
  keys: { key: FingeringKey; cx: number; cy: number }[];
  /** The rule between each two groups, from the diagram's top-left. */
  rules: { x1: number; y1: number; x2: number; y2: number }[];
};

/**
 * A fingering diagram: keys in a column (or a row), a short rule across the
 * line between groups.
 */
export function fingeringLayout(
  groups: readonly (readonly FingeringKey[])[],
  direction: FingeringDirection
): FingeringLayout {
  const across = Math.max(FINGERING_KEY_DIAMETER_PX, FINGERING_RULE_LENGTH_PX);
  const middle = across / 2;
  const keys: { key: FingeringKey; along: number }[] = [];
  const rules: number[] = [];
  let along = 0;
  groups.forEach((group, g) => {
    if (g > 0) {
      along += FINGERING_RULE_GAP_PX;
      rules.push(along);
      along += FINGERING_RULE_GAP_PX;
    }
    group.forEach((key, k) => {
      if (k > 0) {
        along += FINGERING_KEY_GAP_PX;
      }
      keys.push({ key, along: along + FINGERING_KEY_DIAMETER_PX / 2 });
      along += FINGERING_KEY_DIAMETER_PX;
    });
  });
  const halfRule = FINGERING_RULE_LENGTH_PX / 2;
  return direction === 'vertical'
    ? {
        width: across,
        height: along,
        keys: keys.map(({ key, along: y }) => ({ key, cx: middle, cy: y })),
        rules: rules.map((y) => ({
          x1: middle - halfRule,
          y1: y,
          x2: middle + halfRule,
          y2: y,
        })),
      }
    : {
        width: along,
        height: across,
        keys: keys.map(({ key, along: x }) => ({ key, cx: x, cy: middle })),
        rules: rules.map((x) => ({
          x1: x,
          y1: middle - halfRule,
          x2: x,
          y2: middle + halfRule,
        })),
      };
}

/** A `fingering-ref` with something to show, else null. */
export const parseFingeringRef = (value: string | null): string | null => {
  const label = value?.trim() ?? '';
  return label === '' ? null : label;
};

/**
 * Size (px) of a fingering reference's frame: a circle round a short label,
 * an ellipse round a longer one.
 */
export function fingeringRefSizePx(label: string): {
  width: number;
  height: number;
} {
  const height = TECHNIQUE_LABEL_FONT_SIZE_PX + 2 * FINGERING_REF_PADDING_PX;
  return {
    width: Math.max(
      height,
      estimateTextWidthPx(label, TECHNIQUE_LABEL_FONT_SIZE_PX) +
        2 * FINGERING_REF_PADDING_PX
    ),
    height,
  };
}
