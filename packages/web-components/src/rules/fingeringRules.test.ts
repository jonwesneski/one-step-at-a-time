import {
  FINGERING_KEY_DIAMETER_PX,
  FINGERING_KEY_GAP_PX,
  FINGERING_RULE_GAP_PX,
  FINGERING_RULE_LENGTH_PX,
} from '../utils/notationDimensions';
import {
  fingeringLayout,
  fingeringRefSizePx,
  fingeringWarning,
  parseFingering,
  parseFingeringRef,
} from './fingeringRules';

describe('parseFingering', () => {
  it('reads keys in groups, `|` starting a new one', () => {
    expect(parseFingering('x,x,o|x,h,o')).toEqual([
      ['closed', 'closed', 'open'],
      ['closed', 'half', 'open'],
    ]);
    expect(parseFingering(' O , X ')).toEqual([['open', 'closed']]);
  });

  it('drops unknown keys and empty groups, and is null with nothing left', () => {
    expect(parseFingering('x,q,o||h')).toEqual([['closed', 'open'], ['half']]);
    expect(parseFingering('q')).toBeNull();
    expect(parseFingering(null)).toBeNull();
  });

  it('warns about unknown keys and empty groups', () => {
    expect(fingeringWarning('x,q|')).toMatch(/"q".*empty group/);
    expect(fingeringWarning('x,o|h')).toBeNull();
  });
});

describe('fingeringLayout', () => {
  const step = FINGERING_KEY_DIAMETER_PX + FINGERING_KEY_GAP_PX;

  it('stacks a vertical diagram top to bottom, a rule between groups', () => {
    const layout = fingeringLayout(
      [
        ['closed', 'open'],
        ['half', 'open'],
      ],
      'vertical'
    );
    const groupHeight = 2 * FINGERING_KEY_DIAMETER_PX + FINGERING_KEY_GAP_PX;
    expect(layout.height).toBeCloseTo(
      2 * groupHeight + 2 * FINGERING_RULE_GAP_PX
    );
    expect(layout.width).toBe(
      Math.max(FINGERING_KEY_DIAMETER_PX, FINGERING_RULE_LENGTH_PX)
    );
    expect(layout.keys.map(({ key }) => key)).toEqual([
      'closed',
      'open',
      'half',
      'open',
    ]);
    expect(layout.keys[1].cy - layout.keys[0].cy).toBeCloseTo(step);
    expect(new Set(layout.keys.map(({ cx }) => cx)).size).toBe(1);
    const [rule] = layout.rules;
    expect(rule.y1).toBeCloseTo(groupHeight + FINGERING_RULE_GAP_PX);
    expect(rule.x2 - rule.x1).toBeCloseTo(FINGERING_RULE_LENGTH_PX);
  });

  it('runs a horizontal diagram left to right, its rule upright', () => {
    const layout = fingeringLayout(
      [['open', 'closed'], ['closed']],
      'horizontal'
    );
    expect(layout.width).toBeCloseTo(
      3 * FINGERING_KEY_DIAMETER_PX +
        FINGERING_KEY_GAP_PX +
        2 * FINGERING_RULE_GAP_PX
    );
    expect(new Set(layout.keys.map(({ cy }) => cy)).size).toBe(1);
    const [rule] = layout.rules;
    expect(rule.x1).toBe(rule.x2);
    expect(rule.y2 - rule.y1).toBeCloseTo(FINGERING_RULE_LENGTH_PX);
  });
});

describe('fingering references', () => {
  it('reads a label, ignoring a blank one', () => {
    expect(parseFingeringRef(' 3 ')).toBe('3');
    expect(parseFingeringRef('  ')).toBeNull();
    expect(parseFingeringRef(null)).toBeNull();
  });

  it('frames a short label in a circle and a longer one in an ellipse', () => {
    const short = fingeringRefSizePx('3');
    const long = fingeringRefSizePx('12a');
    expect(short.width).toBe(short.height);
    expect(long.width).toBeGreaterThan(long.height);
    expect(long.height).toBe(short.height);
  });
});
