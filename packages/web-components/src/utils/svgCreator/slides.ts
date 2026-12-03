import {
  sawtoothPoints,
  slideGeometry,
  slideSizePx,
  type Slide,
} from '../../rules/slideRules';
import { SVG_NS } from '../consts';
import { STAFF_LINE_THICKNESS_PX } from '../notationDimensions';

/**
 * A jazz slide meeting its note at (x, y): a curve, or a sawtooth along its
 * diagonal. Null for a sawtooth with no room for a tooth.
 */
export function createSlideSvg(
  slide: Slide,
  x: number,
  y: number,
  fraction = 1
): SVGPathElement | null {
  const { from, to, control } = slideGeometry({ ...slide, x, y, fraction });
  let d: string;
  if (control !== null) {
    d = `M ${from.x} ${from.y} Q ${control.x} ${control.y} ${to.x} ${to.y}`;
  } else {
    const points = sawtoothPoints(from, to, slide.side);
    if (points === null) {
      return null;
    }
    d = points
      .map(({ x: px, y: py }, i) => `${i === 0 ? 'M' : 'L'} ${px} ${py}`)
      .join(' ');
  }
  const path = document.createElementNS(SVG_NS, 'path');
  path.classList.add('slide', `slide-${slide.side}`, `slide-${slide.style}`);
  path.setAttribute('d', d);
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', `${STAFF_LINE_THICKNESS_PX}`);
  path.setAttribute('stroke-linejoin', 'miter');
  path.setAttribute('fill', 'none');
  return path;
}

/** Room (px) a standalone entry's slides take beside its box. */
export type SlideRoom = { left: number; right: number };

export const NO_SLIDE_ROOM: SlideRoom = { left: 0, right: 0 };

/**
 * A standalone entry's slides: each slide-in ends at `inX` and each slide-out
 * starts at `outX`, at full length, at its head's `y`. Returns the room they
 * take past the box's edges (x = 0 and `boxWidth`), for whichever element
 * the page lays out (setSlideRoom).
 */
export function appendStandaloneSlides(
  svg: SVGElement,
  slides: readonly { slide: Slide; y: number }[],
  inX: number,
  outX: number,
  boxWidth: number
): SlideRoom {
  let left = 0;
  let right = 0;
  for (const { slide, y } of slides) {
    const path = createSlideSvg(slide, slide.side === 'in' ? inX : outX, y);
    if (path === null) {
      continue;
    }
    svg.appendChild(path);
    const { width } = slideSizePx(slide.style);
    if (slide.side === 'in') {
      left = Math.max(left, width - inX);
    } else {
      right = Math.max(right, outX + width - boxWidth);
    }
  }
  if (slides.length > 0) {
    svg.setAttribute('overflow', 'visible');
  }
  return { left, right };
}

/** Widens a laid-out element by its slides' room, or clears it. */
export function setSlideRoom(element: SVGElement, { left, right }: SlideRoom) {
  (element as SVGSVGElement).style.marginLeft = left > 0 ? `${left}px` : '';
  (element as SVGSVGElement).style.marginRight = right > 0 ? `${right}px` : '';
}
