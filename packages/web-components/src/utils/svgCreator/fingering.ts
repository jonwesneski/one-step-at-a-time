import {
  fingeringRefSizePx,
  type FingeringLayout,
} from '../../rules/fingeringRules';
import { SVG_NS } from '../consts';
import {
  FINGERING_KEY_DIAMETER_PX,
  SIGN_CIRCLE_STROKE_WIDTH_PX,
  TECHNIQUE_LABEL_FONT_SIZE_PX,
} from '../notationDimensions';
import { circle, halfFilledCircle } from './signs';

/** A fingering diagram with its top-left at (left, top). */
export function createFingeringSvg(
  layout: FingeringLayout,
  left: number,
  top: number
): SVGGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.classList.add('fingering');
  for (const { key, cx, cy } of layout.keys) {
    const x = left + cx;
    const y = top + cy;
    if (key === 'half') {
      group.append(...halfFilledCircle(x, y, FINGERING_KEY_DIAMETER_PX));
    } else {
      group.appendChild(
        circle(x, y, key === 'closed', FINGERING_KEY_DIAMETER_PX)
      );
    }
  }
  for (const rule of layout.rules) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', `${left + rule.x1}`);
    line.setAttribute('y1', `${top + rule.y1}`);
    line.setAttribute('x2', `${left + rule.x2}`);
    line.setAttribute('y2', `${top + rule.y2}`);
    line.setAttribute('stroke', 'currentColor');
    line.setAttribute('stroke-width', `${SIGN_CIRCLE_STROKE_WIDTH_PX}`);
    line.classList.add('fingering-rule');
    group.appendChild(line);
  }
  return group;
}

/** A fingering reference: the label upright in a circle (an ellipse when long), centred on (cx, cy). */
export function createFingeringRefSvg(
  label: string,
  cx: number,
  cy: number
): SVGGElement {
  const { width, height } = fingeringRefSizePx(label);
  const group = document.createElementNS(SVG_NS, 'g');
  group.classList.add('fingering-ref');
  const frame = document.createElementNS(SVG_NS, 'ellipse');
  frame.setAttribute('cx', `${cx}`);
  frame.setAttribute('cy', `${cy}`);
  frame.setAttribute('rx', `${(width - SIGN_CIRCLE_STROKE_WIDTH_PX) / 2}`);
  frame.setAttribute('ry', `${(height - SIGN_CIRCLE_STROKE_WIDTH_PX) / 2}`);
  frame.setAttribute('fill', 'none');
  frame.setAttribute('stroke', 'currentColor');
  frame.setAttribute('stroke-width', `${SIGN_CIRCLE_STROKE_WIDTH_PX}`);
  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', `${cx}`);
  text.setAttribute('y', `${cy}`);
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('dominant-baseline', 'central');
  text.setAttribute('font-family', 'serif');
  text.setAttribute('font-size', `${TECHNIQUE_LABEL_FONT_SIZE_PX}`);
  text.setAttribute('fill', 'currentColor');
  text.textContent = label;
  group.append(frame, text);
  return group;
}
