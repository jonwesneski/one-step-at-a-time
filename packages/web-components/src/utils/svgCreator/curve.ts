import {
  cubicSlurControlPoints,
  quadraticAsCubic,
  taperedCurveEdges,
} from '../../rules/connectorPlacementRules';
import { SVG_NS } from '../consts';
import {
  CONNECTOR_LABEL_CHAR_WIDTH_PX,
  CURVE_END_THICKNESS_PX,
  CURVE_FULL_TAPER_LENGTH_PX,
  CURVE_LINE_STROKE_PX,
  CURVE_MID_THICKNESS_PX,
  STAFF_LINE_SPACING,
  TIE_DASH_GAP_PX,
  TIE_DASH_PX,
} from '../notationDimensions';

export type CurveBulge = 'above' | 'below';
export type CurveStyle = 'smooth' | 'straight';

export type CurveProps = {
  from: { x: number; y: number };
  to: { x: number; y: number };
  bulge: CurveBulge;
  label?: string;
  style?: CurveStyle;
  nestingLevel?: number;
  // Overrides the default bulge height (plus any nestingLevel step) — for
  // callers whose endpoints are pushed unusually far apart on the bulge
  // side (e.g. to clear an accidental), so the control point still sits
  // outside both endpoints instead of the fixed default undershooting.
  bulgeHeight?: number;
  // Draws a cubic instead, with control points at 1/3 and 2/3 of the chord
  // raised toward `bulge` by these heights (see
  // rules/connectorPlacementRules.ts#cubicSlurControlPoints). Overrides
  // bulgeHeight/nestingLevel.
  controlHeights?: readonly [number, number];
  // Draws the curve as a dotted line (a dotted tie or slur).
  dotted?: boolean;
};

export const DEFAULT_BULGE_HEIGHT = STAFF_LINE_SPACING * 0.9;
export const BULGE_STEP_PX = STAFF_LINE_SPACING * 1.1;
const LABEL_FONT_SIZE = STAFF_LINE_SPACING * 1.1;
// How far a line's label reaches past the line's own clearance: its baseline's
// distance and its ascent.
const LINE_LABEL_REACH_PX = LABEL_FONT_SIZE * 1.65;

const CURVE_TAPER = {
  endThickness: CURVE_END_THICKNESS_PX,
  midThickness: CURVE_MID_THICKNESS_PX,
  fullLength: CURVE_FULL_TAPER_LENGTH_PX,
};

const strokeAsLine = (path: SVGPathElement): void => {
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', `${CURVE_LINE_STROKE_PX}`);
  path.setAttribute('stroke-linecap', 'round');
};

/**
 * A tie or slur, a hammer-on or pull-off: a tapered arc, thin at its ends and
 * thickest in the middle (`.connector-ink`), round the curve's own line
 * (`.connector-spine`, undrawn, first in the group), which callers read for
 * the curve's geometry. A `straight` line, and a dotted curve, is a line of
 * even weight.
 */
export const createCurveSvg = ({
  from,
  to,
  bulge,
  label,
  style = 'smooth',
  nestingLevel = 0,
  bulgeHeight,
  controlHeights,
  dotted = false,
}: CurveProps): SVGGElement => {
  const group = document.createElementNS(SVG_NS, 'g');
  group.classList.add('connector');

  // Callers pass the full span including row edges for cross-row splits,
  // so from/to are used directly.
  const startX = from.x;
  const startY = from.y;
  const endX = to.x;
  const endY = to.y;

  const path = document.createElementNS(SVG_NS, 'path');
  path.classList.add('connector-spine');
  const bulgeSign = bulge === 'above' ? -1 : 1;
  const effectiveBulgeHeight =
    bulgeHeight ?? DEFAULT_BULGE_HEIGHT + nestingLevel * BULGE_STEP_PX;
  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2 + bulgeSign * effectiveBulgeHeight;

  if (style === 'straight') {
    path.setAttribute('d', `M ${startX} ${startY} L ${endX} ${endY}`);
    strokeAsLine(path);
    group.appendChild(path);
  } else {
    const [c1, c2] = controlHeights
      ? cubicSlurControlPoints(from, to, bulge, controlHeights)
      : quadraticAsCubic(from, { x: midX, y: midY }, to);
    path.setAttribute(
      'd',
      controlHeights
        ? `M ${startX} ${startY} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${endX} ${endY}`
        : `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`
    );
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'none');
    group.appendChild(path);
    group.appendChild(createTaperedInk(from, c1, c2, to));
  }

  if (label) {
    group.appendChild(
      style === 'straight'
        ? createLineLabel({ from, to, label, side: bulge })
        : createLabelText(label, midX, midY + bulgeSign * LABEL_FONT_SIZE * 0.6)
    );
  }

  if (dotted) {
    setCurveDotted(group);
  }

  return group;
};

