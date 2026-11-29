import {
  SIGN_CIRCLE_DIAMETER_PX,
  SIGN_CROSS_SIZE_PX,
} from '../utils/notationDimensions';
import { parseSigns, signHeightPx, signWarning } from './signRules';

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
  });
});
