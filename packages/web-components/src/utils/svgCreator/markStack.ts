import {
  aboveMarkHeightsPx,
  stackCenterOffsets,
  stackHeightPx,
  type NoteMarks,
} from '../../rules/markStackRules';
import { SVG_NS } from '../consts';
import { createFingeringRefSvg, createFingeringSvg } from './fingering';
import { createSignGlyph } from './signs';

/**
 * Draws a note's marks centred on `centerX`: its signs, a diagram above and
 * its fingering reference stacked up from `aboveBottomY`, and a diagram below
 * hanging from `belowTopY`. Returns how far they reach.
 */
export function appendNoteMarks(
  svg: SVGElement,
  marks: NoteMarks,
  centerX: number,
  aboveBottomY: number,
  belowTopY: number
): { topY: number | null; bottomY: number | null } {
  const heights = aboveMarkHeightsPx(marks);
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
  return {
    topY: heights.length === 0 ? null : aboveBottomY - stackHeightPx(heights),
    bottomY,
  };
}
