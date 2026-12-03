import { describe, expect, it } from 'vitest';
import { rhythmLineAttributes } from './rhythmLineHelpers';

describe('rhythmLineAttributes', () => {
  it('keeps what a rhythm line draws and drops the rest', () => {
    expect(
      rhythmLineAttributes({
        id: 'n1',
        duration: 'eighth',
        sign: 'plus',
        'sign-arrow': true,
        tie: 'start',
        dynamic: 'p',
        'glissando-label': 'harm',
        'technique-text': 'harmon mute',
        className: 'rainbow-selected',
      })
    ).toEqual({
      id: 'n1',
      duration: 'eighth',
      sign: 'plus',
      'sign-arrow': true,
      tie: 'start',
      'technique-text': 'harmon mute',
      className: 'rainbow-selected',
    });
  });

  it('drops technique text set below the stave', () => {
    expect(
      rhythmLineAttributes({
        'technique-text': 'air',
        'technique-text-placement': 'below',
      })
    ).toEqual({});
  });
});
