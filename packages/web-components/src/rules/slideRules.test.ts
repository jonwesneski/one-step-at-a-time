import {
  SLIDE_CURVED_HEIGHT_PX,
  SLIDE_CURVED_WIDTH_PX,
  SLIDE_INK_GAP_PX,
  SLIDE_SAWTOOTH_HEIGHT_PX,
  SLIDE_WAVY_HEIGHT_PX,
  SLIDE_WAVY_WIDTH_PX,
} from '../utils/notationDimensions';
import {
  sawtoothPoints,
  slideDrops,
  slideGeometry,
  slideOutFraction,
  slideReservePx,
  slideValueWarning,
} from './slideRules';

const at = { x: 100, y: 50 };

describe('slideGeometry', () => {
  it('curves into the note level, from below or above', () => {
    const up = slideGeometry({
      side: 'in',
      direction: 'up',
      style: 'curved',
      ...at,
    });
    expect(up.from).toEqual({
      x: 100 - SLIDE_CURVED_WIDTH_PX,
      y: 50 + SLIDE_CURVED_HEIGHT_PX,
    });
    expect(up.to).toEqual(at);
    expect(up.control?.y).toBe(50);
    const down = slideGeometry({
      side: 'in',
      direction: 'down',
      style: 'curved',
      ...at,
    });
    expect(down.from.y).toBe(50 - SLIDE_CURVED_HEIGHT_PX);
    // From above it starts straight down.
    expect(down.control?.x).toBe(down.from.x);
  });

  it('leaves the note level, bending down or up', () => {
    const fall = slideGeometry({
      side: 'out',
      direction: 'down',
      style: 'curved',
      ...at,
    });
    expect(fall.from).toEqual(at);
    expect(fall.to).toEqual({
      x: 100 + SLIDE_CURVED_WIDTH_PX,
      y: 50 + SLIDE_CURVED_HEIGHT_PX,
    });
    expect(fall.control).toEqual({ x: fall.to.x, y: 50 });
    const rise = slideGeometry({
      side: 'out',
      direction: 'up',
      style: 'curved',
      ...at,
    });
    expect(rise.to.y).toBe(50 - SLIDE_CURVED_HEIGHT_PX);
  });

  it('runs a wavy slide straight along its diagonal', () => {
    const rip = slideGeometry({
      side: 'in',
      direction: 'up',
      style: 'wavy',
      ...at,
    });
    expect(rip).toEqual({
      from: { x: 100 - SLIDE_WAVY_WIDTH_PX, y: 50 + SLIDE_WAVY_HEIGHT_PX },
      to: at,
      control: null,
    });
    const fall = slideGeometry({
      side: 'out',
      direction: 'down',
      style: 'wavy',
      ...at,
    });
    expect(fall.to).toEqual({
      x: 100 + SLIDE_WAVY_WIDTH_PX,
      y: 50 + SLIDE_WAVY_HEIGHT_PX,
    });
  });

  it('shortens keeping its angle', () => {
    const short = slideGeometry({
      side: 'out',
      direction: 'down',
      style: 'wavy',
      ...at,
      fraction: 0.5,
    });
    expect(short.to.x - 100).toBeCloseTo(SLIDE_WAVY_WIDTH_PX / 2);
    expect(short.to.y - 50).toBeCloseTo(SLIDE_WAVY_HEIGHT_PX / 2);
  });
});

describe('slideReservePx / slideOutFraction', () => {
  it('reserves the slide and its gap', () => {
    expect(slideReservePx(null, 'wavy')).toBe(0);
    expect(slideReservePx('up', 'curved')).toBe(
      SLIDE_CURVED_WIDTH_PX + SLIDE_INK_GAP_PX
    );
    expect(slideReservePx('down', 'wavy')).toBe(
      SLIDE_WAVY_WIDTH_PX + SLIDE_INK_GAP_PX
    );
  });

  it('shortens a slide-out to its room, down to 60%, then drops it', () => {
    expect(slideOutFraction(1000, 'wavy')).toBe(1);
    expect(slideOutFraction(SLIDE_WAVY_WIDTH_PX * 0.75, 'wavy')).toBeCloseTo(
      0.75
    );
    expect(slideOutFraction(SLIDE_WAVY_WIDTH_PX * 0.5, 'wavy')).toBeNull();
  });
});

