import {
  SIGN_GAP_PX,
  SIGN_STAFF_CLEARANCE_PX,
} from '../utils/notationDimensions';
import { fingeringRefSizePx } from './fingeringRules';
import {
  aboveMarkHeightsPx,
  aboveStackPlacement,
  belowMarksHeightPx,
  belowStackTopY,
  levelStackRows,
  marksWidthPx,
  resolveNoteMarks,
  stackCenterOffsets,
  stackHeightPx,
} from './markStackRules';
import { signHeightPx } from './signRules';

describe('stacks', () => {
  it('stacks items outward, a gap between neighbours', () => {
    expect(stackCenterOffsets([4, 6])).toEqual([2, 4 + SIGN_GAP_PX + 3]);
    expect(stackHeightPx([4, 6])).toBe(10 + SIGN_GAP_PX);
    expect(stackHeightPx([])).toBe(0);
  });

  it('puts signs nearest the note, then the diagram, then the reference', () => {
    const marks = resolveNoteMarks({
      sign: ['circle', 'plus'],
      fingering: 'x,x,o',
      fingeringDirection: 'vertical',
      fingeringPlacement: 'above',
      fingeringRef: '3',
    })!;
    const heights = aboveMarkHeightsPx(marks);
    expect(heights.slice(0, 2)).toEqual([
      signHeightPx('circle'),
      signHeightPx('plus'),
    ]);
    expect(heights[2]).toBe(marks.fingering!.height);
    expect(heights[3]).toBe(fingeringRefSizePx('3').height);
    expect(belowMarksHeightPx(marks)).toBe(0);
  });

  it('moves a diagram placed below out of the stack above', () => {
    const marks = resolveNoteMarks({
      sign: null,
      fingering: 'o,x,x,x,o,o',
      fingeringDirection: 'horizontal',
      fingeringPlacement: 'below',
      fingeringRef: ' ',
    })!;
    expect(aboveMarkHeightsPx(marks)).toEqual([]);
    expect(belowMarksHeightPx(marks)).toBe(marks.fingering!.height);
    expect(marksWidthPx(marks)).toBe(marks.fingering!.width);
  });

  it('is null with nothing to stack', () => {
    expect(
      resolveNoteMarks({
        sign: null,
        fingering: 'bogus',
        fingeringDirection: 'vertical',
        fingeringPlacement: 'above',
        fingeringRef: null,
      })
    ).toBeNull();
  });
});

describe('aboveStackPlacement', () => {
  const staffTopLineY = 100;

  it('sits a gap above ink already above the stave', () => {
    expect(
      aboveStackPlacement({ inkTopY: 60, articulation: null, staffTopLineY })
    ).toEqual({ bottomY: 60 - SIGN_GAP_PX, articulationLiftPx: 0 });
  });

  it('keeps clear of the stave over ink inside it', () => {
    expect(
      aboveStackPlacement({ inkTopY: 120, articulation: null, staffTopLineY })
        .bottomY
    ).toBe(staffTopLineY - SIGN_STAFF_CLEARANCE_PX);
  });

  it('moves an articulation above the head out of the stave with the signs (±)', () => {
    const placement = aboveStackPlacement({
      inkTopY: 112,
      articulation: { topY: 112, bottomY: 116 },
      staffTopLineY,
    });
    const aboveStave = staffTopLineY - SIGN_STAFF_CLEARANCE_PX;
    expect(placement.articulationLiftPx).toBe(116 - aboveStave);
    expect(placement.bottomY).toBe(112 - (116 - aboveStave) - SIGN_GAP_PX);
  });

  it('leaves an articulation already above the stave where it is', () => {
    expect(
      aboveStackPlacement({
        inkTopY: 70,
        articulation: { topY: 70, bottomY: 74 },
        staffTopLineY,
      })
    ).toEqual({ bottomY: 70 - SIGN_GAP_PX, articulationLiftPx: 0 });
  });
});

describe('belowStackTopY', () => {
  it('sits a gap under ink already below the stave, else clear of it', () => {
    expect(belowStackTopY({ inkBottomY: 160, staffBottomLineY: 140 })).toBe(
      160 + SIGN_GAP_PX
    );
    expect(belowStackTopY({ inkBottomY: 130, staffBottomLineY: 140 })).toBe(
      140 + SIGN_STAFF_CLEARANCE_PX
    );
  });
});

describe('levelStackRows', () => {
  it('raises neighbours within the tolerance to the highest of them', () => {
    expect(levelStackRows([90, 93, 89], true)).toEqual([89, 89, 89]);
  });

  it('keeps signs far apart in height, and lets a gap break the run', () => {
    expect(levelStackRows([90, 70, 72], true)).toEqual([90, 70, 70]);
    expect(levelStackRows([90, null, 92], true)).toEqual([90, null, 92]);
  });

  it('moves stacks below the stave down to the lowest', () => {
    expect(levelStackRows([150, 153, null, 150], false)).toEqual([
      153,
      153,
      null,
      150,
    ]);
  });
});
