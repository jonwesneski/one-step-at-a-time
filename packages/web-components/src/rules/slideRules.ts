import type { ConnectorRole, TieValue } from '../types/elements';
import type { SlideDirection, SlideStyle } from '../types/theory';
import {
  SLIDE_CURVED_HEIGHT_PX,
  SLIDE_CURVED_WIDTH_PX,
  SLIDE_INK_GAP_PX,
  SLIDE_MIN_FRACTION,
  SLIDE_SAWTOOTH_HEIGHT_PX,
  SLIDE_WAVY_HEIGHT_PX,
  SLIDE_WAVY_WIDTH_PX,
} from '../utils/notationDimensions';
import { parseSlideDirection, parseSlideStyle } from '../utils/parsers';
import type { LinePoint } from './glissandoRules';
import { tiedInto, tiesOn } from './tieRules';

export const SLIDE_ATTRIBUTES = [
  'slide-in',
  'slide-out',
  'slide-in-style',
  'slide-out-style',
] as const;

/** Into the note (before it) or out of it (after it). */
export type SlideSide = 'in' | 'out';

export type Slide = {
  side: SlideSide;
  direction: SlideDirection;
  style: SlideStyle;
};

export function slideSizePx(style: SlideStyle): {
  width: number;
  height: number;
} {
  return style === 'wavy'
    ? { width: SLIDE_WAVY_WIDTH_PX, height: SLIDE_WAVY_HEIGHT_PX }
    : { width: SLIDE_CURVED_WIDTH_PX, height: SLIDE_CURVED_HEIGHT_PX };
}

/**
 * A slide's line. `x` is where it meets its note (a gap from the ink) and `y`
 * its head's. Into the note it arrives level from the left, from below for
 * `up` and above for `down`; out of it it leaves level to the right. A curved
 * slide bends through `control`; a wavy one runs straight (its sawtooth is
 * drawn along it). `fraction` shortens it, keeping its angle.
 */
export function slideGeometry({
  side,
  direction,
  style,
  x,
  y,
  fraction = 1,
}: Slide & { x: number; y: number; fraction?: number }): {
  from: LinePoint;
  to: LinePoint;
  control: LinePoint | null;
} {
  const size = slideSizePx(style);
  const width = size.width * fraction;
  const height = size.height * fraction;
  // Into the note, an upward slide starts below it; out of it, a downward one
  // ends below it.
  const farY =
    (side === 'in') === (direction === 'up') ? y + height : y - height;
  if (side === 'in') {
    const from = { x: x - width, y: farY };
    // From above it starts nearly vertical and turns into the head; from
    // below it rises at a slant.
    const control =
      style === 'curved'
        ? { x: x - width * (direction === 'down' ? 1 : 0.5), y }
        : null;
    return { from, to: { x, y }, control };
  }
  return {
    from: { x, y },
    to: { x: x + width, y: farY },
    control: style === 'curved' ? { x: x + width, y } : null,
  };
}

/** Room (px) a slide needs beside its note's ink, gap included. */
export function slideReservePx(
  direction: SlideDirection | null,
  style: SlideStyle
): number {
  return direction === null ? 0 : slideSizePx(style).width + SLIDE_INK_GAP_PX;
}

/**
 * How much of a slide-out's length fits in `room` (px, from its start): all
 * of it, less down to SLIDE_MIN_FRACTION, or null when even that doesn't fit.
 */
export function slideOutFraction(
  room: number,
  style: SlideStyle
): number | null {
  const fraction = Math.min(1, room / slideSizePx(style).width);
  return fraction >= SLIDE_MIN_FRACTION ? fraction : null;
}

// The sawtooth's proportions: its repeat over its height.
const SAWTOOTH_ADVANCE_PER_HEIGHT = 2.992 / 2.128;

/**
 * The corners of a sawtooth along `from`–`to`, whole teeth only. The teeth
 * are counted from the note's end (`to` into a note, `from` out of it), so a
 * part tooth is left off the far end. Null with room for no tooth.
 */
