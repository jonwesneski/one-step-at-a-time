import type { NoteSign } from '../../types/theory';
import { SVG_NS } from '../consts';
import {
  SIGN_CIRCLE_DIAMETER_PX,
  SIGN_CIRCLE_STROKE_WIDTH_PX,
  SIGN_CROSS_SIZE_PX,
  SIGN_CROSS_STROKE_WIDTH_PX,
} from '../notationDimensions';

function line(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  strokeWidth = SIGN_CROSS_STROKE_WIDTH_PX
): SVGLineElement {
  const element = document.createElementNS(SVG_NS, 'line');
  element.setAttribute('x1', `${x1}`);
  element.setAttribute('y1', `${y1}`);
  element.setAttribute('x2', `${x2}`);
  element.setAttribute('y2', `${y2}`);
  element.setAttribute('stroke', 'currentColor');
  element.setAttribute('stroke-width', `${strokeWidth}`);
  return element;
}

export function circle(
  cx: number,
  cy: number,
  filled: boolean,
  diameter = SIGN_CIRCLE_DIAMETER_PX
): SVGCircleElement {
  const element = document.createElementNS(SVG_NS, 'circle');
  element.setAttribute('cx', `${cx}`);
  element.setAttribute('cy', `${cy}`);
  // The stroke is centred on the outline, so the ink keeps the full diameter.
  element.setAttribute('r', `${(diameter - SIGN_CIRCLE_STROKE_WIDTH_PX) / 2}`);
  element.setAttribute('fill', filled ? 'currentColor' : 'none');
  element.setAttribute('stroke', 'currentColor');
  element.setAttribute('stroke-width', `${SIGN_CIRCLE_STROKE_WIDTH_PX}`);
  return element;
}

/** A circle with its right half filled (◑). */
export function halfFilledCircle(
  cx: number,
  cy: number,
  diameter = SIGN_CIRCLE_DIAMETER_PX
): SVGElement[] {
  const radius = diameter / 2;
  const right = document.createElementNS(SVG_NS, 'path');
  right.setAttribute(
    'd',
    `M ${cx} ${cy - radius} A ${radius} ${radius} 0 0 1 ${cx} ${cy + radius} Z`
  );
  right.setAttribute('fill', 'currentColor');
  return [right, circle(cx, cy, false, diameter)];
}

export function createSignGlyph(
  sign: NoteSign,
  cx: number,
  cy: number
): SVGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.classList.add('sign', `sign-${sign}`);
  const half = SIGN_CROSS_SIZE_PX / 2;
  switch (sign) {
    case 'circle':
    case 'filled':
      group.appendChild(circle(cx, cy, sign === 'filled'));
      break;
    case 'half':
      group.append(...halfFilledCircle(cx, cy));
      break;
    case 'plus':
      group.append(
        line(cx - half, cy, cx + half, cy),
        line(cx, cy - half, cx, cy + half)
      );
      break;
    case 'cross':
      group.append(
        line(cx - half, cy - half, cx + half, cy + half),
        line(cx - half, cy + half, cx + half, cy - half)
      );
      break;
    case 'circle-plus': {
      // The arms reach the middle of the circle's stroke.
      const radius =
        (SIGN_CIRCLE_DIAMETER_PX - SIGN_CIRCLE_STROKE_WIDTH_PX) / 2;
      group.append(
        circle(cx, cy, false),
        line(cx - radius, cy, cx + radius, cy, SIGN_CIRCLE_STROKE_WIDTH_PX),
        line(cx, cy - radius, cx, cy + radius, SIGN_CIRCLE_STROKE_WIDTH_PX)
      );
      break;
    }
  }
  return group;
}
