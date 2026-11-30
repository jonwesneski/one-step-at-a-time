import { describe, expect, it } from 'vitest';
import { effectiveKeys } from './keySignaturesHelpers';

describe('effectiveKeys', () => {
  it('holds a key change until the next one', () => {
    const keys = effectiveKeys(
      {
        measureOrder: ['m1', 'm2', 'm3'],
        measuresById: {
          m1: { id: 'm1', staffIds: [] },
          m2: { id: 'm2', staffIds: [], keySig: 'D', mode: 'major' },
          m3: { id: 'm3', staffIds: [] },
        },
      },
      { keySig: 'C', mode: 'major' }
    );
    expect(keys.map((key) => key.keySig)).toEqual(['C', 'D', 'D']);
  });
});
