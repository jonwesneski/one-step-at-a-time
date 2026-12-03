import type { MarkPlacement } from '../types/elements';
import type {
  ArticulationType,
  FingeringDirection,
  NoteSign,
  SignDirection,
  StressType,
  TextPlacement,
} from '../types/theory';
import {
  CURVE_MID_THICKNESS_PX,
  SIGN_GAP_PX,
  SIGN_LEVEL_TOLERANCE_PX,
  SIGN_STAFF_CLEARANCE_PX,
} from '../utils/notationDimensions';
import {
  fingeringLayout,
  fingeringRefSizePx,
  parseFingering,
  parseFingeringRef,
  type FingeringLayout,
} from './fingeringRules';
import { horizontalSignLayout, signHeightPx, signWidthPx } from './signRules';

// The marks a note stacks outside its ink, away from the stave: its signs,
// a fingering diagram and a fingering reference. Each item is a height; a gap
// of SIGN_GAP_PX separates neighbours.

/** Centre offsets (px, outward from the stack's inner edge) of each item. */
export function stackCenterOffsets(heights: readonly number[]): number[] {
  const offsets: number[] = [];
  let edge = 0;
  for (const height of heights) {
    offsets.push(edge + height / 2);
    edge += height + SIGN_GAP_PX;
  }
  return offsets;
}

/** Height (px) of a stack. */
export const stackHeightPx = (heights: readonly number[]): number =>
  heights.length === 0
    ? 0
    : heights.reduce((sum, height) => sum + height, 0) +
      (heights.length - 1) * SIGN_GAP_PX;

/** What a note stacks outside its ink. */
export type NoteMarks = {
  signs: readonly NoteSign[];
  /** The signs side by side in one row (`sign-direction="horizontal"`). */
  signsHorizontal: boolean;
  fingering: FingeringLayout | null;
  fingeringBelow: boolean;
  fingeringRef: string | null;
};

/** A note's marks from its attributes, or null with none. */
export function resolveNoteMarks(input: {
  sign: readonly NoteSign[] | null;
  signDirection?: SignDirection;
  fingering: string | null;
  fingeringDirection: FingeringDirection;
  fingeringPlacement: TextPlacement;
  fingeringRef: string | null;
}): NoteMarks | null {
  const keys = parseFingering(input.fingering);
  const fingeringRef = parseFingeringRef(input.fingeringRef);
  if (input.sign === null && keys === null && fingeringRef === null) {
    return null;
  }
  return {
    signs: input.sign ?? [],
    signsHorizontal: input.signDirection === 'horizontal',
    fingering:
      keys === null ? null : fingeringLayout(keys, input.fingeringDirection),
    fingeringBelow: input.fingeringPlacement === 'below',
    fingeringRef,
  };
}

/** Heights (px) of a note's signs as stack items: one row when side by side. */
export const signItemHeightsPx = (marks: NoteMarks): number[] =>
  marks.signs.length === 0
    ? []
    : marks.signsHorizontal
    ? [Math.max(...marks.signs.map(signHeightPx))]
    : marks.signs.map(signHeightPx);

/**
 * Where a note's signs sit, given its stack's inner edge (`bottomY`) and the
 * head's centre: the whole block's edges, the bottom sign (the first in a
 * row) and the top one (the last), and the block's middle. Null without
 * signs.
 */
export type SignBlock = {
  left: number;
  right: number;
  bottom: { left: number; centerY: number };
  top: { right: number; centerY: number };
  middleY: number;
  /** Each sign's centre, in list order. */
  centers: { x: number; y: number }[];
};

export function signBlock(
  marks: NoteMarks,
  centerX: number,
  bottomY: number
): SignBlock | null {
  const { signs } = marks;
  if (signs.length === 0) {
    return null;
  }
  if (marks.signsHorizontal) {
    const { width, centersX } = horizontalSignLayout(signs);
    const centerY = bottomY - signItemHeightsPx(marks)[0] / 2;
    const left = centerX - width / 2;
    const right = centerX + width / 2;
    return {
      left,
      right,
      bottom: { left, centerY },
      top: { right, centerY },
      middleY: centerY,
      centers: centersX.map((x) => ({ x: centerX + x, y: centerY })),
    };
  }
  const heights = signs.map(signHeightPx);
  const centers = stackCenterOffsets(heights).map((offset, k) => ({
    x: centerX,
    y: bottomY - offset,
    half: signWidthPx(signs[k]) / 2,
  }));
  const half = Math.max(...centers.map((center) => center.half));
  const first = centers[0];
  const last = centers[centers.length - 1];
  return {
    left: centerX - half,
    right: centerX + half,
    bottom: { left: centerX - first.half, centerY: first.y },
    top: { right: centerX + last.half, centerY: last.y },
    middleY: bottomY - stackHeightPx(heights) / 2,
    centers: centers.map(({ x, y }) => ({ x, y })),
  };
}

