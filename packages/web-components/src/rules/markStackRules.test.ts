import type { NoteSign } from '../types/theory';
import {
  CURVE_MID_THICKNESS_PX,
  SIGN_CIRCLE_DIAMETER_PX,
  SIGN_CROSS_SIZE_PX,
  SIGN_GAP_PX,
  SIGN_ROW_GAP_PX,
  SIGN_STAFF_CLEARANCE_PX,
} from '../utils/notationDimensions';
import { fingeringRefSizePx } from './fingeringRules';
import {
  aboveMarkHeightsPx,
  aboveStackPlacement,
  belowMarksHeightPx,
  belowStackTopY,
  fermataBottomY,
  levelStackRows,
  marksWidthPx,
  resolveNoteMarks,
  signBlock,
  signBlockBelow,
  splitArticulationForSigns,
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

describe('signs side by side', () => {
  const row = resolveNoteMarks({
    sign: ['circle', 'plus'],
    signDirection: 'horizontal',
    fingering: null,
    fingeringDirection: 'vertical',
    fingeringPlacement: 'above',
    fingeringRef: null,
  })!;
  const rowWidth =
    SIGN_CIRCLE_DIAMETER_PX + SIGN_ROW_GAP_PX + SIGN_CROSS_SIZE_PX;

  it('take one item of the stack, as tall as the tallest sign, and its width', () => {
    expect(aboveMarkHeightsPx(row)).toEqual([SIGN_CROSS_SIZE_PX]);
    expect(marksWidthPx(row)).toBeCloseTo(rowWidth);
  });

  it('sit on one middle, centred on the head, read left to right', () => {
    const block = signBlock(row, 100, 50)!;
    expect(block.left).toBeCloseTo(100 - rowWidth / 2);
    expect(block.right).toBeCloseTo(100 + rowWidth / 2);
    expect(block.bottom.left).toBeCloseTo(block.left);
    expect(block.middleY).toBeCloseTo(50 - SIGN_CROSS_SIZE_PX / 2);
    expect(block.centers.map(({ y }) => y)).toEqual([
      block.middleY,
      block.middleY,
    ]);
    expect(block.centers[0].x).toBeLessThan(block.centers[1].x);
  });

  it('stack upward otherwise: the bottom sign first, the top one last', () => {
    const stacked = { ...row, signsHorizontal: false };
    const block = signBlock(stacked, 100, 50)!;
    expect(block.bottom).toEqual({
      left: 100 - SIGN_CIRCLE_DIAMETER_PX / 2,
      centerY: 50 - SIGN_CIRCLE_DIAMETER_PX / 2,
    });
    expect(block.top.centerY).toBeCloseTo(
      50 - SIGN_CIRCLE_DIAMETER_PX - SIGN_GAP_PX - SIGN_CROSS_SIZE_PX / 2
    );
    expect(block.right).toBeCloseTo(100 + SIGN_CROSS_SIZE_PX / 2);
    expect(signBlock({ ...stacked, signs: [] }, 100, 50)).toBeNull();
  });
});

describe('levelStackRows', () => {
  it('levels entries joined by a sign arrow whatever lies between', () => {
    expect(levelStackRows([90, null, 60], true, [[0, 2]])).toEqual([
      60,
      null,
      60,
    ]);
  });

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

describe('splitArticulationForSigns', () => {
  const signs = resolveNoteMarks({
    sign: ['plus'],
    fingering: null,
    fingeringDirection: 'vertical',
    fingeringPlacement: 'above',
    fingeringRef: null,
  });
  const reference = resolveNoteMarks({
    sign: null,
    fingering: null,
    fingeringDirection: 'vertical',
    fingeringPlacement: 'above',
    fingeringRef: '3',
  });
  const split = (
    articulation: Parameters<
      typeof splitArticulationForSigns
    >[0]['articulation'],
    marks = signs,
    stress: 'stressed' | null = null
  ) =>
    splitArticulationForSigns({
      articulation,
      stress,
      marks,
      articulationAbove: true,
    });

  it.each([
    ['staccato', 'staccato', null],
    ['staccatissimo', 'staccatissimo', null],
    ['tenuto', 'tenuto', null],
    ['portato', 'portato', null],
    ['tenuto-staccatissimo', 'tenuto-staccatissimo', null],
    ['accent', null, 'accent'],
    ['marcato', null, 'marcato'],
    ['accent-staccato', 'staccato', 'accent'],
    ['accent-staccatissimo', 'staccatissimo', 'accent'],
    ['accent-tenuto', 'tenuto', 'accent'],
    ['accent-portato', 'portato', 'accent'],
    ['accent-tenuto-staccatissimo', 'tenuto-staccatissimo', 'accent'],
    ['marcato-staccato', 'staccato', 'marcato'],
    ['marcato-staccatissimo', 'staccatissimo', 'marcato'],
    ['marcato-tenuto', 'tenuto', 'marcato'],
    ['marcato-portato', 'portato', 'marcato'],
    ['marcato-tenuto-staccatissimo', 'tenuto-staccatissimo', 'marcato'],
  ] as const)(
    'keeps the length marks of %s inside the signs, a stress mark outside',
    (articulation, inside, outside) => {
      const result = split(articulation);
      expect(result.inside.articulation).toBe(inside);
      expect(result.outside.articulation).toBe(outside);
      expect(result.fermata).toBe(false);
    }
  );

  it.each([
    ['fermata', null, null],
    ['accent-fermata', null, 'accent'],
    ['marcato-fermata', null, 'marcato'],
  ] as const)(
    'puts the fermata of %s on top of the stack',
    (articulation, inside, outside) => {
      const result = split(articulation);
      expect(result.inside.articulation).toBe(inside);
      expect(result.outside.articulation).toBe(outside);
      expect(result.fermata).toBe(true);
    }
  );

  it('moves a stress mark outside the signs with the accent', () => {
    const result = split(null, signs, 'stressed');
    expect(result.inside.stress).toBeNull();
    expect(result.outside.stress).toBe('stressed');
  });

  it('lifts a fermata over a fingering reference but leaves an accent under it', () => {
    const result = split('accent-fermata', reference);
    expect(result.inside.articulation).toBe('accent');
    expect(result.outside.articulation).toBeNull();
    expect(result.fermata).toBe(true);
  });

  it('splits nothing without marks above or below the head', () => {
    expect(split('accent-fermata', null).inside.articulation).toBe(
      'accent-fermata'
    );
    const below = splitArticulationForSigns({
      articulation: 'accent-fermata',
      stress: null,
      marks: signs,
      articulationAbove: false,
    });
    expect(below.inside.articulation).toBe('accent-fermata');
    expect(below.fermata).toBe(false);
  });

  it('stacks tenuto, then plus, then accent', () => {
    expect(aboveMarkHeightsPx(signs!, 7)).toEqual([signHeightPx('plus'), 7]);
  });
});

describe('fermataBottomY', () => {
  it('sits a gap above the stack', () => {
    expect(fermataBottomY(100, [])).toBe(100 - SIGN_GAP_PX);
  });

  it('rises over a slur reaching higher than the stack', () => {
    expect(fermataBottomY(100, [80, 120])).toBeCloseTo(
      80 - CURVE_MID_THICKNESS_PX / 2 - SIGN_GAP_PX
    );
  });
});

describe('signBlockBelow', () => {
  const marks = (sign: NoteSign[], horizontal = false) =>
    resolveNoteMarks({
      sign,
      signDirection: horizontal ? 'horizontal' : 'vertical',
      fingering: null,
      fingeringDirection: 'vertical',
      fingeringPlacement: 'above',
      fingeringRef: null,
    })!;

  it('stacks down from its top, the first sign nearest the heads', () => {
    const block = signBlockBelow(marks(['plus', 'circle']), 50, 100)!;
    const [first, second] = block.centers;
    expect(first.y).toBeCloseTo(100 + signHeightPx('plus') / 2);
    expect(second.y).toBeGreaterThan(first.y);
    expect(block.bottom.centerY).toBe(first.y);
    expect(block.top.centerY).toBe(second.y);
    expect(block.middleY).toBeCloseTo(
      100 + stackHeightPx([signHeightPx('plus'), signHeightPx('circle')]) / 2
    );
  });

  it('keeps a row of signs on one line', () => {
    const block = signBlockBelow(marks(['circle', 'plus'], true), 50, 100)!;
    expect(new Set(block.centers.map(({ y }) => y)).size).toBe(1);
    expect(signBlockBelow(marks([]), 50, 100)).toBeNull();
  });
});
