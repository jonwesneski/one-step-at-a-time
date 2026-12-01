import {
  arcTopUnder,
  lineTopUnder,
  resolveGlissandoLabel,
} from './glissandoLabelRules';
import { runsText } from './inlineTextRules';

const textOf = (value: string) =>
  resolveGlissandoLabel(value)?.lines.map(runsText);

describe('resolveGlissandoLabel', () => {
  it.each([
    ['gliss', 'gliss.', true, 'head'],
    ['quasi-gliss', 'quasi gliss.', true, 'ink'],
    ['chrom', 'chrom.', false, 'grace'],
    ['chromatic', 'chromatic', false, 'grace'],
    ['lip', 'lip', false, 'head'],
    ['bend', 'bend', false, 'head'],
    ['half-valve', 'half-valve gliss.', false, 'head'],
    ['harm', 'harm. gliss.', true, 'head'],
    ['harmonic', 'harmonic gliss.', true, 'head'],
    ['overtone', 'overtone gliss.', true, 'head'],
  ])('draws %s as "%s"', (value, text, italic, anchor) => {
    expect(resolveGlissandoLabel(value)).toEqual({
      lines: [[{ text, italic }]],
      italic,
      anchor,
    });
  });

  it('draws any other text as written, upright, from the head', () => {
    expect(resolveGlissandoLabel(' Bend pitch ¼-tone ')).toEqual({
      lines: [[{ text: 'Bend pitch ¼-tone', italic: false }]],
      italic: false,
      anchor: 'head',
    });
    expect(textOf('toString')).toEqual(['toString']);
  });

  it('sets _…_ in free text in italics', () => {
    expect(resolveGlissandoLabel('_harm._ gliss.')?.lines).toEqual([
      [
        { text: 'harm.', italic: true },
        { text: ' gliss.', italic: false },
      ],
    ]);
    expect(resolveGlissandoLabel('__')).toBeNull();
  });

  it('starts a line at each bar, never an empty one', () => {
    expect(textOf('bend down|¼-tone')).toEqual(['bend down', '¼-tone']);
    expect(textOf('|bend||up|')).toEqual(['bend', 'up']);
  });

  it('is nothing with no text', () => {
    for (const value of [null, '', '  ', '|', ' | ']) {
      expect(resolveGlissandoLabel(value)).toBeNull();
    }
  });
});

describe('lineTopUnder', () => {
  const from = { x: 100, y: 80 };
  const to = { x: 200, y: 20 };

  it('is the higher end of the part under the label', () => {
    expect(lineTopUnder(from, to, { left: 0, right: 150 })).toBe(50);
    expect(lineTopUnder(from, to, { left: 120, right: 400 })).toBe(20);
  });

  it('is nothing for a line beside the label', () => {
    expect(lineTopUnder(from, to, { left: 0, right: 90 })).toBeNull();
    expect(lineTopUnder(from, to, { left: 210, right: 300 })).toBeNull();
  });

  it('takes the near end of an upright line on either side', () => {
    const span = { left: 0, right: 150 };
    for (const [a, b] of [
      [
        { x: 100, y: 80 },
        { x: 100, y: 20 },
      ],
      [
        { x: 100, y: 20 },
        { x: 100, y: 80 },
      ],
    ]) {
      expect(lineTopUnder(a, b, span)).toBe(20);
      expect(lineTopUnder(a, b, span, false)).toBe(80);
    }
  });
});

describe('arcTopUnder', () => {
  const arc = {
    from: { x: 100, y: 50 },
    to: { x: 200, y: 50 },
    reachY: 30,
    openStart: false,
    openEnd: false,
  };

  it('reaches its height in the middle and less at its ends', () => {
    expect(arcTopUnder(arc, { left: 140, right: 160 })).toBe(30);
    const nearStart = arcTopUnder(arc, { left: 80, right: 105 }) ?? 0;
    expect(nearStart).toBeGreaterThan(30);
    expect(nearStart).toBeLessThan(50);
    expect(arcTopUnder(arc, { left: 0, right: 90 })).toBeNull();
  });

  it('is at its height where it carries on into another bar', () => {
    const atEnd = { left: 190, right: 200 };
    expect(arcTopUnder({ ...arc, openEnd: true }, atEnd)).toBe(30);
    expect(
      arcTopUnder({ ...arc, openStart: true }, { left: 100, right: 110 })
    ).toBe(30);
    expect(arcTopUnder({ ...arc, openStart: true, openEnd: true }, atEnd)).toBe(
      30
    );
  });
});
