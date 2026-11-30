import { describe, expect, it } from 'vitest';
import {
  drumAttributes,
  drumPosition,
  instrumentAt,
} from './percussionHelpers';

describe('percussionHelpers', () => {
  it('finds an instrument by its staff position', () => {
    const snare = drumPosition('snare');
    expect(instrumentAt(snare.value, snare.octave)).toBe('snare');
  });

  it('drops attributes a drum element does not read', () => {
    expect(
      drumAttributes({ duration: 'quarter', 'breath-mark': 'tick' }, [
        'duration',
      ])
    ).toEqual({ duration: 'quarter' });
  });
});