describe('sawtoothPoints', () => {
  it('counts whole teeth from the note, leaving a part tooth off the far end', () => {
    const from = { x: 0, y: 40 };
    const to = { x: 40, y: 5 };
    const into = sawtoothPoints(from, to, 'in')!;
    const outOf = sawtoothPoints(from, to, 'out')!;
    const near = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.hypot(a.x - b.x, a.y - b.y);
    expect(near(into[into.length - 1], to)).toBeCloseTo(
      SLIDE_SAWTOOTH_HEIGHT_PX / 2
    );
    expect(near(outOf[0], from)).toBeCloseTo(SLIDE_SAWTOOTH_HEIGHT_PX / 2);
    expect(near(into[0], from)).toBeGreaterThan(SLIDE_SAWTOOTH_HEIGHT_PX / 2);
    expect(into.length % 2).toBe(1);
  });

  it('draws nothing with no room for a tooth', () => {
    expect(sawtoothPoints({ x: 0, y: 0 }, { x: 1, y: 1 }, 'in')).toBeNull();
  });
});

describe('slideDrops', () => {
  const none = {
    slideIn: null,
    slideOut: null,
    bend: false,
    glissando: null,
    tie: null,
    inTremolo: false,
    headless: false,
  } as const;

  it('keeps plain slides', () => {
    expect(slideDrops({ ...none, slideIn: 'up', slideOut: 'down' })).toEqual({
      in: null,
      out: null,
    });
  });

  it('drops a slide-out beside another line leaving the note', () => {
    expect(slideDrops({ ...none, slideOut: 'down', bend: true }).out).toMatch(
      /one line leaves a note/
    );
    expect(
      slideDrops({ ...none, slideOut: 'down', glissando: 'start' }).out
    ).toMatch(/one line leaves a note/);
  });

  it('drops a slide-in on a note tied into or ending a glissando', () => {
    for (const tie of ['end', 'continue'] as const) {
      expect(slideDrops({ ...none, slideIn: 'up', tie }).in).toMatch(
        /tied into/
      );
    }
    expect(slideDrops({ ...none, slideIn: 'up', tie: 'start' }).in).toBeNull();
    expect(slideDrops({ ...none, slideIn: 'up', glissando: 'end' }).in).toMatch(
      /glissando="end"/
    );
  });

  it('drops a slide-out where a tie runs on', () => {
    for (const tie of ['start', 'continue'] as const) {
      expect(slideDrops({ ...none, slideOut: 'down', tie }).out).toMatch(
        /last note/
      );
    }
    expect(
      slideDrops({ ...none, slideOut: 'down', tie: 'end' }).out
    ).toBeNull();
  });

  it('drops both on a tremolo member or a headless note', () => {
    const both = { ...none, slideIn: 'up', slideOut: 'down' } as const;
    expect(slideDrops({ ...both, inTremolo: true })).toEqual({
      in: 'slide-in on a <music-tremolo> member; drawing no slide',
      out: 'slide-out on a <music-tremolo> member; drawing no slide',
    });
    expect(slideDrops({ ...both, headless: true }).in).toMatch(/no head/);
  });
});

describe('slideValueWarning', () => {
  it('names values that don’t parse', () => {
    expect(slideValueWarning('slide-in', 'sideways')).toBe(
      'slide-in="sideways" isn\'t up or down; drawing no slide'
    );
    expect(slideValueWarning('slide-out-style', 'zigzag')).toMatch(
      /isn't curved or wavy/
    );
    expect(slideValueWarning('slide-out', 'down')).toBeNull();
  });
});