/**
 * As signBlock, for signs stacked downward from `topY` under a rhythm line's
 * heads: the first in the list nearest the heads (`bottom`, which arrows
 * meet) and the last farthest (`top`, which a passage line holds).
 */
export function signBlockBelow(
  marks: NoteMarks,
  centerX: number,
  topY: number
): SignBlock | null {
  const above = signBlock(marks, centerX, 0);
  if (above === null) {
    return null;
  }
  const height = stackHeightPx(signItemHeightsPx(marks));
  const flip = (y: number) => topY - y;
  return {
    left: above.left,
    right: above.right,
    bottom: { left: above.bottom.left, centerY: flip(above.bottom.centerY) },
    top: { right: above.top.right, centerY: flip(above.top.centerY) },
    middleY: topY + height / 2,
    centers: above.centers.map(({ x, y }) => ({ x, y: flip(y) })),
  };
}

/**
 * The items above a note, nearest it first: its signs, then the stress marks
 * moved outside them (`outsideHeightPx`, 0 with none), then a fingering
 * diagram, then the circled fingering reference.
 */
export function aboveMarkHeightsPx(
  marks: NoteMarks,
  outsideHeightPx = 0
): number[] {
  return [
    ...signItemHeightsPx(marks),
    ...(outsideHeightPx > 0 ? [outsideHeightPx] : []),
    ...(marks.fingering === null || marks.fingeringBelow
      ? []
      : [marks.fingering.height]),
    ...(marks.fingeringRef === null
      ? []
      : [fingeringRefSizePx(marks.fingeringRef).height]),
  ];
}

/** Height (px) of the diagram below a note; 0 with none. */
export const belowMarksHeightPx = (marks: NoteMarks): number =>
  marks.fingering !== null && marks.fingeringBelow ? marks.fingering.height : 0;

/** An articulation and stress, either of which may be absent. */
export type ArticulationPart = {
  articulation: ArticulationType | null;
  stress: StressType | null;
};

/**
 * Where an articulation above the head goes beside a note's marks: length
 * marks stay `inside`, nearest the head; accents, marcatos and stress marks go
 * `outside` the signs; a fermata goes on top of everything.
 */
export type ArticulationSplit = {
  inside: ArticulationPart;
  outside: ArticulationPart;
  fermata: boolean;
};

const ACCENT_PREFIXES = ['accent', 'marcato'] as const;

/**
 * Splits an articulation drawn above the head (`articulationAbove`) around the
 * note's marks. Stress marks leave only for signs; a fermata leaves for any
 * stack above. Below the head, or with nothing to stand outside, it stays
 * whole.
 */
export function splitArticulationForSigns({
  articulation,
  stress,
  marks,
  articulationAbove,
}: ArticulationPart & {
  marks: NoteMarks | null;
  articulationAbove: boolean;
}): ArticulationSplit {
  const whole: ArticulationSplit = {
    inside: { articulation, stress },
    outside: { articulation: null, stress: null },
    fermata: false,
  };
  if (!articulationAbove || marks === null) {
    return whole;
  }
  const hasSigns = marks.signs.length > 0;
  const hasStack = aboveMarkHeightsPx(marks).length > 0;
  const accent =
    ACCENT_PREFIXES.find(
      (prefix) =>
        articulation === prefix || articulation?.startsWith(`${prefix}-`)
    ) ?? null;
  const rest =
    articulation === null
      ? null
      : accent === null
      ? articulation
      : articulation.slice(accent.length + 1) || null;
  const fermata = hasStack && rest === 'fermata';
  const accentOutside = hasSigns && accent !== null;
  const length = fermata ? null : rest;
  const insideAccent = accentOutside ? null : accent;
  const inside =
    insideAccent !== null && length !== null
      ? `${insideAccent}-${length}`
      : insideAccent ?? length;
  return {
    inside: {
      articulation: inside as ArticulationType | null,
      stress: hasSigns ? null : stress,
    },
    outside: {
      articulation: accentOutside ? accent : null,
      stress: hasSigns ? stress : null,
    },
    fermata,
  };
}

/**
 * Y of a fermata's bottom edge over a note's marks (Y grows downward): a gap
 * above the stack's top and above every slur's spine there (`slurYs`, each
 * already the curve's highest point across the fermata's width).
 */
