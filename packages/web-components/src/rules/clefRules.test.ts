import { CLEF_DEFINITIONS, clefWarning, getClefRenderData } from './clefRules';
import { generateYCoordinates } from './theoryHelpers';

describe('getClefRenderData', () => {
  it('treble: reproduces the C6-C4 Y-coordinate range and octave search order', () => {
    const data = getClefRenderData('treble');
    expect(data.yCoordinates).toEqual(generateYCoordinates('C6', 'C4'));
    expect(data.octaves).toEqual([4, 5, 6]);
  });

  it('bass: reproduces the E4-E2 Y-coordinate range and octave search order', () => {
    const data = getClefRenderData('bass');
    expect(data.yCoordinates).toEqual(generateYCoordinates('E4', 'E2'));
    expect(data.octaves).toEqual([2, 3, 4]);
  });

  it('treble: G major key signature resolves to a single sharp (F5)', () => {
    const data = getClefRenderData('treble');
    expect(data.majorSharpYCoordinates.G).toEqual([data.yCoordinates.F5]);
  });

  it('treble: F major key signature resolves to a single flat (B4)', () => {
    const data = getClefRenderData('treble');
    expect(data.majorFlatYCoordinates.F).toEqual([data.yCoordinates.B4]);
  });

  it('bass: G major key signature resolves to a single sharp (F3)', () => {
    const data = getClefRenderData('bass');
    expect(data.majorSharpYCoordinates.G).toEqual([data.yCoordinates.F3]);
  });

  it('treble: E minor (relative minor of G major) shares G major sharp coordinates', () => {
    const data = getClefRenderData('treble');
    expect(data.minorSharpYCoordinates.E).toEqual(
      data.majorSharpYCoordinates.G
    );
  });

  it('bass: D minor (relative minor of F major) shares F major flat coordinates', () => {
    const data = getClefRenderData('bass');
    expect(data.minorFlatYCoordinates.D).toEqual(data.majorFlatYCoordinates.F);
  });

  it('returns a non-empty clef glyph string for every defined clef', () => {
    for (const clef of Object.keys(
      CLEF_DEFINITIONS
    ) as (keyof typeof CLEF_DEFINITIONS)[]) {
      expect(getClefRenderData(clef).clefSvg.length).toBeGreaterThan(0);
    }
  });

  it('memoizes: repeated calls for the same clef return the same object', () => {
    expect(getClefRenderData('treble')).toBe(getClefRenderData('treble'));
  });

  it('treble and bass produce different Y-coordinate tables', () => {
    const treble = getClefRenderData('treble');
    const bass = getClefRenderData('bass');
    expect(treble.yCoordinates).not.toEqual(bass.yCoordinates);
  });
});

describe('C clefs', () => {
  it('reproduces their ranges and octave search orders', () => {
    expect(getClefRenderData('alto').yCoordinates).toEqual(
      generateYCoordinates('D5', 'D3')
    );
    expect(getClefRenderData('alto').octaves).toEqual([3, 4, 5]);
    expect(getClefRenderData('tenor').yCoordinates).toEqual(
      generateYCoordinates('B4', 'B2')
    );
    expect(getClefRenderData('tenor').octaves).toEqual([2, 3, 4]);
  });

  it('puts middle C on the line each clef marks', () => {
    const lineY = (clef: 'treble' | 'bass' | 'alto' | 'tenor') =>
      getClefRenderData('treble').yCoordinates.F5! +
      CLEF_DEFINITIONS[clef].referenceLineIndex * 10;
    expect(getClefRenderData('alto').yCoordinates.C4).toBe(lineY('alto'));
    expect(getClefRenderData('tenor').yCoordinates.C4).toBe(lineY('tenor'));
    expect(getClefRenderData('alto').yCoordinates.C4).toBe(
      getClefRenderData('treble').yCoordinates.B4
    );
  });

  it.each([
    [
      'alto',
      ['F4', 'C4', 'G4', 'D4', 'A3', 'E4', 'B3'],
      ['B3', 'E4', 'A3', 'D4', 'G3', 'C4', 'F3'],
    ],
    [
      'tenor',
      ['F3', 'C4', 'G3', 'D4', 'A3', 'E4', 'B3'],
      ['B3', 'E4', 'A3', 'D4', 'G3', 'C4', 'F3'],
    ],
  ] as const)(
    '%s: places seven sharps and seven flats in order, minor keys alike',
    (clef, sharps, flats) => {
      const data = getClefRenderData(clef);
      const ys = (notes: readonly string[]) =>
        notes.map(
          (note) => data.yCoordinates[note as keyof typeof data.yCoordinates]
        );
      expect(data.majorSharpYCoordinates['C#']).toEqual(ys(sharps));
      expect(data.majorFlatYCoordinates.Cb).toEqual(ys(flats));
      expect(data.minorSharpYCoordinates['A#']).toEqual(ys(sharps));
      expect(data.minorFlatYCoordinates.Ab).toEqual(ys(flats));
    }
  );

  it('keeps every tenor sharp inside the stave', () => {
    const data = getClefRenderData('tenor');
    const topLineY = data.yCoordinates.E4!;
    for (const y of data.majorSharpYCoordinates['C#']!) {
      expect(y).toBeGreaterThanOrEqual(topLineY);
    }
  });
});

describe('clefWarning', () => {
  it('accepts every clef and an absent value', () => {
    for (const clef of ['treble', 'bass', 'alto', 'tenor', null]) {
      expect(clefWarning(clef)).toBeNull();
    }
  });

  it('names an unknown value', () => {
    expect(clefWarning('soprano')).toContain('"soprano"');
  });
});
