import {
  accidentalSymbolHeight,
  accidentalSymbolWidth,
} from '../../rules/accidentalRules';
import type { HarmonicSeriesLabelParts } from '../../rules/harmonicSeriesRules';
import { estimateTextWidthPx } from '../../rules/techniqueTextRules';
import type { AccidentalType } from '../../types/theory';
import { SVG_NS } from '../consts';
import {
  HARMONIC_SERIES_ACCIDENTAL_GAP_PX,
  HARMONIC_SERIES_ACCIDENTAL_HEIGHT_PX,
  HARMONIC_SERIES_DASH_PX,
  HARMONIC_SERIES_GAP_PX,
  HARMONIC_SERIES_HOOK_PX,
  STAFF_LINE_THICKNESS_PX,
  TECHNIQUE_LABEL_FONT_SIZE_PX,
} from '../notationDimensions';
import { createAccidentalSvg } from './accidental';

const textWidth = (text: string): number =>
  text === '' ? 0 : estimateTextWidthPx(text, TECHNIQUE_LABEL_FONT_SIZE_PX);

function accidentalWidthPx(accidental: AccidentalType): number {
  return (
    (accidentalSymbolWidth(accidental) * HARMONIC_SERIES_ACCIDENTAL_HEIGHT_PX) /
    accidentalSymbolHeight(accidental)
  );
}

/** Estimated width (px) of a harmonic-series label. */
export function harmonicSeriesLabelWidthPx({
  before,
  accidental,
  after,
}: HarmonicSeriesLabelParts): number {
  return (
    textWidth(before) +
    (accidental === null
      ? 0
      : HARMONIC_SERIES_ACCIDENTAL_GAP_PX * (after === '' ? 2 : 1) +
        accidentalWidthPx(accidental)) +
    textWidth(after)
  );
}

function createText(x: number, baselineY: number, content: string) {
  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', `${x}`);
  text.setAttribute('y', `${baselineY}`);
  text.setAttribute('text-anchor', 'start');
  text.setAttribute('font-family', 'serif');
  text.setAttribute('font-size', `${TECHNIQUE_LABEL_FONT_SIZE_PX}`);
  text.setAttribute('fill', 'currentColor');
  text.textContent = content;
  return text;
}

/**
 * A harmonic-series label from leftX on baselineY: upright serif, a pitch
 * letter's accidental a small glyph standing on the baseline.
 */
export function createHarmonicSeriesLabel(
  leftX: number,
  baselineY: number,
  parts: HarmonicSeriesLabelParts
): SVGGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.classList.add('harmonic-series-label');
  group.appendChild(createText(leftX, baselineY, parts.before));
  let x = leftX + textWidth(parts.before);
  if (parts.accidental !== null) {
    x += HARMONIC_SERIES_ACCIDENTAL_GAP_PX;
    const width = accidentalWidthPx(parts.accidental);
    const glyph = createAccidentalSvg(parts.accidental);
    glyph.classList.add('harmonic-series-accidental');
    glyph.setAttribute('x', `${x}`);
    glyph.setAttribute(
      'y',
      `${baselineY - HARMONIC_SERIES_ACCIDENTAL_HEIGHT_PX}`
    );
    glyph.setAttribute('width', `${width}`);
    glyph.setAttribute('height', `${HARMONIC_SERIES_ACCIDENTAL_HEIGHT_PX}`);
    group.appendChild(glyph);
    // A closing bracket stands against the accidental.
    x += width + (parts.after === '' ? HARMONIC_SERIES_ACCIDENTAL_GAP_PX : 0);
  }
  if (parts.after !== '') {
    group.appendChild(createText(x, baselineY, parts.after));
  }
  return group;
}

/**
 * The gap (px) that fits whole dashes into `length`, given whether it starts
 * or ends at a gap's middle (over a barline) or before a hook's dash; null
 * with no room for a dash.
 */
export function fitDashGap(
  length: number,
  halfGapsAtEnds: number
): { gap: number; dashes: number } | null {
  const ends = halfGapsAtEnds / 2;
  let dashes = Math.max(
    1,
    Math.round(
      (length + HARMONIC_SERIES_GAP_PX * (1 - ends)) /
        (HARMONIC_SERIES_DASH_PX + HARMONIC_SERIES_GAP_PX)
    )
  );
  while (dashes > 1 && length - dashes * HARMONIC_SERIES_DASH_PX < 0) {
    dashes--;
  }
  const gapFor = (count: number): number => {
    const spaces = count - 1 + ends;
    return spaces > 0
      ? Math.max(0, length - count * HARMONIC_SERIES_DASH_PX) / spaces
      : 0;
  };
  // A gap under half the usual reads as a longer dash.
  while (
    dashes > 0 &&
    dashes - 1 + ends > 0 &&
    gapFor(dashes) < HARMONIC_SERIES_GAP_PX / 2
  ) {
    dashes--;
  }
  return dashes === 0 ? null : { gap: gapFor(dashes), dashes };
}

/**
 * A dashed harmonic-series line at `y`, its gaps stretched a little to fit
 * whole dashes. With a hook, its last dash turns down at x2, solid. Over a
 * barline the dashes keep step: a line running in from one (`fromEdge`)
 * starts half a gap in, and one running on past one ends half a gap short.
 */
export function createHarmonicSeriesLineSvg(
  x1: number,
  x2: number,
  y: number,
  hook: boolean,
  fromEdge = false
): SVGGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.classList.add('harmonic-series-line');
  const path = (d: string) => {
    const element = document.createElementNS(SVG_NS, 'path');
    element.setAttribute('d', d);
    element.setAttribute('stroke', 'currentColor');
    element.setAttribute('stroke-width', `${STAFF_LINE_THICKNESS_PX}`);
    element.setAttribute('fill', 'none');
    group.appendChild(element);
    return element;
  };
  const hookStart = hook ? Math.max(x1, x2 - HARMONIC_SERIES_DASH_PX) : x2;
  const fit = fitDashGap(hookStart - x1, (fromEdge ? 1 : 0) + (hook ? 2 : 1));
  if (fit !== null) {
    const dashed = path(`M ${x1} ${y} H ${hookStart}`);
    dashed.setAttribute(
      'stroke-dasharray',
      `${HARMONIC_SERIES_DASH_PX} ${fit.gap}`
    );
    if (fromEdge) {
      dashed.setAttribute(
        'stroke-dashoffset',
        `${HARMONIC_SERIES_DASH_PX + fit.gap / 2}`
      );
    }
  }
  if (hook) {
    path(`M ${hookStart} ${y} H ${x2} V ${y + HARMONIC_SERIES_HOOK_PX}`);
  }
  return group;
}
