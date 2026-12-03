import {
  RHYTHM_LINE_INK_GAP_PX,
  RHYTHM_LINE_STAFF_GAP_PX,
} from '../utils/notationDimensions';
import {
  rhythmLineDraws,
  rhythmLineIgnoredAttributes,
  rhythmLineY,
} from './rhythmLineRules';

describe('rhythmLineY', () => {
  it('sits 3 spaces over the top line with nothing in the way', () => {
    expect(
      rhythmLineY({ staffTopY: 100, ownInkTopY: 120, belowHeadPx: 10 })
    ).toBe(100 - RHYTHM_LINE_STAFF_GAP_PX);
  });

  it('rises over high notes and their signs, its own ink a gap above theirs', () => {
    expect(
      rhythmLineY({ staffTopY: 100, ownInkTopY: 60, belowHeadPx: 25 })
    ).toBe(60 - RHYTHM_LINE_INK_GAP_PX - 25);
    expect(
      rhythmLineY({ staffTopY: 100, ownInkTopY: null, belowHeadPx: 40 })
    ).toBe(100 - RHYTHM_LINE_INK_GAP_PX - 40);
  });
});

describe('rhythmLineIgnoredAttributes', () => {
  const none = () => null;

  it('keeps rhythm, connectors, signs, shape, size, text above and articulation', () => {
    expect(
      rhythmLineIgnoredAttributes(
        [
          'duration',
          'tie',
          'slur',
          'sign',
          'sign-arrow',
          'sign-line',
          'notehead',
          'size',
          'technique-text',
          'articulation',
          'id',
          'data-x',
        ],
        none
      )
    ).toEqual([]);
  });

  it('ignores pitch silently and warns about the rest', () => {
    expect(
      rhythmLineIgnoredAttributes(
        ['note', 'octave', 'quarter-tone', 'dynamic', 'grace', 'phonemes'],
        none
      )
    ).toEqual(['dynamic', 'grace', 'phonemes']);
  });

  it('leaves text below the stave to the played notes', () => {
    const below = (name: string) =>
      name === 'technique-text-placement' ? 'below' : null;
    expect(
      rhythmLineIgnoredAttributes(
        ['technique-text', 'technique-text-placement'],
        below
      )
    ).toEqual(['technique-text', 'technique-text-placement']);
    expect(rhythmLineDraws('technique-text', below)).toBe(false);
    expect(rhythmLineDraws('technique-text', none)).toBe(true);
  });
});