export function sawtoothPoints(
  from: LinePoint,
  to: LinePoint,
  side: SlideSide
): LinePoint[] | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const period = SLIDE_SAWTOOTH_HEIGHT_PX * SAWTOOTH_ADVANCE_PER_HEIGHT;
  const teeth = Math.floor(length / period);
  if (teeth === 0) {
    return null;
  }
  const ux = dx / length;
  const uy = dy / length;
  const half = SLIDE_SAWTOOTH_HEIGHT_PX / 2;
  const start = side === 'in' ? length - teeth * period : 0;
  const points: LinePoint[] = [];
  for (let k = 0; k <= teeth * 2; k++) {
    const along = start + (k * period) / 2;
    const across = k % 2 === 0 ? -half : half;
    points.push({
      x: from.x + ux * along - uy * across,
      y: from.y + uy * along + ux * across,
    });
  }
  return points;
}

/**
 * Why a slide can't be drawn on its note, per side, or null. One line leaves
 * a note, a note tied into isn't attacked, and a tie runs on from a note
 * whose chain goes on.
 */
export function slideDrops({
  slideIn,
  slideOut,
  bend,
  glissando,
  tie,
  inTremolo,
  headless,
}: {
  slideIn: SlideDirection | null;
  slideOut: SlideDirection | null;
  bend: boolean;
  glissando: ConnectorRole | null;
  tie: TieValue | null;
  inTremolo: boolean;
  headless: boolean;
}): { in: string | null; out: string | null } {
  const shared = inTremolo
    ? 'on a <music-tremolo> member'
    : headless
    ? 'on a note with no head'
    : null;
  const inDrop =
    slideIn === null
      ? null
      : shared !== null
      ? `slide-in ${shared}; drawing no slide`
      : tiedInto(tie)
      ? "slide-in on a note tied into: it isn't attacked; drawing no slide"
      : glissando === 'end'
      ? 'slide-in with glissando="end"; drawing no slide'
      : null;
  const outDrop =
    slideOut === null
      ? null
      : shared !== null
      ? `slide-out ${shared}; drawing no slide`
      : bend || glissando === 'start'
      ? 'slide-out with a bend or glissando: one line leaves a note; drawing no slide'
      : tiesOn(tie)
      ? "slide-out on a tied note: put it on the tie chain's last note; drawing no slide"
      : null;
  return { in: inDrop, out: outDrop };
}

export type SlideSource = Parameters<typeof slideDrops>[0] & {
  slideInStyle: SlideStyle;
  slideOutStyle: SlideStyle;
};

/** The slides a note or chord draws, and why any it asks for isn't. */
export function resolveSlides(source: SlideSource): {
  slides: Slide[];
  warnings: string[];
} {
  const drops = slideDrops(source);
  const slides: Slide[] = [];
  if (source.slideIn !== null && drops.in === null) {
    slides.push({
      side: 'in',
      direction: source.slideIn,
      style: source.slideInStyle,
    });
  }
  if (source.slideOut !== null && drops.out === null) {
    slides.push({
      side: 'out',
      direction: source.slideOut,
      style: source.slideOutStyle,
    });
  }
  return {
    slides,
    warnings: [drops.in, drops.out].filter(
      (warning): warning is string => warning !== null
    ),
  };
}

/** A warning for a slide attribute's value that doesn't parse, or null. */
export function slideValueWarning(
  name: string,
  value: string | null
): string | null {
  if (value === null) {
    return null;
  }
  if (
    (name === 'slide-in' || name === 'slide-out') &&
    parseSlideDirection(value) === null
  ) {
    return `${name}="${value}" isn't up or down; drawing no slide`;
  }
  if (
    (name === 'slide-in-style' || name === 'slide-out-style') &&
    parseSlideStyle(value) === null
  ) {
    return `${name}="${value}" isn't curved or wavy; drawing it curved`;
  }
  return null;
}