export const fermataBottomY = (
  stackTopY: number,
  slurYs: readonly number[]
): number =>
  Math.min(
    stackTopY - SIGN_GAP_PX,
    ...slurYs.map((y) => y - CURVE_MID_THICKNESS_PX / 2 - SIGN_GAP_PX)
  );

export const markPlacementEquals = (
  a: MarkPlacement,
  b: MarkPlacement
): boolean =>
  a.aboveBottomY === b.aboveBottomY &&
  a.articulationLiftPx === b.articulationLiftPx &&
  a.belowTopY === b.belowTopY &&
  a.fermataBottomY === b.fermataBottomY;

/** Width (px) of a note's widest mark, centred on its head. */
export const marksWidthPx = (marks: NoteMarks): number =>
  Math.max(
    0,
    marks.signsHorizontal ? horizontalSignLayout(marks.signs).width : 0,
    marks.fingering?.width ?? 0,
    marks.fingeringRef === null
      ? 0
      : fingeringRefSizePx(marks.fingeringRef).width
  );

export type AboveStackInput = {
  /** Topmost Y of the note's own ink: its head, or its stem, beam and tremolo. */
  inkTopY: number;
  /** An articulation drawn above the head (stem down), or null. */
  articulation: { topY: number; bottomY: number } | null;
  staffTopLineY: number;
};

export type AboveStackPlacement = {
  /** Y of the stack's bottom edge. */
  bottomY: number;
  /** How far (px) an articulation above the head moves up to stand under the stack. */
  articulationLiftPx: number;
};

/**
 * Where a note's marks above go (Y grows downward): above its ink and above
 * the stave. An articulation above the head stays nearest the note and, when
 * the stack must clear the stave, moves out with it (`±`, a tenuto under a
 * plus).
 */
export function aboveStackPlacement({
  inkTopY,
  articulation,
  staffTopLineY,
}: AboveStackInput): AboveStackPlacement {
  const aboveStave = staffTopLineY - SIGN_STAFF_CLEARANCE_PX;
  if (articulation === null) {
    return {
      bottomY: Math.min(inkTopY - SIGN_GAP_PX, aboveStave),
      articulationLiftPx: 0,
    };
  }
  const articulationLiftPx = Math.max(0, articulation.bottomY - aboveStave);
  return {
    bottomY:
      Math.min(articulation.topY - articulationLiftPx, inkTopY) - SIGN_GAP_PX,
    articulationLiftPx,
  };
}

/** Y of the top edge of a note's marks below: under its ink and the stave. */
export const belowStackTopY = (input: {
  inkBottomY: number;
  staffBottomLineY: number;
}): number =>
  Math.max(
    input.inkBottomY + SIGN_GAP_PX,
    input.staffBottomLineY + SIGN_STAFF_CLEARANCE_PX
  );

/**
 * Lines up the stacks of neighbouring notes: each run of consecutive entries
 * with a stack (null breaks a run) whose inner edges lie within
 * SIGN_LEVEL_TOLERANCE_PX of the next moves out to its outermost. Each
 * `links` pair (two entries joined by a sign arrow) is one row whatever lies
 * between or however far apart they are.
 */
export function levelStackRows(
  edges: readonly (number | null)[],
  above: boolean,
  links: readonly (readonly [number, number])[] = []
): (number | null)[] {
  const group = edges.map((_, i) => i);
  const find = (i: number): number => {
    while (group[i] !== i) {
      group[i] = group[group[i]];
      i = group[i];
    }
    return i;
  };
  const join = (a: number, b: number): void => {
    group[find(a)] = find(b);
  };
  for (let i = 0; i + 1 < edges.length; i++) {
    const a = edges[i];
    const b = edges[i + 1];
    if (a !== null && b !== null && Math.abs(b - a) < SIGN_LEVEL_TOLERANCE_PX) {
      join(i, i + 1);
    }
  }
  for (const [a, b] of links) {
    if (edges[a] != null && edges[b] != null) {
      join(a, b);
    }
  }
  const outermost = new Map<number, number>();
  edges.forEach((edge, i) => {
    if (edge === null) {
      return;
    }
    const root = find(i);
    const current = outermost.get(root);
    outermost.set(
      root,
      current === undefined
        ? edge
        : above
        ? Math.min(current, edge)
        : Math.max(current, edge)
    );
  });
  return edges.map((edge, i) =>
    edge === null ? null : outermost.get(find(i)) ?? edge
  );
}