function createTaperedInk(
  from: { x: number; y: number },
  c1: { x: number; y: number },
  c2: { x: number; y: number },
  to: { x: number; y: number }
): SVGPathElement {
  const { outer, inner } = taperedCurveEdges(from, c1, c2, to, CURVE_TAPER);
  const ink = document.createElementNS(SVG_NS, 'path');
  ink.classList.add('connector-ink');
  ink.setAttribute(
    'd',
    `M ${from.x} ${from.y} ` +
      `C ${outer[0].x} ${outer[0].y} ${outer[1].x} ${outer[1].y} ${to.x} ${to.y} ` +
      `C ${inner[1].x} ${inner[1].y} ${inner[0].x} ${inner[0].y} ${from.x} ${from.y} Z`
  );
  ink.setAttribute('fill', 'currentColor');
  // The stroke rounds the ends off at the end thickness.
  ink.setAttribute('stroke', 'currentColor');
  ink.setAttribute('stroke-width', `${CURVE_END_THICKNESS_PX}`);
  ink.setAttribute('stroke-linejoin', 'round');
  return ink;
}

function createLabelText(label: string, x: number, y: number): SVGTextElement {
  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', `${x}`);
  text.setAttribute('y', `${y}`);
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('font-size', `${LABEL_FONT_SIZE}`);
  text.setAttribute('font-style', 'italic');
  text.setAttribute('fill', 'currentColor');
  text.textContent = label;
  return text;
}

/**
 * A label beside a straight line's middle. A steep line rises or falls under
 * the label's width, so it keeps off the line at both of its own edges, as far
 * as the line reaches.
 */
export function createLineLabel({
  from,
  to,
  label,
  side,
  clearance = 0,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  label: string;
  side: CurveBulge;
  /** How far the drawn line leaves the straight one. */
  clearance?: number;
}): SVGTextElement {
  const span = to.x - from.x;
  const slope = span === 0 ? 0 : (to.y - from.y) / span;
  const halfWidth = Math.min(
    (label.length * CONNECTOR_LABEL_CHAR_WIDTH_PX) / 2,
    Math.abs(span) / 2
  );
  const sign = side === 'above' ? -1 : 1;
  const nearestY =
    (from.y + to.y) / 2 + sign * (Math.abs(slope) * halfWidth + clearance);
  return createLabelText(
    label,
    (from.x + to.x) / 2,
    nearestY + sign * LABEL_FONT_SIZE * 0.9
  );
}

/** The box over a line's label (see createLineLabel), above the line. */
export function lineLabelBox(
  from: { x: number; y: number },
  to: { x: number; y: number },
  label: string,
  clearance: number
): { left: number; right: number; top: number } {
  const span = to.x - from.x;
  const slope = span === 0 ? 0 : (to.y - from.y) / span;
  const halfText = (label.length * CONNECTOR_LABEL_CHAR_WIDTH_PX) / 2;
  const midX = (from.x + to.x) / 2;
  return {
    left: midX - halfText,
    right: midX + halfText,
    top:
      (from.y + to.y) / 2 -
      Math.abs(slope) * Math.min(halfText, Math.abs(span) / 2) -
      clearance -
      LINE_LABEL_REACH_PX,
  };
}

/**
 * Redraws an already built curve as a dotted line of even weight: dashes of a
 * tapered shape wouldn't read.
 */
export function setCurveDotted(curve: SVGGElement): void {
  curve.querySelectorAll('.connector-ink').forEach((ink) => ink.remove());
  for (const path of Array.from(curve.querySelectorAll('path'))) {
    path.classList.add('dotted');
    strokeAsLine(path);
    path.setAttribute('stroke-dasharray', `${TIE_DASH_PX} ${TIE_DASH_GAP_PX}`);
  }
}

export type OpenTieProps = {
  anchor: { x: number; y: number };
  /** +1 draws forward in time (right); -1 draws back toward the source. */
  direction: 1 | -1;
  length: number;
  bulge: CurveBulge;
  label?: string;
};

/**
 * A tie that starts (or ends) at a notehead and curves out into empty space —
 * one half of a divided tie, or a laissez-vibrer tie. Built as a short
 * `createCurveSvg` with a flattened bulge.
 */
export const createOpenTieSvg = ({
  anchor,
  direction,
  length,
  bulge,
  label,
}: OpenTieProps): SVGGElement =>
  createCurveSvg({
    from: { x: anchor.x, y: anchor.y },
    to: { x: anchor.x + direction * length, y: anchor.y },
    bulge,
    bulgeHeight: DEFAULT_BULGE_HEIGHT * 0.6,
    label,
  });
