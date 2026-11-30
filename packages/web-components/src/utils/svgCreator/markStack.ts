import {
  aboveMarkHeightsPx,
  stackCenterOffsets,
  stackHeightPx,
  type ArticulationSplit,
  type NoteMarks,
} from '../../rules/markStackRules';
import { SVG_NS } from '../consts';
import { SIGN_GAP_PX } from '../notationDimensions';
import {
  articulationRowsHeight,
  createArticulationRowsAbove,
} from './articulations';
import { createFingeringRefSvg, createFingeringSvg } from './fingering';
import { createSignGlyph } from './signs';

/**
 * The parts of an articulation a note's stack draws (see
 * `splitArticulationForSigns`), at `scale`, with `unitPx` the px size of one
 * 600-unit coordinate. `fermataBottomY` places the fermata (px); null puts it
 * a gap above the stack.
 */
export type StackedArticulation = {
  split: ArticulationSplit;
  scale: number;
  unitPx: number;
  fermataBottomY: number | null;
};

/** Height (px) of the stress marks a stack draws outside its signs. */
export const outsideArticulationHeightPx = (
  stacked: Pick<StackedArticulation, 'split' | 'scale' | 'unitPx'>
): number =>
  articulationRowsHeight(
    stacked.split.outside.articulation,
    stacked.split.outside.stress,
    stacked.scale
  ) * stacked.unitPx;

/** Height (px) of a fermata on top of a stack; 0 with none. */
export const stackedFermataHeightPx = (
  stacked: Pick<StackedArticulation, 'split' | 'scale' | 'unitPx'>
): number =>
  stacked.split.fermata
    ? articulationRowsHeight('fermata', null, stacked.scale) * stacked.unitPx
    : 0;

/**
 * Draws a note's marks centred on `centerX`: its signs, the stress marks
 * outside them, a diagram above and its fingering reference stacked up from
 * `aboveBottomY`, a fermata on top, and a diagram below hanging from
 * `belowTopY`. Returns how far they reach.
 */
export function appendNoteMarks(
  svg: SVGElement,
  marks: NoteMarks,
  centerX: number,
  aboveBottomY: number,
  belowTopY: number,
  stacked: StackedArticulation | null = null
): { topY: number | null; bottomY: number | null } {
  const outsideHeight =
    stacked === null ? 0 : outsideArticulationHeightPx(stacked);
  const heights = aboveMarkHeightsPx(marks, outsideHeight);
  const centers = stackCenterOffsets(heights).map(
    (offset) => aboveBottomY - offset
  );
  let item = 0;
  if (marks.signs.length > 0) {
    const signs = document.createElementNS(SVG_NS, 'g');
    signs.classList.add('signs');
    for (const sign of marks.signs) {
      signs.appendChild(createSignGlyph(sign, centerX, centers[item++]));
    }
    svg.appendChild(signs);
  }
  if (stacked !== null && outsideHeight > 0) {
    const rows = createArticulationRowsAbove({
      ...stacked.split.outside,
      centerX,
      bottomY: centers[item] + outsideHeight / 2,
      scale: stacked.scale,
      unitPx: stacked.unitPx,
      className: 'articulations-outside',
    });
    item++;
    if (rows !== null) {
      svg.appendChild(rows);
    }
  }
  if (marks.fingering !== null && !marks.fingeringBelow) {
    const { width, height } = marks.fingering;
    svg.appendChild(
      createFingeringSvg(
        marks.fingering,
        centerX - width / 2,
        centers[item++] - height / 2
      )
    );
  }
  if (marks.fingeringRef !== null) {
    svg.appendChild(
      createFingeringRefSvg(marks.fingeringRef, centerX, centers[item++])
    );
  }
  let topY: number | null =
    heights.length === 0 ? null : aboveBottomY - stackHeightPx(heights);
  if (stacked !== null && stacked.split.fermata) {
    const bottomY =
      stacked.fermataBottomY ?? (topY ?? aboveBottomY) - SIGN_GAP_PX;
    const fermata = createArticulationRowsAbove({
      articulation: 'fermata',
      stress: null,
      centerX,
      bottomY,
      scale: stacked.scale,
      unitPx: stacked.unitPx,
      className: 'fermata-outside',
    });
    if (fermata !== null) {
      svg.appendChild(fermata);
      topY = Math.min(
        topY ?? bottomY,
        bottomY - stackedFermataHeightPx(stacked)
      );
    }
  }
  let bottomY: number | null = null;
  if (marks.fingering !== null && marks.fingeringBelow) {
    svg.appendChild(
      createFingeringSvg(
        marks.fingering,
        centerX - marks.fingering.width / 2,
        belowTopY
      )
    );
    bottomY = belowTopY + marks.fingering.height;
  }
  svg.setAttribute('overflow', 'visible');
  return { topY, bottomY };
}
