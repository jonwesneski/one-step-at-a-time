import type {
  FingeringDirection,
  NoteSign,
  TextPlacement,
} from '../types/theory';
import {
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
import { signHeightPx } from './signRules';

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
  fingering: FingeringLayout | null;
  fingeringBelow: boolean;
  fingeringRef: string | null;
};

/** A note's marks from its attributes, or null with none. */
export function resolveNoteMarks(input: {
  sign: readonly NoteSign[] | null;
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
    fingering:
      keys === null ? null : fingeringLayout(keys, input.fingeringDirection),
    fingeringBelow: input.fingeringPlacement === 'below',
    fingeringRef,
  };
}

/**
 * The items above a note, nearest it first: its signs, then a fingering
 * diagram, then the circled fingering reference.
 */
export function aboveMarkHeightsPx(marks: NoteMarks): number[] {
  return [
    ...marks.signs.map(signHeightPx),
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

/** Width (px) of a note's widest mark, centred on its head. */
export const marksWidthPx = (marks: NoteMarks): number =>
  Math.max(
    0,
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
 * SIGN_LEVEL_TOLERANCE_PX of the next moves out to its outermost.
 */
export function levelStackRows(
  edges: readonly (number | null)[],
  above: boolean
): (number | null)[] {
  const levelled = [...edges];
  let start = 0;
  while (start < levelled.length) {
    if (edges[start] === null) {
      start++;
      continue;
    }
    let end = start;
    while (
      end + 1 < edges.length &&
      edges[end + 1] !== null &&
      Math.abs((edges[end + 1] as number) - (edges[end] as number)) <
        SIGN_LEVEL_TOLERANCE_PX
    ) {
      end++;
    }
    const run = edges.slice(start, end + 1) as number[];
    const outermost = above ? Math.min(...run) : Math.max(...run);
    for (let index = start; index <= end; index++) {
      levelled[index] = outermost;
    }
    start = end + 1;
  }
  return levelled;
}
