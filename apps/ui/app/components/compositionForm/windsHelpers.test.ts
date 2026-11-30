import { describe, expect, it } from 'vitest';
import { isFingeringText } from './windsHelpers';

describe('isFingeringText', () => {
  it('accepts key groups', () => {
    expect(isFingeringText('x,x,o|h')).toBe(true);
    expect(isFingeringText('x,z')).toBe(false);
  });
});
