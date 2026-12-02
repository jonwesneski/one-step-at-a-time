import { describe, expect, it } from 'vitest';
import { harmonicSeriesRootOf, isFingeringText } from './windsHelpers';

describe('isFingeringText', () => {
  it('accepts key groups', () => {
    expect(isFingeringText('x,x,o|h')).toBe(true);
    expect(isFingeringText('x,z')).toBe(false);
  });
});

describe('harmonicSeriesRootOf', () => {
  it('takes a pitch letter or slide position and refuses anything else', () => {
    expect(harmonicSeriesRootOf(' Eb ')).toBe('Eb');
    expect(harmonicSeriesRootOf('II')).toBe('II');
    expect(harmonicSeriesRootOf('VIII')).toBeNull();
    expect(harmonicSeriesRootOf('H')).toBeNull();
  });
});
