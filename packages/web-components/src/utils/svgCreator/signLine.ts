import { SVG_NS } from '../consts';
import {
  SIGN_ARROW_HEAD_LENGTH_PX,
  SIGN_ARROW_HEAD_WIDTH_PX,
  SIGN_LINE_HOOK_PX,
  STAFF_LINE_THICKNESS_PX,
  TRILL_WAVE_HEIGHT_PX,
} from '../notationDimensions';
import { createTrillLineSvg } from './trill';

function stroke(element: SVGElement): SVGElement {
  element.setAttribute('stroke', 'currentColor');
  element.setAttribute('stroke-width', `${STAFF_LINE_THICKNESS_PX}`);
  element.setAttribute('fill', 'none');
  return element;
}

/** A hand-stopping passage line at `y`, with a hook down at its end. */
export function createSignLineSvg(
  x1: number,
  x2: number,
  y: number,
  hook: boolean
): SVGElement {
  const path = document.createElementNS(SVG_NS, 'path');
  path.classList.add('sign-line');
  path.setAttribute(
    'd',
    `M ${x1} ${y} H ${x2}${hook ? ` V ${y + SIGN_LINE_HOOK_PX}` : ''}`
  );
  return stroke(path);
}

/** A sign arrow at `y`, with a narrow filled head at `x2`. */
export function createSignArrowSvg(
  x1: number,
  x2: number,
  y: number,
  head: boolean
): SVGGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.classList.add('sign-arrow');
  const shaftEnd = head ? x2 - SIGN_ARROW_HEAD_LENGTH_PX : x2;
  const shaft = document.createElementNS(SVG_NS, 'line');
  shaft.setAttribute('x1', `${x1}`);
  shaft.setAttribute('y1', `${y}`);
  shaft.setAttribute('x2', `${shaftEnd}`);
  shaft.setAttribute('y2', `${y}`);
  group.appendChild(stroke(shaft));
  if (head) {
    const half = SIGN_ARROW_HEAD_WIDTH_PX / 2;
    const triangle = document.createElementNS(SVG_NS, 'path');
    triangle.setAttribute(
      'd',
      `M ${x2} ${y} L ${shaftEnd} ${y - half} L ${shaftEnd} ${y + half} Z`
    );
    triangle.setAttribute('fill', 'currentColor');
    group.appendChild(triangle);
  }
  return group;
}

/** A sign trill: a trill's wavy line centred on `y`. */
export function createSignTrillSvg(
  x1: number,
  x2: number,
  y: number
): SVGGElement | null {
  const line = createTrillLineSvg({
    startX: x1,
    endX: x2,
    bottomY: y + TRILL_WAVE_HEIGHT_PX / 2,
  });
  line?.classList.replace('trill-line', 'sign-trill');
  return line;
}
