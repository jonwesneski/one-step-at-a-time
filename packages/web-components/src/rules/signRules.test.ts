import {
  SIGN_ARROW_GAP_PX,
  SIGN_CIRCLE_DIAMETER_PX,
  SIGN_CROSS_SIZE_PX,
  SIGN_ROW_GAP_PX,
  STAFF_LINE_SPACING,
} from '../utils/notationDimensions';
import {
  drawsSignTrill,
  horizontalSignLayout,
  parseSigns,
  signArrowSegments,
  signHeightPx,
  signLineSpans,
  signTrillWarnings,
  signValueWarning,
  signWarning,
  type SignLineEntry,
} from './signRules';

describe('parseSigns', () => {
  it('reads a comma-separated stack, nearest the note first', () => {
    expect(parseSigns('circle')).toEqual(['circle']);
    expect(parseSigns(' circle , plus ')).toEqual(['circle', 'plus']);
    expect(parseSigns('circle,circle')).toEqual(['circle', 'circle']);
  });

  it('drops unknown entries, and is null when nothing is left', () => {
    expect(parseSigns('bogus,half')).toEqual(['half']);
    expect(parseSigns('bogus')).toBeNull();
    expect(parseSigns('')).toBeNull();
    expect(parseSigns(null)).toBeNull();
  });

  it('warns about the unknown entries only', () => {
    expect(signWarning('bogus,half,star')).toMatch(/"bogus", "star"/);
    expect(signWarning('filled,cross')).toBeNull();
    expect(signWarning(null)).toBeNull();
  });
});

describe('signHeightPx', () => {
  it('is a circle’s diameter, or the size of a plus or cross', () => {
    expect(signHeightPx('half')).toBe(SIGN_CIRCLE_DIAMETER_PX);
    expect(signHeightPx('cross')).toBe(SIGN_CROSS_SIZE_PX);
    expect(signHeightPx('circle-plus')).toBe(SIGN_CIRCLE_DIAMETER_PX);
  });
});

describe('horizontalSignLayout', () => {
  it('lays the signs left to right, a row gap apart, centred on the head', () => {
    const { width, centersX } = horizontalSignLayout(['circle', 'plus']);
    expect(width).toBeCloseTo(
      SIGN_CIRCLE_DIAMETER_PX + SIGN_ROW_GAP_PX + SIGN_CROSS_SIZE_PX
    );
    expect(centersX[0]).toBeCloseTo(-width / 2 + SIGN_CIRCLE_DIAMETER_PX / 2);
    expect(centersX[1]).toBeCloseTo(width / 2 - SIGN_CROSS_SIZE_PX / 2);
  });
});

describe('signLineSpans', () => {
  const entry = (
    signLine: SignLineEntry['signLine'],
    signed = false
  ): SignLineEntry => ({ signLine, signed, rest: false });
  const rest: SignLineEntry = { signLine: null, signed: false, rest: true };

  it('pairs a start with the next end, past rests', () => {
    expect(
      signLineSpans([entry('start', true), entry(null), rest, entry('end')])
    ).toEqual({ spans: [{ start: 0, end: 3, hook: true }], warnings: [] });
  });

  it('ends a line with no end on the last entry, warning', () => {
    const { spans, warnings } = signLineSpans([
      entry('start', true),
      entry(null),
      rest,
    ]);
    expect(spans).toEqual([{ start: 0, end: 1, hook: true }]);
    expect(warnings).toEqual([
      { index: 0, message: expect.stringContaining('no sign-line="end"') },
    ]);
  });

  it('closes an open line on the entry before a second start', () => {
    const { spans, warnings } = signLineSpans([
      entry('start', true),
      entry(null),
      entry('start', true),
      entry('end'),
    ]);
    expect(spans).toEqual([
      { start: 0, end: 1, hook: true },
      { start: 2, end: 3, hook: true },
    ]);
    expect(warnings).toEqual([
      { index: 2, message: expect.stringContaining('while a line is open') },
    ]);
  });

  it('drops a start without signs and an end without a start, warning', () => {
    const { spans, warnings } = signLineSpans([entry('start'), entry('end')]);
    expect(spans).toEqual([]);
    expect(warnings.map(({ index }) => index)).toEqual([0, 1]);
  });

  it('carries a line in from an earlier bar and on past this one', () => {
    expect(
      signLineSpans([entry(null), entry('end'), entry('start', true)], {
        openStart: true,
        openEnd: true,
      })
    ).toEqual({
      spans: [
        { start: null, end: 1, hook: true },
        { start: 2, end: null, hook: false },
      ],
      warnings: [],
    });
  });
});

describe('signArrowSegments', () => {
  const box = (left: number, right: number, signed = true) => ({
    left,
    right,
    y: 20,
    signed,
  });

  it('runs from one entry’s signs to the next one’s bottom sign, a gap from each', () => {
    expect(signArrowSegments(box(0, 10), box(40, 50))).toEqual({
      x1: 10 + SIGN_ARROW_GAP_PX,
      x2: 40 - SIGN_ARROW_GAP_PX,
      y: 20,
      head: true,
    });
  });

  it('starts over the head of an entry with no signs', () => {
    expect(signArrowSegments(box(5, 5, false), box(40, 50))?.x1).toBe(5);
  });

  it('has no head when short, and is left out when shorter still', () => {
    const gap = 2 * SIGN_ARROW_GAP_PX;
    expect(
      signArrowSegments(box(0, 0), box(gap + STAFF_LINE_SPACING, 30))?.head
    ).toBe(false);
    expect(
      signArrowSegments(box(0, 0), box(gap + STAFF_LINE_SPACING * 0.3, 30))
    ).toBeNull();
  });

  it('needs signs on the next entry', () => {
    expect(signArrowSegments(box(0, 10), box(40, 50, false))).toBeNull();
    expect(signArrowSegments(box(0, 10), null)).toBeNull();
  });
});

describe('sign attribute warnings', () => {
  it('warns about values that don’t parse', () => {
    expect(signValueWarning('sign-line', 'begin')).toMatch(/start or end/);
    expect(signValueWarning('sign-direction', 'diagonal')).toMatch(
      /vertical or horizontal/
    );
    expect(signValueWarning('sign-line', 'end')).toBeNull();
    expect(signValueWarning('sign-trill', '')).toBeNull();
  });

  it('draws a sign trill only with signs and no trill, warning otherwise', () => {
    const both = { signTrill: true, signed: true, trill: true };
    const unsigned = { signTrill: true, signed: false, trill: false };
    const fine = { signTrill: true, signed: true, trill: false };
    expect(signTrillWarnings(both)).toEqual([
      expect.stringContaining('drawing only the trill'),
    ]);
    expect(signTrillWarnings(unsigned)).toEqual([
      expect.stringContaining('needs a sign'),
    ]);
    expect(signTrillWarnings(fine)).toEqual([]);
    expect([both, unsigned, fine].map(drawsSignTrill)).toEqual([
      false,
      false,
      true,
    ]);
  });
});
