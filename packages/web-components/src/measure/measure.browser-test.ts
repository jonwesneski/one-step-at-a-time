import { expect, type Page, test } from '@playwright/test';
import { resizeHost, waitForRedrawCycle } from '../../test-fixtures/helpers';
import {
  segmentIntersectsRect,
  sliceConvexPolygon,
} from '../rules/connectorPlacementRules';
import type { NoteLetterOctave } from '../types/elements';
import type { DurationType, Note, Octave } from '../types/theory';
import {
  MUSIC_CHORD,
  MUSIC_COMPOSITION,
  MUSIC_MEASURE,
  MUSIC_NOTE,
  MUSIC_REST,
  MUSIC_STAFF,
  MUSIC_TUPLET,
  MUSIC_VOICE,
} from '../utils/consts';
import {
  BRACKET_LINE_OVERHANG_PX,
  DOUBLE_STEMMED_BEAM_MIN_STEM_PX,
  DYNAMICS_CHAR_WIDTH_PX,
  HAIRPIN_BEAM_CLEARANCE_PX,
  HAIRPIN_MIN_ROUTE_SLANT_RADIANS,
  HAIRPIN_NOTE_CLEARANCE_PX,
  HAIRPIN_ROUTE_OUTSIDE_CLEARANCE_PX,
  OCTAVE_SIGN_BEAM_CLEARANCE_PX,
  REST_BEAM_CLEARANCE_PX,
  SLUR_BEAM_SLICE_WIDTH_PX,
  SLUR_OBSTACLE_CLEARANCE_PX,
  STAFF_LINE_SPACING,
  STAFF_TOP_LINE_Y,
  VERTICAL_OVERFLOW_CLEARANCE_PX,
} from '../utils/notationDimensions';
import { getFirstBallYPx, hookCountMap } from '../utils/svgCreator/rest';

// A rest's element.style.top positions its own box-top, not its visible
// glyph feature (the ball position, here) directly — see restRules.ts's
// restGlyphOffsetFromBoxTop. Tests below that assert a rest's real
// rendered position relative to the beam account for this offset.
const EIGHTH_REST_GLYPH_OFFSET = getFirstBallYPx(hookCountMap.eighth);

const MIN_NOTE_WIDTH = 20;
const LEADING_NOTE_GAP = 10;
const PIXELS_PER_BEAT = 160;
const MEASURE_MIN_WIDTH = 100;
// Whole-note-fraction duration factors, mirroring rules/theoryConsts.ts.
const DURATION_FACTOR: Partial<Record<DurationType, number>> = {
  'double-whole': 2,
  whole: 1,
  half: 0.5,
  quarter: 0.25,
  eighth: 0.125,
  sixteenth: 0.0625,
  thirtysecond: 0.03125,
  sixtyfourth: 0.015625,
  hundredtwentyeighth: 0.0078125,
};
// Natural-width contribution (advance) of one entry of the given duration:
// its beat-proportional weight, floored at MIN_NOTE_WIDTH.
function entryNatural(duration: DurationType): number {
  return Math.max(
    MIN_NOTE_WIDTH,
    (DURATION_FACTOR[duration] ?? 0) * PIXELS_PER_BEAT
  );
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

interface FlexValues {
  grow: number;
  shrink: number;
  basis: number;
}

function parseFlex(flexValue: string): FlexValues {
  const parts = flexValue.split(' ');
  return {
    grow: parseFloat(parts[0]),
    shrink: parseFloat(parts[1]),
    basis: parseFloat(parts[2]),
  };
}

async function readMeasureFlex(page: Page): Promise<FlexValues> {
  const flexString = await page.evaluate((measureTag) => {
    const measure = document.querySelector(measureTag) as HTMLElement | null;
    if (measure === null) {
      throw new Error(`${measureTag} not found`);
    }
    return measure.style.flex;
  }, MUSIC_MEASURE);
  return parseFlex(flexString);
}

async function readMeasureMinWidth(page: Page): Promise<number> {
  return page.evaluate((measureTag) => {
    const measure = document.querySelector(measureTag) as HTMLElement | null;
    if (measure === null) {
      throw new Error(`${measureTag} not found`);
    }
    return parseFloat(measure.style.minWidth);
  }, MUSIC_MEASURE);
}

async function readDescribeEndX(page: Page): Promise<number> {
  return page.evaluate((staffTag) => {
    const staff = document.querySelector(staffTag) as
      | (Element & { describeEndX: number })
      | null;
    if (staff === null) {
      throw new Error(`${staffTag} not found`);
    }
    return staff.describeEndX;
  }, MUSIC_STAFF);
}

async function buildMeasureWithNotes(
  page: Page,
  duration: DurationType,
  noteValues: NoteLetterOctave[]
): Promise<void> {
  await page.evaluate(
    ({
      duration,
      noteValues,
      compositionTag,
      measureTag,
      staffTag,
      noteTag,
    }) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = '';
      host.style.width = '900px';
      const composition = document.createElement(compositionTag);
      const measure = document.createElement(measureTag);
      const staff = document.createElement(staffTag);
      for (const value of noteValues) {
        const note = document.createElement(noteTag);
        note.setAttribute('note', value[0]);
        note.setAttribute('octave', value[1]);
        note.setAttribute('duration', duration);
        staff.appendChild(note);
      }
      measure.appendChild(staff);
      composition.appendChild(measure);
      host.appendChild(composition);
    },
    {
      duration,
      noteValues,
      compositionTag: MUSIC_COMPOSITION,
      measureTag: MUSIC_MEASURE,
      staffTag: MUSIC_STAFF,
      noteTag: MUSIC_NOTE,
    }
  );
}

const ONE_NOTE: NoteLetterOctave[] = ['C4'];
const FOUR_NOTES: NoteLetterOctave[] = ['C4', 'D4', 'E4', 'F4'];
const EIGHT_NOTES: NoteLetterOctave[] = [
  'C4',
  'D4',
  'E4',
  'F4',
  'G4',
  'A4',
  'B4',
  'C5',
];
const ELEVEN_NOTES: NoteLetterOctave[] = [
  'C4',
  'D4',
  'E4',
  'F4',
  'G4',
  'A4',
  'B4',
  'C5',
  'D5',
  'E5',
  'F5',
];
const FIFTEEN_NOTES: NoteLetterOctave[] = [
  'C4',
  'D4',
  'E4',
  'F4',
  'G4',
  'A4',
  'B4',
  'C5',
  'D5',
  'E5',
  'F5',
  'G5',
  'A5',
  'B5',
  'C6',
];
// 16 × MIN_NOTE_WIDTH (20) = 320px, guaranteeing minWidth > 300 regardless of describeEndX
const SIXTEEN_NOTES: NoteLetterOctave[] = [
  'C4',
  'D4',
  'E4',
  'F4',
  'G4',
  'A4',
  'B4',
  'C5',
  'D5',
  'E5',
  'F5',
  'G5',
  'A5',
  'B5',
  'C6',
  'D6',
];

test.describe(`${MUSIC_MEASURE} min-width layout`, () => {
  test('single whole note — basis is describeEndX + leadingGap + strut + slack, grow equals basis', async ({
    page,
  }) => {
    await buildMeasureWithNotes(page, 'whole', ONE_NOTE);
    await waitForRedrawCycle(page);

    const flex = await readMeasureFlex(page);
    const minWidth = await readMeasureMinWidth(page);
    const describeEndX = await readDescribeEndX(page);

    expect(
      Math.abs(
        flex.basis - (describeEndX + LEADING_NOTE_GAP + entryNatural('whole'))
      )
    ).toBeLessThanOrEqual(1);
    // uniform-stretch invariant: grow and basis are kept equal
    expect(flex.grow).toBeCloseTo(flex.basis, 5);
    // min-width is the collision strut, floored at MEASURE_MIN_WIDTH
    expect(
      Math.abs(
        minWidth -
          Math.max(
            describeEndX + LEADING_NOTE_GAP + MIN_NOTE_WIDTH,
            MEASURE_MIN_WIDTH
          )
      )
    ).toBeLessThanOrEqual(1);
  });

  test('basis scales linearly with note count — delta = noteCount × (strut + slack)', async ({
    page,
  }) => {
    await buildMeasureWithNotes(page, 'quarter', ONE_NOTE);
    await waitForRedrawCycle(page);
    const flex1 = await readMeasureFlex(page);

    await buildMeasureWithNotes(page, 'quarter', FOUR_NOTES);
    await waitForRedrawCycle(page);
    const flex4 = await readMeasureFlex(page);

    expect(flex4.basis - flex1.basis).toBeCloseTo(
      3 * entryNatural('quarter'),
      0
    );
  });

  test('a bar whose last notes are shorter than the rest — basis widens so they keep their places', async ({
    page,
  }) => {
    await buildMeasureWithNotes(page, 'eighth', EIGHT_NOTES);
    await waitForRedrawCycle(page);
    const evenly = await readMeasureFlex(page);
    const natural =
      (await readDescribeEndX(page)) +
      LEADING_NOTE_GAP +
      8 * entryNatural('eighth');
    expect(evenly.basis).toBeLessThan(natural + MIN_NOTE_WIDTH);

    await page.evaluate((noteTag) => {
      const notes = Array.from(document.querySelectorAll(noteTag));
      notes[0].setAttribute('duration', 'half' satisfies DurationType);
      notes.slice(1, 4).forEach((note) => note.remove());
      notes[7].setAttribute('duration', 'sixteenth' satisfies DurationType);
      notes[7].after(notes[7].cloneNode());
    }, MUSIC_NOTE);
    await waitForRedrawCycle(page);
    const shortEnd = await readMeasureFlex(page);
    expect(shortEnd.basis).toBeGreaterThan(evenly.basis + MIN_NOTE_WIDTH);
  });

  test('16 hundredtwentyeighth notes — basis exceeds old 300px cap (regression)', async ({
    page,
  }) => {
    await buildMeasureWithNotes(page, 'hundredtwentyeighth', SIXTEEN_NOTES);
    await waitForRedrawCycle(page);

    const flex = await readMeasureFlex(page);
    const describeEndX = await readDescribeEndX(page);

    expect(flex.basis).toBeGreaterThan(300);
    // The last note's head and the gap after it take more than its strut.
    const strut =
      describeEndX +
      LEADING_NOTE_GAP +
      16 * entryNatural('hundredtwentyeighth');
    expect(flex.basis).toBeGreaterThanOrEqual(Math.floor(strut));
    expect(flex.basis).toBeLessThan(strut + MIN_NOTE_WIDTH);
  });

  test('notes do not bleed — the staff is wide enough for 15 hundredtwentyeighth notes', async ({
    page,
  }) => {
    await buildMeasureWithNotes(page, 'hundredtwentyeighth', FIFTEEN_NOTES);
    await waitForRedrawCycle(page);

    const { staffWidth, describeEndX } = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag) as
        | (Element & { describeEndX: number })
        | null;
      if (staff === null) {
        throw new Error('staff not found');
      }
      return {
        staffWidth: staff.getBoundingClientRect().width,
        describeEndX: staff.describeEndX,
      };
    }, MUSIC_STAFF);

    // beat-proportional spacing is never negative — the staff always renders
    // at least its natural width, so there is no "spare width" to run out of
    const remainingWidth = staffWidth - describeEndX - LEADING_NOTE_GAP;
    expect(remainingWidth).toBeGreaterThanOrEqual(15 * MIN_NOTE_WIDTH);
  });

  test('two staves — measure uses the larger natural width and the larger strut', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);

        const slowStaff = document.createElement(staffTag);
        const wholeNote = document.createElement(noteTag);
        wholeNote.setAttribute('note', ('C4' satisfies NoteLetterOctave)[0]);
        wholeNote.setAttribute('octave', ('C4' satisfies NoteLetterOctave)[1]);
        wholeNote.setAttribute('duration', 'whole' satisfies DurationType);
        slowStaff.appendChild(wholeNote);

        const fastStaff = document.createElement(staffTag);
        const fastPitches: NoteLetterOctave[] = [
          'C4',
          'D4',
          'E4',
          'F4',
          'G4',
          'A4',
          'B4',
          'C5',
        ];
        for (let i = 0; i < 16; i++) {
          const value = fastPitches[i % fastPitches.length];
          const note = document.createElement(noteTag);
          note.setAttribute('note', value[0]);
          note.setAttribute('octave', value[1]);
          note.setAttribute('duration', 'sixteenth' satisfies DurationType);
          fastStaff.appendChild(note);
        }

        measure.appendChild(slowStaff);
        measure.appendChild(fastStaff);
        composition.appendChild(measure);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
      }
    );
    await waitForRedrawCycle(page);

    const flex = await readMeasureFlex(page);
    const minWidth = await readMeasureMinWidth(page);
    const describeEndX = await readDescribeEndX(page);

    // fast staff (16 sixteenths, each entry floored at MIN_NOTE_WIDTH) drives
    // the natural width via its entry count; slow staff (1 whole note) has
    // the larger single-entry natural width, but the sixteenths staff's
    // total still wins
    const naturalFor16Sixteenths =
      describeEndX + LEADING_NOTE_GAP + 16 * entryNatural('sixteenth');
    const naturalFor1Whole =
      describeEndX + LEADING_NOTE_GAP + entryNatural('whole');
    const strutFor16Notes =
      describeEndX + LEADING_NOTE_GAP + 16 * MIN_NOTE_WIDTH;

    expect(naturalFor16Sixteenths).toBeGreaterThan(naturalFor1Whole);
    expect(flex.basis).toBeGreaterThanOrEqual(
      Math.floor(naturalFor16Sixteenths)
    );
    expect(flex.basis).toBeLessThan(naturalFor16Sixteenths + MIN_NOTE_WIDTH);
    expect(minWidth).toBeGreaterThanOrEqual(Math.floor(strutFor16Notes));
    expect(minWidth).toBeLessThan(strutFor16Notes + MIN_NOTE_WIDTH);
    expect(flex.basis).toBeGreaterThan(naturalFor1Whole);
  });

  test('two staves — same-beat entries land at the same X across the grand staff', async ({
    page,
  }) => {
    // Beat-proportional spacing uses the same fixed formula on every staff,
    // so entries on the same beat should align across sibling staves with no
    // explicit coordination code — this is the direct verification of that.
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);

        // treble: two half notes (beats 0 and 2)
        const trebleStaff = document.createElement(staffTag);
        trebleStaff.setAttribute('clef', 'treble');
        for (const value of ['C4', 'E4'] as NoteLetterOctave[]) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', value[0]);
          note.setAttribute('octave', value[1]);
          note.setAttribute('duration', 'half' satisfies DurationType);
          trebleStaff.appendChild(note);
        }

        // bass: four quarter notes (beats 0, 1, 2, 3) — beats 0 and 2 are
        // shared with the treble staff's two half notes
        const bassStaff = document.createElement(staffTag);
        bassStaff.setAttribute('clef', 'bass');
        for (const value of ['C3', 'D3', 'E3', 'F3'] as NoteLetterOctave[]) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', value[0]);
          note.setAttribute('octave', value[1]);
          note.setAttribute('duration', 'quarter' satisfies DurationType);
          bassStaff.appendChild(note);
        }

        measure.appendChild(trebleStaff);
        measure.appendChild(bassStaff);
        composition.appendChild(measure);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
      }
    );
    await waitForRedrawCycle(page);

    const [trebleLefts, bassLefts] = await page.evaluate((staffTag) => {
      const staves = Array.from(document.querySelectorAll(staffTag));
      return staves.map((staff) =>
        Array.from(staff.querySelectorAll('music-note')).map(
          (note) => note.getBoundingClientRect().left
        )
      );
    }, MUSIC_STAFF);

    // beat 0: treble[0] and bass[0]
    expect(trebleLefts[0]).toBeCloseTo(bassLefts[0], 0);
    // beat 2: treble[1] and bass[2]
    expect(trebleLefts[1]).toBeCloseTo(bassLefts[2], 0);
  });

  test('flex-grow increases monotonically as note count grows', async ({
    page,
  }) => {
    const noteCounts: NoteLetterOctave[][] = [
      ONE_NOTE,
      FOUR_NOTES,
      ELEVEN_NOTES,
      FIFTEEN_NOTES,
    ];

    const grows: number[] = [];
    for (const noteValues of noteCounts) {
      await buildMeasureWithNotes(page, 'quarter', noteValues);
      await waitForRedrawCycle(page);
      const flex = await readMeasureFlex(page);
      grows.push(flex.grow);
    }

    for (let i = 1; i < grows.length; i++) {
      expect(grows[i]).toBeGreaterThanOrEqual(grows[i - 1]);
    }
  });
});

test.describe(`${MUSIC_MEASURE} group connectors`, () => {
  async function buildMeasuresWithStaves(
    page: Page,
    measures: (string | null)[][],
    hostWidth = 900,
    standalone = false
  ): Promise<void> {
    await page.evaluate(
      ({
        compositionTag,
        measureTag,
        staffTag,
        noteTag,
        measures,
        hostWidth,
        standalone,
      }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = `${hostWidth}px`;
        // Standalone skips the <music-composition> wrapper entirely, so
        // measures attach directly to #host — this is what exercises a bare
        // <music-measure> the way measure.stories.ts's GrandStaves story does.
        const measureParent = standalone
          ? host
          : document.createElement(compositionTag);

        for (const staffGroups of measures) {
          const measure = document.createElement(measureTag);
          for (const group of staffGroups) {
            const staff = document.createElement(staffTag);
            if (group !== null) {
              staff.setAttribute('group', group);
            }
            const note = document.createElement(noteTag);
            note.setAttribute('note', 'C');
            note.setAttribute('octave', '4');
            note.setAttribute('duration', 'whole');
            staff.appendChild(note);
            measure.appendChild(staff);
          }
          measureParent.appendChild(measure);
        }

        if (!standalone) {
          host.appendChild(measureParent);
        }
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        measures,
        hostWidth,
        standalone,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  async function buildMeasureWithStaves(
    page: Page,
    staffGroups: (string | null)[]
  ): Promise<void> {
    await buildMeasuresWithStaves(page, [staffGroups]);
  }

  async function readGroupConnectorGlyphs(
    page: Page
  ): Promise<{ tag: string; className: string }[]> {
    return page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      const container = measure?.shadowRoot?.querySelector('.group-connectors');
      if (!container) {
        return [];
      }
      return Array.from(container.children).map((el) => ({
        tag: el.tagName,
        className: el.getAttribute('class') ?? '',
      }));
    }, MUSIC_MEASURE);
  }

  // Groups every measure's .group-connectors glyph count by visual row
  // (same top-diff-tolerance technique as composition.ts's
  // #computeMeasureRows), so assertions don't need to know exactly how many
  // measures fit per row.
  async function readGroupConnectorGlyphCountsByRow(
    page: Page
  ): Promise<number[][]> {
    return page.evaluate((measureTag) => {
      const measures = Array.from(
        document.querySelectorAll(measureTag)
      ) as HTMLElement[];
      const rows: { top: number; glyphCounts: number[] }[] = [];
      for (const measure of measures) {
        const top = measure.getBoundingClientRect().top;
        const container =
          measure.shadowRoot?.querySelector('.group-connectors');
        const glyphCount = container ? container.children.length : 0;
        const existingRow = rows.find((r) => Math.abs(r.top - top) <= 5);
        if (existingRow === undefined) {
          rows.push({ top, glyphCounts: [glyphCount] });
        } else {
          existingRow.glyphCounts.push(glyphCount);
        }
      }
      return rows.map((r) => r.glyphCounts);
    }, MUSIC_MEASURE);
  }

  test('a grand-staff pair renders exactly one brace glyph', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['grand', null]);
    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs).toHaveLength(1);
    expect(glyphs[0].className).toContain('brace');
  });

  test('a bracket pair renders exactly one bracket glyph', async ({ page }) => {
    await buildMeasureWithStaves(page, ['bracket', null]);
    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs).toHaveLength(1);
    expect(glyphs[0].className).toContain('bracket');
  });

  test('a bracket before a grouped staff encloses its staff alone', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, [null, 'bracket', 'grand', null]);
    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs.map((glyph) => glyph.className)).toEqual([
      expect.stringContaining('bracket'),
      expect.stringContaining('brace'),
    ]);
  });

  test('two independent grand-staff pairs in one measure render two brace glyphs', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['grand', null, 'grand', null]);
    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs).toHaveLength(2);
    expect(glyphs.every((g) => g.className.includes('brace'))).toBe(true);
  });

  test('a grouped staff with no next sibling renders no connector', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, [null, 'grand']);
    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs).toHaveLength(0);
  });

  test('ungrouped staves render no group connector', async ({ page }) => {
    await buildMeasureWithStaves(page, [null, null]);
    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs).toHaveLength(0);
  });

  test("a bracket's hook tip sits past the barline, closer than the old flush position", async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['bracket', null]);
    const rects = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      const shadow = measure?.shadowRoot;
      const bracket = shadow?.querySelector('.group-connectors svg.bracket');
      const stem = bracket?.querySelector('rect');
      const barline = shadow?.querySelector<HTMLElement>('.staff-connector');
      return {
        bracketRight: bracket?.getBoundingClientRect().right ?? null,
        stemRight: stem?.getBoundingClientRect().right ?? null,
        barlineLeft: barline?.getBoundingClientRect().left ?? null,
      };
    }, MUSIC_MEASURE);

    expect(rects.bracketRight).not.toBeNull();
    expect(rects.stemRight).not.toBeNull();
    expect(rects.barlineLeft).not.toBeNull();

    // The hook tip now overlaps slightly past the barline instead of
    // landing exactly flush against it.
    expect(rects.bracketRight as number).toBeGreaterThan(
      rects.barlineLeft as number
    );
    // The stem (the visually-dominant straight part) sits well within the
    // old ~13.76-18.76px flush-position gap, not right at its outer edge.
    expect(
      (rects.barlineLeft as number) - (rects.stemRight as number)
    ).toBeLessThan(14);
  });

  test("a bracket's top/bottom hooks clear the first/last staff lines instead of sitting level with them", async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['bracket', null]);
    const rects = await page.evaluate(
      ({ measureTag, staffTag }) => {
        const measure = document.querySelector(measureTag);
        const shadow = measure?.shadowRoot;
        const bracket = shadow?.querySelector('.group-connectors svg.bracket');
        // The SVG's own getBoundingClientRect() reflects its declared
        // width/height box, not the hook paths' painted ink that overflows
        // it (top hook draws above y=0, bottom hook below y=height) — read
        // the actual top/bottom hook <path> elements instead.
        const hookPaths =
          bracket?.querySelectorAll('path:not(.connector-ink)') ?? [];
        const topHook = hookPaths[0];
        const bottomHook = hookPaths[hookPaths.length - 1];
        const staffContainers = Array.from(
          measure?.querySelectorAll(staffTag) ?? []
        )
          .map((staff) =>
            staff.shadowRoot?.querySelector<HTMLElement>('.staff-container')
          )
          .filter((el): el is HTMLElement => el !== null && el !== undefined);
        const firstStaffLine = staffContainers[0];
        const lastStaffLine = staffContainers[staffContainers.length - 1];
        return {
          hookTop: topHook?.getBoundingClientRect().top ?? null,
          hookBottom: bottomHook?.getBoundingClientRect().bottom ?? null,
          firstStaffLineTop:
            firstStaffLine?.getBoundingClientRect().top ?? null,
          lastStaffLineBottom:
            lastStaffLine?.getBoundingClientRect().bottom ?? null,
        };
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF }
    );

    expect(rects.hookTop).not.toBeNull();
    expect(rects.hookBottom).not.toBeNull();
    expect(rects.firstStaffLineTop).not.toBeNull();
    expect(rects.lastStaffLineBottom).not.toBeNull();

    // The bracket's top hook must clear the first staff's top line by a
    // visible margin, not just barely graze it.
    expect(rects.firstStaffLineTop as number).toBeGreaterThan(
      (rects.hookTop as number) + 2
    );
    // Symmetrically, the bottom hook must clear the last staff's bottom line.
    expect(rects.hookBottom as number).toBeGreaterThan(
      (rects.lastStaffLineBottom as number) + 2
    );
  });

  test("a bracket's stem overhangs the first and last staff lines by the same amount", async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['bracket', null]);
    const edges = await page.evaluate(
      ({ measureTag, staffTag }) => {
        const measure = document.querySelector(measureTag);
        const stem = measure?.shadowRoot
          ?.querySelector('.group-connectors svg.bracket rect')
          ?.getBoundingClientRect();
        const lines = Array.from(measure?.querySelectorAll(staffTag) ?? []).map(
          (staff) =>
            staff.shadowRoot
              ?.querySelector('.staff-container')
              ?.getBoundingClientRect()
        );
        const first = lines[0];
        const last = lines[lines.length - 1];
        if (!stem || !first || !last) {
          throw new Error('bracket not ready');
        }
        return {
          above: first.top - stem.top,
          below: stem.bottom - last.bottom,
        };
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF }
    );

    expect(edges.above).toBeCloseTo(BRACKET_LINE_OVERHANG_PX, 0);
    expect(edges.below).toBeCloseTo(BRACKET_LINE_OVERHANG_PX, 0);
  });

  test('a grand-staff pair connector height matches its 2 staves, not the whole measure', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['grand', null, null]);
    const heights = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      const shadow = measure?.shadowRoot;
      const brace = shadow?.querySelector('.group-connectors svg.brace');
      const barline = shadow?.querySelector<HTMLElement>('.staff-connector');
      return {
        braceHeight: brace ? Number(brace.getAttribute('height')) : null,
        barlineHeight: barline ? parseFloat(barline.style.height) : null,
      };
    }, MUSIC_MEASURE);

    expect(heights.braceHeight).not.toBeNull();
    expect(heights.barlineHeight).not.toBeNull();
    // The brace only spans 2 of the 3 staves, so it must be shorter than the
    // barline that spans all 3.
    expect(heights.braceHeight as number).toBeLessThan(
      heights.barlineHeight as number
    );
  });

  test('a grouped measure reserves left margin for its group connector', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['grand', null]);
    const withGroup = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag) as HTMLElement | null;
      return {
        hasClass: measure?.classList.contains('has-group-connector') ?? false,
        marginLeft: measure
          ? parseFloat(getComputedStyle(measure).marginLeft)
          : null,
      };
    }, MUSIC_MEASURE);
    expect(withGroup.hasClass).toBe(true);
    expect(withGroup.marginLeft).toBeGreaterThan(0);

    await buildMeasureWithStaves(page, [null, null]);
    const withoutGroup = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag) as HTMLElement | null;
      return measure?.classList.contains('has-group-connector') ?? false;
    }, MUSIC_MEASURE);
    expect(withoutGroup).toBe(false);
  });

  test('a standalone grand-staff measure (no <music-composition> ancestor) reserves its own left margin and its brace is not clipped', async ({
    page,
  }) => {
    await buildMeasuresWithStaves(page, [['grand', null]], 900, true);

    const result = await page.evaluate(
      ({ measureTag }) => {
        const measure = document.querySelector(
          measureTag
        ) as HTMLElement | null;
        const brace = measure?.shadowRoot?.querySelector(
          '.group-connectors svg.brace'
        );
        return {
          hasClass: measure?.classList.contains('has-group-connector') ?? false,
          marginLeft: measure
            ? parseFloat(getComputedStyle(measure).marginLeft)
            : null,
          braceLeft: brace?.getBoundingClientRect().left ?? null,
        };
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(result.hasClass).toBe(true);
    expect(result.marginLeft).toBeGreaterThan(0);
    expect(result.braceLeft).not.toBeNull();
    // The brace's negative `left` offset must land within the reserved
    // margin, not spill past the measure's own left edge / the viewport.
    expect(result.braceLeft as number).toBeGreaterThanOrEqual(0);
  });

  test('multiple measures sharing a row render the group connector only on the first measure of that row', async ({
    page,
  }) => {
    // 3 whole-note measures comfortably fit under the 900px composition
    // width cap, so all three land on one row.
    await buildMeasuresWithStaves(page, [
      ['grand', null],
      ['grand', null],
      ['grand', null],
    ]);

    const rows = await readGroupConnectorGlyphCountsByRow(page);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual([1, 0, 0]);
  });

  test('after a resize wraps measures into their own rows, each row shows exactly one brace on its own first measure', async ({
    page,
  }) => {
    await buildMeasuresWithStaves(page, [
      ['grand', null],
      ['grand', null],
      ['grand', null],
      ['grand', null],
    ]);

    const wideRows = await readGroupConnectorGlyphCountsByRow(page);
    expect(wideRows).toHaveLength(1);
    expect(wideRows[0]).toEqual([1, 0, 0, 0]);

    // Well under a single measure's own minimum footprint, so each measure
    // is forced onto its own row.
    await resizeHost(page, 150);

    const narrowRows = await readGroupConnectorGlyphCountsByRow(page);
    expect(narrowRows.length).toBeGreaterThan(1);
    for (const row of narrowRows) {
      expect(row).toEqual([1]);
    }
  });

  test('brace glyphs are cleared from measures that lose first-in-row status when widening back', async ({
    page,
  }) => {
    await buildMeasuresWithStaves(
      page,
      [
        ['grand', null],
        ['grand', null],
        ['grand', null],
      ],
      150
    );

    const narrowRows = await readGroupConnectorGlyphCountsByRow(page);
    expect(narrowRows.length).toBeGreaterThan(1);
    for (const row of narrowRows) {
      expect(row).toEqual([1]);
    }

    await resizeHost(page, 900);

    const wideRows = await readGroupConnectorGlyphCountsByRow(page);
    expect(wideRows).toHaveLength(1);
    // Only the first measure keeps a glyph: measures 2 and 3 had one while
    // first in their own row at 150px, and lose it once back in measure 1's.
    expect(wideRows[0]).toEqual([1, 0, 0]);
  });

  test('setting `group` on an already-connected staff immediately draws a connector, without a resize', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, [null, null]);
    expect(await readGroupConnectorGlyphs(page)).toHaveLength(0);

    await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      staff?.setAttribute('group', 'grand');
    }, MUSIC_STAFF);

    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs).toHaveLength(1);
    expect(glyphs[0].className).toContain('brace');
  });

  test('clearing `group` on an already-connected staff immediately removes its connector, without a resize', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, ['grand', null]);
    expect(await readGroupConnectorGlyphs(page)).toHaveLength(1);

    await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      staff?.removeAttribute('group');
    }, MUSIC_STAFF);

    expect(await readGroupConnectorGlyphs(page)).toHaveLength(0);
  });

  test('changing `group-id` to merge two independent bracket spans immediately redraws a single bracket, without a resize', async ({
    page,
  }) => {
    // Two independent 2-staff brackets, each already scoped by its own
    // `group-id` at creation time (a valid starting layout).
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);
        for (const groupId of ['pair-a', 'pair-a', 'pair-b', 'pair-b']) {
          const staff = document.createElement(staffTag);
          staff.setAttribute('group', 'bracket');
          staff.setAttribute('group-id', groupId);
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'C');
          note.setAttribute('octave', '4');
          note.setAttribute('duration', 'whole');
          staff.appendChild(note);
          measure.appendChild(staff);
        }
        composition.appendChild(measure);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expect(await readGroupConnectorGlyphs(page)).toHaveLength(2);

    await page.evaluate(
      ({ staffTag }) => {
        const staves = Array.from(document.querySelectorAll(staffTag));
        staves.forEach((staff) => staff.setAttribute('group-id', 'merged'));
      },
      { staffTag: MUSIC_STAFF }
    );

    const glyphs = await readGroupConnectorGlyphs(page);
    expect(glyphs).toHaveLength(1);
    expect(glyphs[0].className).toContain('bracket');
  });

  test('a measure reserves left margin immediately when `group` is set on an already-connected staff, without a resize', async ({
    page,
  }) => {
    await buildMeasureWithStaves(page, [null, null]);
    const before = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      return measure?.classList.contains('has-group-connector') ?? false;
    }, MUSIC_MEASURE);
    expect(before).toBe(false);

    await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      staff?.setAttribute('group', 'grand');
    }, MUSIC_STAFF);
    await waitForRedrawCycle(page);

    const after = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      return measure?.classList.contains('has-group-connector') ?? false;
    }, MUSIC_MEASURE);
    expect(after).toBe(true);
  });
});

test.describe(`${MUSIC_MEASURE} cross-staff arpeggio persistence`, () => {
  async function arpeggioConnectorState(
    page: Page
  ): Promise<{ connectors: number; endpointsSuppressed: boolean }> {
    return page.evaluate((measureTag) => {
      const measure = Array.from(document.querySelectorAll(measureTag)).find(
        (m) => m.querySelector('music-chord') !== null
      );
      const connectors =
        measure?.shadowRoot?.querySelectorAll('.arpeggio-connector').length ??
        0;
      const chords = Array.from(
        measure?.querySelectorAll('music-chord') ?? []
      ) as (Element & { renderArpeggioSign: boolean })[];
      return {
        connectors,
        endpointsSuppressed:
          chords.length === 2 && chords.every((c) => !c.renderArpeggioSign),
      };
    }, MUSIC_MEASURE);
  }

  test('a `number` change (measure renumbering) keeps the spanning sign and endpoint suppression', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        composition.setAttribute('time', '4/4');

        const grandMeasure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.setAttribute('group', 'grand');
        treble.setAttribute('time', '4/4');
        treble.innerHTML =
          '<music-chord id="top" chord="Cmaj" duration="whole" arpeggio="up"></music-chord>';
        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.setAttribute('time', '4/4');
        bass.innerHTML =
          '<music-chord chord="Cmaj" duration="whole" arpeggio-for="top">' +
          '<music-note note="C" octave="3"></music-note>' +
          '<music-note note="E" octave="3"></music-note>' +
          '<music-note note="G" octave="3"></music-note></music-chord>';
        grandMeasure.append(treble, bass);

        const plainMeasure = document.createElement(measureTag);
        const plainStaff = document.createElement(staffTag);
        plainStaff.setAttribute('clef', 'treble');
        plainStaff.setAttribute('time', '4/4');
        plainStaff.innerHTML =
          '<music-note note="C" octave="4" duration="whole"></music-note>';
        plainMeasure.appendChild(plainStaff);

        composition.append(grandMeasure, plainMeasure);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const initial = await arpeggioConnectorState(page);
    expect(initial.connectors).toBe(1);
    expect(initial.endpointsSuppressed).toBe(true);

    // Prepend a measure so the grand-staff measure is renumbered 1 -> 2,
    // firing its attributeChangedCallback('number') and rebuilding its shadow
    // DOM. No staff relayout or arpeggio event follows.
    await page.evaluate(
      ({ measureTag, staffTag }) => {
        const composition = document.querySelector('music-composition');
        const newMeasure = document.createElement(measureTag);
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        staff.setAttribute('time', '4/4');
        staff.innerHTML =
          '<music-note note="D" octave="4" duration="whole"></music-note>';
        newMeasure.appendChild(staff);
        composition?.insertBefore(newMeasure, composition.firstChild);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const grandMeasureNumber = await page.evaluate(
      (measureTag) =>
        document.querySelectorAll(measureTag)[1]?.getAttribute('number') ??
        null,
      MUSIC_MEASURE
    );
    expect(grandMeasureNumber).toBe('2');

    const afterRenumber = await arpeggioConnectorState(page);
    expect(afterRenumber.connectors).toBe(1);
    expect(afterRenumber.endpointsSuppressed).toBe(true);
  });
});

test.describe(`${MUSIC_MEASURE} cross-staff arpeggio hairpin re-reservation`, () => {
  async function buildGrandStaffSpan(
    page: Page,
    {
      upperHairpin,
      lowerHairpin,
    }: { upperHairpin: boolean; lowerHairpin: boolean }
  ): Promise<void> {
    await page.evaluate(
      ({
        compositionTag,
        measureTag,
        staffTag,
        upperHairpin,
        lowerHairpin,
      }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        composition.setAttribute('time', '4/4');

        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.setAttribute('group', 'grand');
        treble.setAttribute('time', '4/4');
        treble.innerHTML =
          `<music-chord id="top" chord="Cmaj" duration="whole" arpeggio="up"` +
          (upperHairpin
            ? ' arpeggio-hairpin="crescendo" arpeggio-hairpin-to="mf"'
            : '') +
          `></music-chord>`;
        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.setAttribute('time', '4/4');
        bass.innerHTML =
          `<music-chord chord="Cmaj" duration="whole" arpeggio-for="top"` +
          (lowerHairpin
            ? ' arpeggio-hairpin="crescendo" arpeggio-hairpin-to="mf"'
            : '') +
          `>` +
          '<music-note note="C" octave="3"></music-note>' +
          '<music-note note="E" octave="3"></music-note>' +
          '<music-note note="G" octave="3"></music-note></music-chord>';
        measure.append(treble, bass);
        composition.appendChild(measure);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        upperHairpin,
        lowerHairpin,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  async function readStaffLeftEdges(
    page: Page
  ): Promise<{ trebleLeft: number; bassLeft: number }> {
    return page.evaluate(() => {
      const staves = Array.from(document.querySelectorAll('music-staff'));
      const treble = staves.find((s) => s.getAttribute('clef') === 'treble');
      const bass = staves.find((s) => s.getAttribute('clef') === 'bass');
      const trebleChord = treble?.querySelector('music-chord');
      const bassChord = bass?.querySelector('music-chord');
      return {
        trebleLeft: trebleChord?.getBoundingClientRect().left ?? 0,
        bassLeft: bassChord?.getBoundingClientRect().left ?? 0,
      };
    });
  }

  test('removing the upper endpoint’s hairpin re-spaces the lower staff back down', async ({
    page,
  }) => {
    await buildGrandStaffSpan(page, {
      upperHairpin: true,
      lowerHairpin: false,
    });
    const withHairpin = await readStaffLeftEdges(page);

    await page.evaluate(() => {
      document
        .querySelector('music-staff[clef="treble"] music-chord')
        ?.removeAttribute('arpeggio-hairpin');
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const afterRemoval = await readStaffLeftEdges(page);

    // The lower staff's chord reserved extra leftward room for the upper
    // end's hairpin letters; removing that hairpin should shrink it back,
    // moving the lower chord's own left edge leftward (closer to the
    // describe area) again.
    expect(afterRemoval.bassLeft).toBeLessThan(withHairpin.bassLeft);
  });

  test('authoring a hairpin on the lower endpoint re-spaces the upper staff', async ({
    page,
  }) => {
    await buildGrandStaffSpan(page, {
      upperHairpin: false,
      lowerHairpin: false,
    });
    const withoutHairpin = await readStaffLeftEdges(page);

    await page.evaluate(() => {
      const bassChord = document.querySelector(
        'music-staff[clef="bass"] music-chord'
      );
      bassChord?.setAttribute('arpeggio-hairpin', 'crescendo');
      bassChord?.setAttribute('arpeggio-hairpin-to', 'mf');
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const withHairpin = await readStaffLeftEdges(page);

    // The upper staff never received the attribute change directly, but its
    // own footprint helper resolves the hairpin from the lower (partner) end
    // — its chord should reserve more room and shift rightward.
    expect(withHairpin.trebleLeft).toBeGreaterThan(withoutHairpin.trebleLeft);
  });
});

test.describe(`${MUSIC_MEASURE} cross-staff arpeggio wave footprint (partner-only wave)`, () => {
  // Only the LOWER end carries `arpeggio-for`/a real wave variant — per
  // resolveArpeggioSpans, `arpeggio-for` is only ever set on the lower end of
  // a span, so the upper end here has neither its own `arpeggio` nor
  // `arpeggio-for`. The measure overlay still draws the shared wave reaching
  // this upper end; its own staff must still reserve room for it.
  async function buildLowerAuthoredSpan(
    page: Page,
    withSpan: boolean
  ): Promise<void> {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, withSpan }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        composition.setAttribute('time', '4/4');

        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.setAttribute('group', 'grand');
        treble.setAttribute('time', '4/4');
        treble.innerHTML =
          '<music-chord id="top" chord="Cmaj" duration="whole"></music-chord>';
        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.setAttribute('time', '4/4');
        bass.innerHTML = withSpan
          ? '<music-chord chord="Cmaj" duration="whole" arpeggio="up" arpeggio-for="top">' +
            '<music-note note="C" octave="3"></music-note>' +
            '<music-note note="E" octave="3"></music-note>' +
            '<music-note note="G" octave="3"></music-note></music-chord>'
          : '<music-chord chord="Cmaj" duration="whole">' +
            '<music-note note="C" octave="3"></music-note>' +
            '<music-note note="E" octave="3"></music-note>' +
            '<music-note note="G" octave="3"></music-note></music-chord>';
        measure.append(treble, bass);
        composition.appendChild(measure);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        withSpan,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  async function readTrebleChordLeft(page: Page): Promise<number> {
    return page.evaluate(() => {
      const treble = Array.from(document.querySelectorAll('music-staff')).find(
        (s) => s.getAttribute('clef') === 'treble'
      );
      const chord = treble?.querySelector('music-chord');
      return chord?.getBoundingClientRect().left ?? 0;
    });
  }

  test('the upper endpoint reserves room for a wave authored solely on the lower endpoint', async ({
    page,
  }) => {
    await buildLowerAuthoredSpan(page, false);
    const withoutSpan = await readTrebleChordLeft(page);

    await buildLowerAuthoredSpan(page, true);
    const withSpan = await readTrebleChordLeft(page);

    // The upper chord has no arpeggio of its own, but reserves room for the
    // wave authored on the lower end.
    expect(withSpan).toBeGreaterThan(withoutSpan);
  });
});

test.describe(`${MUSIC_MEASURE} cross-staff connectors (standalone)`, () => {
  // Without a <music-composition>, a measure draws its staves' connectors.
  test('a slur from one staff to another renders a curve in the measure, with no <music-composition> ancestor', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        const trebleStart = document.createElement(noteTag);
        trebleStart.setAttribute('note', 'C');
        trebleStart.setAttribute('octave', '5');
        trebleStart.setAttribute('duration', 'quarter');
        trebleStart.setAttribute('slur', 'start');
        trebleStart.setAttribute('id', 'slur-start');
        treble.appendChild(trebleStart);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        const bassEnd = document.createElement(noteTag);
        bassEnd.setAttribute('note', 'G');
        bassEnd.setAttribute('octave', '3');
        bassEnd.setAttribute('duration', 'quarter');
        bassEnd.setAttribute('slur', 'end');
        bassEnd.setAttribute('for', 'slur-start');
        bass.appendChild(bassEnd);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(
      ({ measureTag }) => {
        const measure = document.querySelector(measureTag);
        if (measure === null || measure.shadowRoot === null) {
          throw new Error('measure not ready');
        }
        const overlay = measure.shadowRoot.querySelector('.connectors-overlay');
        const paths = overlay
          ? (Array.from(
              overlay.querySelectorAll('path:not(.connector-ink)')
            ) as SVGPathElement[])
          : [];
        return { pathCount: paths.length };
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(result.pathCount).toBeGreaterThanOrEqual(1);
  });

  test('a same-staff tie inside a standalone measure still renders (the staff no longer draws its own)', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const measure = document.createElement(measureTag);
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        const noteA = document.createElement(noteTag);
        noteA.setAttribute('note', 'C');
        noteA.setAttribute('octave', '5');
        noteA.setAttribute('duration', 'quarter');
        noteA.setAttribute('tie', 'start');
        const noteB = document.createElement(noteTag);
        noteB.setAttribute('note', 'C');
        noteB.setAttribute('octave', '5');
        noteB.setAttribute('duration', 'quarter');
        noteB.setAttribute('tie', 'end');
        staff.appendChild(noteA);
        staff.appendChild(noteB);
        measure.appendChild(staff);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(
      ({ measureTag }) => {
        const measure = document.querySelector(measureTag);
        if (measure === null || measure.shadowRoot === null) {
          throw new Error('measure not ready');
        }
        const overlay = measure.shadowRoot.querySelector('.connectors-overlay');
        const paths = overlay
          ? (Array.from(
              overlay.querySelectorAll('path:not(.connector-ink)')
            ) as SVGPathElement[])
          : [];
        return { pathCount: paths.length };
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(result.pathCount).toBeGreaterThanOrEqual(1);
  });

  test('setting `slur`/`for` on already-connected notes draws a cross-staff curve without a resize', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        const trebleStart = document.createElement(noteTag);
        trebleStart.setAttribute('note', 'C');
        trebleStart.setAttribute('octave', '5');
        trebleStart.setAttribute('duration', 'quarter');
        trebleStart.setAttribute('id', 'slur-start');
        treble.appendChild(trebleStart);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        const bassEnd = document.createElement(noteTag);
        bassEnd.setAttribute('note', 'G');
        bassEnd.setAttribute('octave', '3');
        bassEnd.setAttribute('duration', 'quarter');
        bassEnd.setAttribute('id', 'slur-end');
        bass.appendChild(bassEnd);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    await page.evaluate(() => {
      const start = document.getElementById('slur-start');
      const end = document.getElementById('slur-end');
      start?.setAttribute('slur', 'start');
      end?.setAttribute('slur', 'end');
      end?.setAttribute('for', 'slur-start');
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(
      ({ measureTag }) => {
        const measure = document.querySelector(measureTag);
        if (measure === null || measure.shadowRoot === null) {
          throw new Error('measure not ready');
        }
        const overlay = measure.shadowRoot.querySelector('.connectors-overlay');
        const paths = overlay
          ? (Array.from(
              overlay.querySelectorAll('path:not(.connector-ink)')
            ) as SVGPathElement[])
          : [];
        return { pathCount: paths.length };
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(result.pathCount).toBeGreaterThanOrEqual(1);
  });
});

test.describe(`${MUSIC_MEASURE} shared dynamics (dynamic-shared)`, () => {
  test('a dynamic-shared marking renders once, centered in the gap between two staves, not inside either staff', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'whole');
        trebleNote.setAttribute('dynamic', 'mf');
        trebleNote.setAttribute('dynamic-shared', '');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'whole');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(
      ({ measureTag }) => {
        const measure = document.querySelector(measureTag);
        const treble = document.getElementById('treble');
        const bass = document.getElementById('bass');
        if (
          measure === null ||
          measure.shadowRoot === null ||
          treble === null ||
          treble.shadowRoot === null ||
          bass === null ||
          bass.shadowRoot === null
        ) {
          throw new Error('not ready');
        }
        const overlay = measure.shadowRoot.querySelector(
          '.shared-dynamics-overlay'
        );
        const sharedMarkings = overlay
          ? Array.from(overlay.querySelectorAll('.dynamic-marking'))
          : [];
        const trebleLocalMarkings = Array.from(
          treble.shadowRoot.querySelectorAll('.dynamic-marking')
        );
        const bassLocalMarkings = Array.from(
          bass.shadowRoot.querySelectorAll('.dynamic-marking')
        );
        return {
          sharedCount: sharedMarkings.length,
          sharedText: sharedMarkings[0]?.textContent ?? null,
          sharedY:
            (sharedMarkings[0] as SVGTextElement | undefined)?.getAttribute(
              'y'
            ) ?? null,
          trebleLocalCount: trebleLocalMarkings.length,
          bassLocalCount: bassLocalMarkings.length,
          trebleRect: treble.getBoundingClientRect(),
          bassRect: bass.getBoundingClientRect(),
          measureRect: measure.getBoundingClientRect(),
        };
      },
      { measureTag: MUSIC_MEASURE }
    );

    // Exactly one shared marking, drawn by the measure — never duplicated
    // inside either staff's own shadow DOM.
    expect(result.sharedCount).toBe(1);
    expect(result.sharedText).toBe('mf');
    expect(result.trebleLocalCount).toBe(0);
    expect(result.bassLocalCount).toBe(0);

    expect(result.sharedY).not.toBeNull();
    const sharedYPage = Number(result.sharedY) + result.measureRect.top;
    // The marking sits in the vertical gap between the two staves, not
    // inside either one.
    expect(sharedYPage).toBeGreaterThan(result.trebleRect.bottom - 5);
    expect(sharedYPage).toBeLessThan(result.bassRect.top + 5);
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — stem direction resolution`, () => {
  test("the top staff's members stem down and the bottom staff's stem up, converging within the same redraw cycle", async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        for (const note of ['C', 'D']) {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', '4');
          el.setAttribute('duration', 'eighth');
          el.setAttribute('beam-group', 'g1');
          treble.appendChild(el);
        }

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        for (const note of ['E', 'F']) {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', '3');
          el.setAttribute('duration', 'eighth');
          el.setAttribute('beam-group', 'g1');
          bass.appendChild(el);
        }

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const treble = document.getElementById('treble');
      const bass = document.getElementById('bass');
      if (treble === null || bass === null) {
        throw new Error('staff missing');
      }
      const withStemUp = (el: Element) => el as unknown as { stemUp: boolean };
      const trebleNotes = Array.from(treble.querySelectorAll('music-note')).map(
        withStemUp
      );
      const bassNotes = Array.from(bass.querySelectorAll('music-note')).map(
        withStemUp
      );
      return {
        trebleStemUp: trebleNotes.map((n) => n.stemUp),
        bassStemUp: bassNotes.map((n) => n.stemUp),
      };
    });

    expect(result.trebleStemUp).toEqual([false, false]);
    expect(result.bassStemUp).toEqual([true, true]);
  });

  test('an ungrouped staff pair keeps ordinary pitch-driven stem direction (no cross-staff override applied)', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '4');
        trebleNote.setAttribute('duration', 'quarter');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'quarter');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const treble = document.getElementById('treble');
      const bass = document.getElementById('bass');
      if (treble === null || bass === null) {
        throw new Error('staff missing');
      }
      const withStemUp = (el: Element | null) =>
        el as unknown as { stemUp: boolean } | null;
      return {
        // C4 (middle line/below) is pitch-driven stem-up on a treble staff;
        // C3 is pitch-driven stem-up on a bass staff too — neither is forced
        // by a cross-staff override, since neither carries a beam-group.
        trebleStemUp: withStemUp(treble.querySelector('music-note'))?.stemUp,
        bassStemUp: withStemUp(bass.querySelector('music-note'))?.stemUp,
      };
    });

    expect(result.trebleStemUp).toBe(true);
    expect(result.bassStemUp).toBe(true);
  });

  test('a triangle stays out of the group, which the other members still form', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });
    await buildGrandStaffMeasure(
      page,
      `<${MUSIC_MEASURE}>
        <${MUSIC_STAFF} clef="treble" time="2/4">
          <${MUSIC_NOTE} note="C" octave="5" duration="eighth" beam-group="a"></${MUSIC_NOTE}>
          <${MUSIC_NOTE} duration="eighth" notehead="triangle-up" beam-group="a"></${MUSIC_NOTE}>
          <${MUSIC_REST} duration="quarter"></${MUSIC_REST}>
        </${MUSIC_STAFF}>
        <${MUSIC_STAFF} clef="bass" time="2/4">
          <${MUSIC_NOTE} note="C" octave="3" duration="eighth" beam-group="a"></${MUSIC_NOTE}>
          <${MUSIC_REST} duration="eighth"></${MUSIC_REST}>
          <${MUSIC_REST} duration="quarter"></${MUSIC_REST}>
        </${MUSIC_STAFF}>
      </${MUSIC_MEASURE}>`,
      600
    );
    const { triangleHasFlag, beamCount } = await page.evaluate(
      ({ noteTag, measureTag }) => ({
        triangleHasFlag:
          document
            .querySelectorAll(noteTag)[1]
            .shadowRoot?.querySelector('.flag') !== null,
        beamCount:
          document
            .querySelector(measureTag)
            ?.shadowRoot?.querySelectorAll('.double-stemmed-beam').length ?? 0,
      }),
      { noteTag: MUSIC_NOTE, measureTag: MUSIC_MEASURE }
    );
    expect(triangleHasFlag).toBe(true);
    expect(warnings.some((w) => w.includes('beam-group is ignored'))).toBe(
      true
    );
    expect(beamCount).toBeGreaterThan(0);
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — multi-voice / inner-voice articulations`, () => {
  async function buildInnerVoiceGroup(page: Page) {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag, voiceTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'G');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'eighth');
        trebleNote.setAttribute('beam-group', 'g1');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const voice1 = document.createElement(voiceTag);
        const voice1Note = document.createElement(noteTag);
        voice1Note.setAttribute('note', 'C');
        voice1Note.setAttribute('octave', '4');
        voice1Note.setAttribute('duration', 'quarter');
        voice1.appendChild(voice1Note);
        bass.appendChild(voice1);
        const voice2 = document.createElement(voiceTag);
        const innerNote = document.createElement(noteTag);
        innerNote.setAttribute('note', 'C');
        innerNote.setAttribute('octave', '3');
        innerNote.setAttribute('duration', 'eighth');
        innerNote.setAttribute('beam-group', 'g1');
        innerNote.setAttribute('articulation', 'staccato');
        innerNote.id = 'inner-note';
        voice2.appendChild(innerNote);
        bass.appendChild(voice2);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      {
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        voiceTag: MUSIC_VOICE,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  test("a beam-group member on voice 2 of a multi-voice staff gets the correct forced stem direction, not its own voice's default", async ({
    page,
  }) => {
    await buildInnerVoiceGroup(page);

    // The bottom-staff role forces stem-up, against voice 2's down policy.
    // Read from rendered geometry, not the stemUp property.
    const result = await page.evaluate(() => {
      const note = document.getElementById('inner-note');
      const head = note?.shadowRoot?.querySelector('.head');
      const stem = note?.shadowRoot?.querySelector('.stem');
      if (!head || !stem) {
        return null;
      }
      const headRect = head.getBoundingClientRect();
      const stemRect = stem.getBoundingClientRect();
      return { stemUp: stemRect.top < headRect.top };
    });

    if (result === null) {
      throw new Error('geometry not ready');
    }
    expect(result.stemUp).toBe(true);
  });

  test('a member parsed from markup (innerHTML, so the measure redraws before its staves upgrade) still gets the forced stem direction', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = `<music-measure>
        <music-staff clef="treble">
          <music-note note="G" octave="5" duration="eighth" beam-group="g1"></music-note>
          <music-note note="G" octave="5" duration="eighth" beam-group="g1"></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-voice>
            <music-note note="C" octave="4" duration="quarter"></music-note>
          </music-voice>
          <music-voice>
            <music-note id="inner-note" note="C" octave="3" duration="eighth" beam-group="g1"></music-note>
          </music-voice>
        </music-staff>
      </music-measure>`;
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const beam = measure?.shadowRoot
        ?.querySelector('.double-stemmed-beam')
        ?.getBoundingClientRect();
      const note = document.getElementById('inner-note');
      const head = note?.shadowRoot?.querySelector('.head');
      const stem = note?.shadowRoot?.querySelector('.stem');
      if (!beam || !head || !stem) {
        return null;
      }
      const headRect = head.getBoundingClientRect();
      const stemRect = stem.getBoundingClientRect();
      return {
        stemTop: stemRect.top,
        headTop: headRect.top,
        beamTop: beam.top,
        beamBottom: beam.bottom,
      };
    });
    if (result === null) {
      throw new Error('geometry not ready');
    }

    // Stem-up, and its tip reaches the shared beam rather than overshooting.
    expect(result.stemTop).toBeLessThan(result.headTop);
    expect(result.stemTop).toBeGreaterThanOrEqual(result.beamTop - 1);
    expect(result.stemTop).toBeLessThanOrEqual(result.beamBottom);
  });

  test("the same member's articulation mark lands right next to the real beam, on the beam's own side of the notehead", async ({
    page,
  }) => {
    await buildInnerVoiceGroup(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const beam = measure?.shadowRoot
        ?.querySelector('.double-stemmed-beam')
        ?.getBoundingClientRect();
      const note = document.getElementById('inner-note');
      const head = note?.shadowRoot?.querySelector('.head');
      const stem = note?.shadowRoot?.querySelector('.stem');
      const dot = note?.shadowRoot?.querySelector('.staccato');
      if (!beam || !head || !stem || !dot) {
        return null;
      }
      const headRect = head.getBoundingClientRect();
      const stemRect = stem.getBoundingClientRect();
      const dotRect = dot.getBoundingClientRect();
      return {
        beamTop: beam.top,
        beamBottom: beam.bottom,
        headTop: headRect.top,
        headCenterX: headRect.left + headRect.width / 2,
        stemCenterX: stemRect.left + stemRect.width / 2,
        dotCenterX: dotRect.left + dotRect.width / 2,
        dotCenterY: dotRect.top + dotRect.height / 2,
      };
    });
    if (result === null) {
      throw new Error('geometry not ready');
    }

    // On the beam's own side of the notehead (between the two, not past
    // the notehead on the ordinary opposite side).
    expect(result.dotCenterY).toBeLessThan(result.headTop);
    expect(result.dotCenterY).toBeGreaterThan(result.beamTop);
    // Close to the beam's own near edge — well within the notehead-to-beam
    // span, not still sitting up near the notehead.
    const distanceToBeam = Math.min(
      Math.abs(result.dotCenterY - result.beamTop),
      Math.abs(result.dotCenterY - result.beamBottom)
    );
    const distanceToHead = result.headTop - result.dotCenterY;
    expect(distanceToBeam).toBeLessThan(distanceToHead);
    // Horizontally, it sits at the stem's own X (next to the stem end),
    // not centered on the notehead — the two differ by construction (a
    // stem attaches to one side of its notehead, never the center).
    expect(Math.abs(result.dotCenterX - result.stemCenterX)).toBeLessThan(
      Math.abs(result.dotCenterX - result.headCenterX)
    );
  });

  test('the same articulation, on a single-voice staff (no inner/outer voice at all), keeps the ordinary opposite-of-stem default', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'G');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'eighth');
        trebleNote.setAttribute('beam-group', 'g1');
        treble.appendChild(trebleNote);
        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        const outerNote = document.createElement(noteTag);
        outerNote.setAttribute('note', 'C');
        outerNote.setAttribute('octave', '3');
        outerNote.setAttribute('duration', 'eighth');
        outerNote.setAttribute('beam-group', 'g1');
        outerNote.setAttribute('articulation', 'staccato');
        outerNote.id = 'outer-note';
        bass.appendChild(outerNote);
        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const note = document.getElementById('outer-note');
      const head = note?.shadowRoot?.querySelector('.head');
      const dot = note?.shadowRoot?.querySelector('.staccato');
      if (!head || !dot) {
        return null;
      }
      const headRect = head.getBoundingClientRect();
      const dotRect = dot.getBoundingClientRect();
      return {
        headBottom: headRect.bottom,
        dotCenterY: dotRect.top + dotRect.height / 2,
        articulationStemAnchorBeamLevels: (
          note as unknown as { articulationStemAnchorBeamLevels: number | null }
        ).articulationStemAnchorBeamLevels,
      };
    });
    if (result === null) {
      throw new Error('geometry not ready');
    }

    // Stem-up here too (bottom-staff role), so opposite-of-stem is still
    // below the head — but at the fixed default distance, since there's no
    // other voice on this staff for it to be "inner" relative to.
    expect(result.articulationStemAnchorBeamLevels).toBeNull();
    expect(result.dotCenterY).toBeGreaterThan(result.headBottom);
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — inner-voice articulations clear every beam`, () => {
  // Every articulation mark of #inner-note against every drawn beam polygon
  // (primary and secondary/fractional), in measure-relative px, plus the
  // anchor beam-level count the measure wrote back.
  async function innerNoteMarkBeamOverlaps(page: Page, markup: string) {
    await page.evaluate((html) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = html;
    }, markup);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const snapshot = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      const note = document.getElementById('inner-note');
      const marks = note?.shadowRoot?.querySelectorAll('.articulations > *');
      if (!measure?.shadowRoot || !note || !marks || marks.length === 0) {
        throw new Error('geometry not ready');
      }
      const measureRect = measure.getBoundingClientRect();
      return {
        beamLevels: (
          note as unknown as { articulationStemAnchorBeamLevels: number | null }
        ).articulationStemAnchorBeamLevels,
        marks: Array.from(marks).map((mark) => {
          const rect = mark.getBoundingClientRect();
          return {
            left: rect.left - measureRect.left,
            right: rect.right - measureRect.left,
            top: rect.top - measureRect.top,
            bottom: rect.bottom - measureRect.top,
          };
        }),
        beamPolygons: Array.from(
          measure.shadowRoot.querySelectorAll<SVGPolygonElement>(
            '.double-stemmed-beams-overlay .double-stemmed-beam'
          )
        ).map((polygon) =>
          Array.from({ length: polygon.points.numberOfItems }, (_, i) => {
            const point = polygon.points.getItem(i);
            return { x: point.x, y: point.y };
          })
        ),
      };
    }, MUSIC_MEASURE);

    const slices = snapshot.beamPolygons.flatMap((polygon) =>
      sliceConvexPolygon(polygon, 1)
    );
    // Vertical gap from each mark to the nearest beam slice sharing its x
    // range (Infinity when none does) — the marks should sit right beside
    // a beam, or the overlap check below proves nothing.
    const beamGaps = snapshot.marks.map((mark) =>
      Math.min(
        ...slices
          .filter(
            (slice) => slice.right >= mark.left && slice.left <= mark.right
          )
          .map((slice) =>
            Math.max(slice.top - mark.bottom, mark.top - slice.bottom, 0)
          )
      )
    );
    const overlapping = snapshot.marks.filter((mark) =>
      slices.some(
        (slice) =>
          slice.right >= mark.left &&
          slice.left <= mark.right &&
          slice.bottom > mark.top &&
          slice.top < mark.bottom
      )
    );
    return {
      beamLevels: snapshot.beamLevels,
      beamCount: snapshot.beamPolygons.length,
      markCount: snapshot.marks.length,
      nearestBeamGap: Math.min(...beamGaps),
      farthestBeamGap: Math.max(...beamGaps),
      overlapping,
    };
  }

  // The inner voice sits on the treble staff, whose shared-beam role
  // (stems down) matches voice 2's own default. A stem-down member's marks
  // sit left of its stem, so each case puts them on a member the beam
  // reaches from the left.
  const trebleOuterVoice = `<music-voice>
      <music-note note="C" octave="5" duration="quarter"></music-note>
    </music-voice>`;

  test("a fermata's dome stays clear of the beam it is anchored against", async ({
    page,
  }) => {
    const result = await innerNoteMarkBeamOverlaps(
      page,
      `<music-measure>
        <music-staff clef="treble">
          ${trebleOuterVoice}
          <music-voice>
            <music-note note="G" octave="4" duration="eighth" beam-group="g1"></music-note>
            <music-note id="inner-note" note="G" octave="4" duration="eighth" beam-group="g1" articulation="fermata"></music-note>
          </music-voice>
        </music-staff>
        <music-staff clef="bass">
          <music-note note="C" octave="3" duration="eighth" beam-group="g1"></music-note>
        </music-staff>
      </music-measure>`
    );
    expect(result.markCount).toBe(1);
    expect(result.nearestBeamGap).toBeLessThan(STAFF_LINE_SPACING);
    expect(result.farthestBeamGap).toBeLessThan(2 * STAFF_LINE_SPACING);
    expect(result.overlapping).toEqual([]);
    expect(result.beamLevels).toBe(0);
  });

  test("a stem-up member's fermata dome stays clear of the beam above it", async ({
    page,
  }) => {
    // Bottom-staff inner voice: forced stem-up against voice 2's own
    // stem-down default. Its marks sit right of its stem, so the beam must
    // continue past it to the right.
    const result = await innerNoteMarkBeamOverlaps(
      page,
      `<music-measure>
        <music-staff clef="treble">
          <music-note note="G" octave="5" duration="eighth" beam-group="g1"></music-note>
          <music-note note="G" octave="5" duration="eighth" beam-group="g1"></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-voice>
            <music-note note="C" octave="4" duration="quarter"></music-note>
          </music-voice>
          <music-voice>
            <music-note id="inner-note" note="C" octave="3" duration="eighth" beam-group="g1" articulation="fermata"></music-note>
          </music-voice>
        </music-staff>
      </music-measure>`
    );
    expect(result.markCount).toBe(1);
    expect(result.nearestBeamGap).toBeLessThan(STAFF_LINE_SPACING);
    expect(result.farthestBeamGap).toBeLessThan(2 * STAFF_LINE_SPACING);
    expect(result.overlapping).toEqual([]);
    expect(result.beamLevels).toBe(0);
  });

  test('marks stack past secondary beams on the notehead side', async ({
    page,
  }) => {
    // Both sixteenths are on the treble staff, so the secondary beam stacks
    // toward their noteheads, between them and the primary.
    const result = await innerNoteMarkBeamOverlaps(
      page,
      `<music-measure>
        <music-staff clef="treble">
          ${trebleOuterVoice}
          <music-voice>
            <music-note note="G" octave="4" duration="sixteenth" beam-group="g1"></music-note>
            <music-note id="inner-note" note="G" octave="4" duration="sixteenth" beam-group="g1" articulation="portato"></music-note>
          </music-voice>
        </music-staff>
        <music-staff clef="bass">
          <music-note note="C" octave="3" duration="eighth" beam-group="g1"></music-note>
        </music-staff>
      </music-measure>`
    );
    expect(result.markCount).toBe(2);
    expect(result.beamCount).toBeGreaterThan(1);
    expect(result.nearestBeamGap).toBeLessThan(STAFF_LINE_SPACING);
    expect(result.farthestBeamGap).toBeLessThan(2 * STAFF_LINE_SPACING);
    expect(result.overlapping).toEqual([]);
    expect(result.beamLevels).toBe(1);
  });

  test('marks clear the primary beam when the stem reaches past it to secondary beams on the far side', async ({
    page,
  }) => {
    // The outer members are both on the bass staff, so the secondary beam
    // stacks toward the bass side and the inner treble member's stem is
    // extended through the primary to reach it.
    const result = await innerNoteMarkBeamOverlaps(
      page,
      `<music-measure>
        <music-staff clef="treble">
          ${trebleOuterVoice}
          <music-voice>
            <music-rest duration="sixteenth"></music-rest>
            <music-note id="inner-note" note="G" octave="4" duration="sixteenth" beam-group="g1" articulation="portato"></music-note>
          </music-voice>
        </music-staff>
        <music-staff clef="bass">
          <music-note note="C" octave="3" duration="sixteenth" beam-group="g1"></music-note>
          <music-rest duration="sixteenth"></music-rest>
          <music-note note="C" octave="3" duration="sixteenth" beam-group="g1"></music-note>
        </music-staff>
      </music-measure>`
    );
    expect(result.markCount).toBe(2);
    expect(result.beamCount).toBeGreaterThan(1);
    expect(result.nearestBeamGap).toBeLessThan(STAFF_LINE_SPACING);
    expect(result.farthestBeamGap).toBeLessThan(2 * STAFF_LINE_SPACING);
    expect(result.overlapping).toEqual([]);
    expect(result.beamLevels).toBe(1);
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — coordinate bridging`, () => {
  test('a wide pitch gap between the two staves still converges to a shared, real beam-tip Y', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        // A very high treble note and a very low bass note have wildly
        // different own-staff-relative "natural" stem-tip targets — real
        // bridging is needed to make them meet at one shared beam.
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '6');
        trebleNote.setAttribute('duration', 'eighth');
        trebleNote.setAttribute('beam-group', 'g1');
        treble.appendChild(trebleNote);
        const trebleNote2 = document.createElement(noteTag);
        trebleNote2.setAttribute('note', 'C');
        trebleNote2.setAttribute('octave', '6');
        trebleNote2.setAttribute('duration', 'eighth');
        treble.appendChild(trebleNote2);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '2');
        bassNote.setAttribute('duration', 'eighth');
        bassNote.setAttribute('beam-group', 'g1');
        bass.appendChild(bassNote);
        const bassNote2 = document.createElement(noteTag);
        bassNote2.setAttribute('note', 'C');
        bassNote2.setAttribute('octave', '2');
        bassNote2.setAttribute('duration', 'eighth');
        bass.appendChild(bassNote2);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const treble = document.getElementById('treble');
      const bass = document.getElementById('bass');
      if (treble === null || bass === null) {
        throw new Error('staff missing');
      }
      const asStemful = (el: Element | null) =>
        el as unknown as { stemExtension: number } | null;
      const trebleNote = treble.querySelector('music-note');
      const bassNote = bass.querySelector('music-note');
      const trebleStem = trebleNote?.shadowRoot?.querySelector('.stem');
      const bassStem = bassNote?.shadowRoot?.querySelector('.stem');
      if (!trebleStem || !bassStem) {
        throw new Error('stem missing');
      }
      return {
        trebleStemExtension: asStemful(trebleNote)?.stemExtension,
        bassStemExtension: asStemful(bassNote)?.stemExtension,
        // Stem-down (top staff): tip is the bottom of the stem rect.
        trebleTipY: trebleStem.getBoundingClientRect().bottom,
        // Stem-up (bottom staff): tip is the top of the stem rect.
        bassTipY: bassStem.getBoundingClientRect().top,
      };
    });

    // Real bridging occurred — at least one side's stem actually extended
    // beyond its own default (zero-extension) length.
    expect(
      Math.abs(result.trebleStemExtension ?? 0) > 0.5 ||
        Math.abs(result.bassStemExtension ?? 0) > 0.5
    ).toBe(true);
    // Both stems now reach the same real shared beam line, not two
    // independent, staff-local positions — each tip retreats slightly
    // (STEM_OVERLAP_PX) from the line itself, so a small residual gap
    // between them is expected, not a bug; what matters is it's nowhere
    // near the ~114px gap between their own independent natural positions.
    expect(
      Math.abs((result.trebleTipY ?? 0) - (result.bassTipY ?? 0))
    ).toBeLessThan(10);
  });

  test("draws exactly one beam polygon spanning both members' real X positions, in the overlay", async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'eighth');
        trebleNote.setAttribute('beam-group', 'g1');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'eighth');
        bassNote.setAttribute('beam-group', 'g1');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const treble = document.getElementById('treble');
      const bass = document.getElementById('bass');
      if (
        measure === null ||
        measure.shadowRoot === null ||
        treble === null ||
        bass === null
      ) {
        throw new Error('not ready');
      }
      const overlay = measure.shadowRoot.querySelector(
        '.double-stemmed-beams-overlay'
      );
      const polygons = overlay
        ? Array.from(overlay.querySelectorAll('.double-stemmed-beam'))
        : [];
      const trebleNote = treble.querySelector('music-note');
      const bassNote = bass.querySelector('music-note');
      const trebleStem = trebleNote?.shadowRoot?.querySelector('.stem');
      const bassStem = bassNote?.shadowRoot?.querySelector('.stem');
      return {
        polygonCount: polygons.length,
        points: (polygons[0] as SVGPolygonElement | undefined)?.getAttribute(
          'points'
        ),
        trebleStemX: trebleStem?.getBoundingClientRect().left,
        bassStemX: bassStem?.getBoundingClientRect().left,
        measureRect: measure.getBoundingClientRect(),
      };
    });

    expect(result.polygonCount).toBe(1);
    expect(result.points).not.toBeUndefined();
    // The polygon's own X range should span between the two real stem X
    // positions (measure-relative), not sit at some unrelated location.
    const xs = (result.points ?? '')
      .split(/\s+/)
      .map((p) => Number(p.split(',')[0]));
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const trebleXRelative = (result.trebleStemX ?? 0) - result.measureRect.left;
    const bassXRelative = (result.bassStemX ?? 0) - result.measureRect.left;
    expect(minX).toBeCloseTo(Math.min(trebleXRelative, bassXRelative), 0);
    expect(maxX).toBeCloseTo(Math.max(trebleXRelative, bassXRelative), 0);
  });

  test("both staves' stem tips land strictly inside the drawn beam polygon, not short of it on either side", async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'eighth');
        trebleNote.setAttribute('beam-group', 'g1');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'eighth');
        bassNote.setAttribute('beam-group', 'g1');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const treble = document.getElementById('treble');
      const bass = document.getElementById('bass');
      if (
        measure === null ||
        measure.shadowRoot === null ||
        treble === null ||
        bass === null
      ) {
        throw new Error('not ready');
      }
      const polygon = measure.shadowRoot.querySelector(
        '.double-stemmed-beams-overlay .double-stemmed-beam'
      );
      const trebleStem = treble
        .querySelector('music-note')
        ?.shadowRoot?.querySelector('.stem');
      const bassStem = bass
        .querySelector('music-note')
        ?.shadowRoot?.querySelector('.stem');
      if (!polygon || !trebleStem || !bassStem) {
        throw new Error('polygon or stem not found');
      }
      const polygonBox = (polygon as SVGPolygonElement).getBoundingClientRect();
      return {
        polygonTop: polygonBox.top,
        polygonBottom: polygonBox.bottom,
        // Stem-down (top staff): the real tip is the bottom of its own
        // rendered stem line.
        trebleTipY: trebleStem.getBoundingClientRect().bottom,
        // Stem-up (bottom staff): the real tip is the top of its own
        // rendered stem line.
        bassTipY: bassStem.getBoundingClientRect().top,
      };
    });

    // Both tips land within the polygon's vertical extent, not merely close
    // to each other.
    expect(result.trebleTipY).toBeGreaterThanOrEqual(result.polygonTop - 0.5);
    expect(result.trebleTipY).toBeLessThanOrEqual(result.polygonBottom + 0.5);
    expect(result.bassTipY).toBeGreaterThanOrEqual(result.polygonTop - 0.5);
    expect(result.bassTipY).toBeLessThanOrEqual(result.polygonBottom + 0.5);
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — secondary beams`, () => {
  test('a mixed-duration group draws a narrower secondary beam over just the faster notes, offset from the primary beam', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNotes: [string, string, string][] = [
          ['C', '5', 'eighth'],
          ['D', '5', 'sixteenth'],
          ['E', '5', 'sixteenth'],
          ['F', '5', 'eighth'],
        ];
        for (const [note, octave, duration] of trebleNotes) {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', octave);
          el.setAttribute('duration', duration);
          el.setAttribute('beam-group', 'g1');
          treble.appendChild(el);
        }

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNotes: [string, string, string][] = [
          ['C', '3', 'eighth'],
          ['D', '3', 'sixteenth'],
          ['E', '3', 'sixteenth'],
          ['F', '3', 'eighth'],
        ];
        for (const [note, octave, duration] of bassNotes) {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', octave);
          el.setAttribute('duration', duration);
          el.setAttribute('beam-group', 'g1');
          bass.appendChild(el);
        }

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      if (measure === null || measure.shadowRoot === null) {
        throw new Error('not ready');
      }
      const polygons = Array.from(
        measure.shadowRoot.querySelectorAll(
          '.double-stemmed-beams-overlay .double-stemmed-beam'
        )
      ) as SVGPolygonElement[];
      const rects = polygons.map((p) => p.getBoundingClientRect());
      return {
        count: polygons.length,
        widths: rects.map((r) => r.width),
        tops: rects.map((r) => r.top),
      };
    });

    expect(result.count).toBe(2);
    // The primary beam spans all four notes on each staff; the secondary
    // beam spans only the two sixteenth notes — strictly narrower.
    const [wideIndex, narrowIndex] =
      result.widths[0] >= result.widths[1] ? [0, 1] : [1, 0];
    expect(result.widths[narrowIndex]).toBeLessThan(result.widths[wideIndex]);
    // The secondary beam sits at a real, visibly distinct Y from the
    // primary — offset by roughly BEAM_THICKNESS_PX + BEAM_GAP_PX (12px),
    // not drawn directly on top of it.
    expect(
      Math.abs(result.tops[narrowIndex] - result.tops[wideIndex])
    ).toBeGreaterThan(5);
  });

  test("an opposite-side member's stem reaches the secondary beam it participates in, not just the primary", async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNotes: [string, string, string][] = [
          ['C', '5', 'eighth'],
          ['D', '5', 'sixteenth'],
          ['E', '5', 'sixteenth'],
          ['F', '5', 'eighth'],
        ];
        for (const [note, octave, duration] of trebleNotes) {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', octave);
          el.setAttribute('duration', duration);
          el.setAttribute('beam-group', 'g1');
          treble.appendChild(el);
        }

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNotes: [string, string, string][] = [
          ['C', '3', 'eighth'],
          ['D', '3', 'sixteenth'],
          ['E', '3', 'sixteenth'],
          ['F', '3', 'eighth'],
        ];
        for (const [note, octave, duration] of bassNotes) {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', octave);
          el.setAttribute('duration', duration);
          el.setAttribute('beam-group', 'g1');
          bass.appendChild(el);
        }

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      if (measure === null || measure.shadowRoot === null) {
        throw new Error('not ready');
      }
      const polygons = Array.from(
        measure.shadowRoot.querySelectorAll(
          '.double-stemmed-beams-overlay .double-stemmed-beam'
        )
      ) as SVGPolygonElement[];
      const rects = polygons.map((p) => p.getBoundingClientRect());
      const [wideIndex, narrowIndex] =
        rects[0].width >= rects[1].width ? [0, 1] : [1, 0];
      const secondary = rects[narrowIndex];
      const primary = rects[wideIndex];

      const bass = document.getElementById('bass');
      if (bass === null) {
        throw new Error('bass missing');
      }
      const bassSixteenths = Array.from(
        bass.querySelectorAll('music-note')
      ).filter((n) => n.getAttribute('duration') === 'sixteenth');
      const bassSixteenthStemTips = bassSixteenths.map((n) => {
        const stem = n.shadowRoot?.querySelector('.stem');
        const r = stem?.getBoundingClientRect();
        if (r === undefined) {
          throw new Error('stem missing');
        }
        // Bass stems point up (tip = smaller y = rect.top).
        return r.top;
      });

      return {
        secondaryTop: secondary.top,
        secondaryBottom: secondary.bottom,
        primaryTop: primary.top,
        primaryBottom: primary.bottom,
        bassSixteenthStemTips,
      };
    });

    for (const tip of result.bassSixteenthStemTips) {
      expect(tip).toBeGreaterThanOrEqual(result.secondaryTop);
      expect(tip).toBeLessThanOrEqual(result.secondaryBottom);
    }
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — cross-staff-beamed tuplets`, () => {
  async function buildCrossStaffTupletGroup(page: Page) {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag, tupletTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);

        // Treble (top staff, stem-down) carries a triplet whose notes are all
        // cross-staff beamed; its numeral must clear the shared beam.
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const tuplet = document.createElement(tupletTag);
        tuplet.setAttribute('ratio', '3');
        for (const note of ['G', 'A', 'B']) {
          const trebleNote = document.createElement(noteTag);
          trebleNote.setAttribute('note', note);
          trebleNote.setAttribute('octave', '5');
          trebleNote.setAttribute('duration', 'eighth');
          trebleNote.setAttribute('beam-group', 'g1');
          tuplet.appendChild(trebleNote);
        }
        treble.appendChild(tuplet);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'eighth');
        bassNote.setAttribute('beam-group', 'g1');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      {
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  test("a tuplet whose notes are also a beam-group's top-staff members positions its numeral against the real shared beam, not a plain staff-coord guess", async ({
    page,
  }) => {
    await buildCrossStaffTupletGroup(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const beam = measure?.shadowRoot
        ?.querySelector('.double-stemmed-beam')
        ?.getBoundingClientRect();
      const treble = document.getElementById('treble');
      const numeral = treble?.shadowRoot?.querySelector('.tuplet-numeral');
      if (!beam || !numeral) {
        return null;
      }
      const numeralRect = numeral.getBoundingClientRect();
      return {
        beamBottom: beam.bottom,
        numeralCenterY: numeralRect.top + numeralRect.height / 2,
      };
    });
    if (result === null) {
      throw new Error('geometry not ready');
    }

    // Treble is the top staff (stem-down), so its numeral sits just below the
    // beam's far edge, most of the way across the gap.
    expect(result.numeralCenterY).toBeGreaterThan(result.beamBottom);
    expect(result.numeralCenterY - result.beamBottom).toBeLessThan(30);
  });

  test('repeated resizes settle without hanging the page', async ({ page }) => {
    // crossStaffTupletBeamY's setter re-renders, which re-triggers the
    // measure's redraw, so sub-pixel jitter between passes must settle. The
    // bounded timeout fails fast instead of hanging the suite.
    test.setTimeout(15_000);
    await buildCrossStaffTupletGroup(page);

    for (const width of [500, 300, 700, 250, 900, 400]) {
      await resizeHost(page, width);
    }

    const stillResponsive = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      return (
        measure?.shadowRoot?.querySelector('.double-stemmed-beam') !== null
      );
    });
    expect(stillResponsive).toBe(true);
  });

  test('genuinely non-convergent geometry stops after a bounded number of passes instead of recursing forever — regression lock for the live-reproduced freeze', async ({
    page,
  }) => {
    // Geometry that never converges (forced here by a stem whose measured
    // position keeps moving past the epsilon) must be stopped by the
    // re-entry depth guard: it warns and the page stays responsive.
    test.setTimeout(15_000);
    await buildCrossStaffTupletGroup(page);

    const warnings: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'warning' && msg.text().includes('did not converge')) {
        warnings.push(msg.text());
      }
    });

    await page.evaluate(() => {
      const original = SVGElement.prototype.getBoundingClientRect;
      let call = 0;
      SVGElement.prototype.getBoundingClientRect = function (this: SVGElement) {
        const rect = original.call(this);
        if (!this.classList.contains('stem')) {
          return rect;
        }
        // A large, growing offset per measurement, so no two passes agree; a
        // small jitter settles before reaching the depth cap.
        call++;
        const jitter = call * 500;
        return new DOMRect(rect.x, rect.y + jitter, rect.width, rect.height);
      };
    });

    await resizeHost(page, 500);

    expect(warnings.length).toBeGreaterThan(0);

    const stillResponsive = await Promise.race([
      page.evaluate(() => document.title).then(() => true),
      new Promise((resolve) => setTimeout(() => resolve('TIMEOUT'), 5000)),
    ]);
    expect(stillResponsive).toBe(true);
  });
});

test.describe(`${MUSIC_MEASURE} cross-staff tuplets without a beam (tuplet-group)`, () => {
  type EntrySpec =
    | {
        kind: 'note';
        note: string;
        octave: string;
        duration: DurationType;
        id: string;
      }
    | { kind: 'rest'; duration: DurationType; id: string; hidden?: boolean };

  type CrossStaffTupletSpec = {
    top: EntrySpec[];
    bottom: EntrySpec[];
    topRatio?: string;
    bottomRatio?: string;
    topPlacement?: string;
    bottomPlacement?: string;
  };

  async function buildCrossStaffTuplet(page: Page, spec: CrossStaffTupletSpec) {
    await page.evaluate(
      ({ spec, measureTag, staffTag, noteTag, restTag, tupletTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '500px';
        const measure = document.createElement(measureTag);
        const staffFor = (
          clef: string,
          entries: typeof spec.top,
          ratio: string,
          placement: string | undefined
        ) => {
          const staff = document.createElement(staffTag);
          staff.setAttribute('clef', clef);
          staff.id = clef;
          const tuplet = document.createElement(tupletTag);
          tuplet.id = `${clef}-tuplet`;
          tuplet.setAttribute('ratio', ratio);
          tuplet.setAttribute('tuplet-group', 't1');
          if (placement !== undefined) {
            tuplet.setAttribute('placement', placement);
          }
          for (const entry of entries) {
            const element = document.createElement(
              entry.kind === 'note' ? noteTag : restTag
            );
            element.id = entry.id;
            element.setAttribute('duration', entry.duration);
            if (entry.kind === 'note') {
              element.setAttribute('note', entry.note);
              element.setAttribute('octave', entry.octave);
            } else if (entry.hidden) {
              element.setAttribute('hidden', '');
            }
            tuplet.appendChild(element);
          }
          staff.appendChild(tuplet);
          return staff;
        };
        measure.appendChild(
          staffFor('treble', spec.top, spec.topRatio ?? '3', spec.topPlacement)
        );
        measure.appendChild(
          staffFor(
            'bass',
            spec.bottom,
            spec.bottomRatio ?? '3',
            spec.bottomPlacement
          )
        );
        host.appendChild(measure);
      },
      {
        spec,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        restTag: MUSIC_REST,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  // 7.43.09, first example, bar 1: A4, G5 (treble) → F3 (bass).
  const trebleToBass: CrossStaffTupletSpec = {
    top: [
      { kind: 'note', note: 'A', octave: '4', duration: 'quarter', id: 'a4' },
      { kind: 'note', note: 'G', octave: '5', duration: 'quarter', id: 'g5' },
      { kind: 'rest', duration: 'quarter', id: 'top-spacer', hidden: true },
    ],
    bottom: [
      { kind: 'rest', duration: 'half', id: 'bottom-spacer', hidden: true },
      { kind: 'note', note: 'F', octave: '3', duration: 'quarter', id: 'f3' },
    ],
  };

  // Where each tuplet bracket is drawn, plus the gap bracket's own lines.
  async function readBrackets(page: Page) {
    return page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const count = (root: ShadowRoot | null | undefined, selector: string) =>
        root?.querySelectorAll(selector).length ?? 0;
      const overlay = measure?.shadowRoot?.querySelector(
        '.cross-staff-tuplets-overlay'
      );
      const lines = Array.from(overlay?.querySelectorAll('line') ?? []).map(
        (line) => ({
          x1: Number(line.getAttribute('x1')),
          y1: Number(line.getAttribute('y1')),
          x2: Number(line.getAttribute('x2')),
          y2: Number(line.getAttribute('y2')),
        })
      );
      return {
        overlayBrackets: overlay?.querySelectorAll('.tuplet-group').length ?? 0,
        trebleBrackets: count(
          document.getElementById('treble')?.shadowRoot,
          '.tuplets-container .tuplet-group'
        ),
        bassBrackets: count(
          document.getElementById('bass')?.shadowRoot,
          '.tuplets-container .tuplet-group'
        ),
        lines,
      };
    });
  }

  // Measure-relative real geometry of each staff's lines and of an element's
  // noteheads and stem.
  async function readGeometry(page: Page, ids: string[]) {
    return page.evaluate((ids) => {
      const required = <T>(value: T | null | undefined, what: string): T => {
        if (value === null || value === undefined) {
          throw new Error(`${what} missing`);
        }
        return value;
      };
      const measureRect = required(
        document.querySelector('music-measure'),
        'measure'
      ).getBoundingClientRect();
      const containerRect = (id: string) => {
        const rect = required(
          document
            .getElementById(id)
            ?.shadowRoot?.querySelector('.staff-container'),
          `${id} staff container`
        ).getBoundingClientRect();
        return {
          top: rect.top - measureRect.top,
          bottom: rect.bottom - measureRect.top,
        };
      };
      const elements = Object.fromEntries(
        ids.map((id) => {
          const element = required(document.getElementById(id), id);
          const shadowRoot = required(element.shadowRoot, `${id} shadow root`);
          const heads = Array.from(shadowRoot.querySelectorAll('.head')).map(
            (head) => head.getBoundingClientRect()
          );
          const stem = shadowRoot.querySelector('.stem');
          const stemRect = stem?.getBoundingClientRect();
          return [
            id,
            {
              stemUp: (element as unknown as { stemUp: boolean }).stemUp,
              headLeft:
                Math.min(...heads.map((h) => h.left)) - measureRect.left,
              headRight:
                Math.max(...heads.map((h) => h.right)) - measureRect.left,
              headTop: Math.min(...heads.map((h) => h.top)) - measureRect.top,
              headBottom:
                Math.max(...heads.map((h) => h.bottom)) - measureRect.top,
              stemTop: stemRect ? stemRect.top - measureRect.top : null,
              stemBottom: stemRect ? stemRect.bottom - measureRect.top : null,
            },
          ];
        })
      );
      return {
        treble: containerRect('treble'),
        bass: containerRect('bass'),
        elements,
      };
    }, ids);
  }

  // Measure-relative box of the tuplet numeral a staff drew itself.
  async function readStaffNumeral(page: Page, staffId: string) {
    return page.evaluate((staffId) => {
      const measure = document.querySelector('music-measure');
      const numeral = document
        .getElementById(staffId)
        ?.shadowRoot?.querySelector('.tuplets-container .tuplet-numeral');
      if (!measure || !numeral) {
        throw new Error(`${staffId} tuplet numeral missing`);
      }
      const measureTop = measure.getBoundingClientRect().top;
      const rect = numeral.getBoundingClientRect();
      return { top: rect.top - measureTop, bottom: rect.bottom - measureTop };
    }, staffId);
  }

  test('outer notes on different staves: one bracket centred in the gap, stems into the gap, each hook toward its own outer note', async ({
    page,
  }) => {
    await buildCrossStaffTuplet(page, trebleToBass);

    const brackets = await readBrackets(page);
    const geometry = await readGeometry(page, ['a4', 'g5', 'f3']);
    const { a4, g5, f3 } = geometry.elements;

    expect(a4.stemUp).toBe(false);
    expect(g5.stemUp).toBe(false);
    expect(f3.stemUp).toBe(true);

    expect(brackets.overlayBrackets).toBe(1);
    expect(brackets.trebleBrackets).toBe(0);
    expect(brackets.bassBrackets).toBe(0);

    const arms = brackets.lines.filter((line) => line.y1 === line.y2);
    const hooks = brackets.lines
      .filter((line) => line.x1 === line.x2)
      .sort((a, b) => a.x1 - b.x1);
    expect(arms.length).toBe(2);
    expect(hooks.length).toBe(2);

    const lineY = arms[0].y1;
    expect(lineY).toBeGreaterThan(
      Math.max(
        geometry.treble.bottom,
        a4.stemBottom ?? -Infinity,
        g5.stemBottom ?? -Infinity
      )
    );
    expect(lineY).toBeLessThan(
      Math.min(geometry.bass.top, f3.stemTop ?? Infinity)
    );

    // Treble → bass: the start hook points up, the end hook down.
    expect(hooks[0].y2).toBeLessThan(hooks[0].y1);
    expect(hooks[1].y2).toBeGreaterThan(hooks[1].y1);
    expect(hooks[0].x1).toBeCloseTo(a4.headLeft, 0);
    expect(hooks[1].x1).toBeCloseTo(f3.headRight, 0);
  });

  test('a bass → treble line mirrors the hooks (7.43.09 bar 2, a 5:4 quintuplet)', async ({
    page,
  }) => {
    await buildCrossStaffTuplet(page, {
      topRatio: '5:4',
      bottomRatio: '5:4',
      top: [
        { kind: 'rest', duration: 'half', id: 'top-spacer', hidden: true },
        {
          kind: 'note',
          note: 'E',
          octave: '5',
          duration: 'sixteenth',
          id: 'e5',
        },
        {
          kind: 'note',
          note: 'B',
          octave: '5',
          duration: 'sixteenth',
          id: 'b5',
        },
      ],
      bottom: [
        { kind: 'note', note: 'C', octave: '3', duration: 'half', id: 'c3' },
        { kind: 'rest', duration: 'eighth', id: 'bottom-spacer', hidden: true },
      ],
    });

    const brackets = await readBrackets(page);
    const hooks = brackets.lines
      .filter((line) => line.x1 === line.x2)
      .sort((a, b) => a.x1 - b.x1);

    expect(brackets.overlayBrackets).toBe(1);
    expect(hooks[0].y2).toBeGreaterThan(hooks[0].y1);
    expect(hooks[1].y2).toBeLessThan(hooks[1].y1);
  });

  test('outer notes on the bottom staff: the bottom staff draws one bracket below the system, enclosing every member', async ({
    page,
  }) => {
    await buildCrossStaffTuplet(page, {
      top: [
        { kind: 'rest', duration: 'quarter', id: 'top-spacer-1', hidden: true },
        { kind: 'note', note: 'B', octave: '4', duration: 'quarter', id: 'b4' },
        { kind: 'rest', duration: 'quarter', id: 'top-spacer-2', hidden: true },
      ],
      bottom: [
        { kind: 'note', note: 'F', octave: '3', duration: 'quarter', id: 'f3' },
        {
          kind: 'rest',
          duration: 'quarter',
          id: 'bottom-spacer',
          hidden: true,
        },
        { kind: 'note', note: 'C', octave: '3', duration: 'quarter', id: 'c3' },
      ],
    });

    const brackets = await readBrackets(page);
    const geometry = await readGeometry(page, ['b4', 'f3', 'c3']);
    const numeralY = (await readStaffNumeral(page, 'bass')).top;

    expect(geometry.elements.b4.stemUp).toBe(false);
    expect(brackets.bassBrackets).toBe(1);
    expect(brackets.trebleBrackets).toBe(0);
    expect(brackets.overlayBrackets).toBe(0);
    expect(numeralY).toBeGreaterThan(geometry.bass.bottom);
    expect(numeralY).toBeGreaterThan(geometry.elements.c3.headBottom);
  });

  test('placement="above" on either wrapper moves the bracket outside the top of the system', async ({
    page,
  }) => {
    await buildCrossStaffTuplet(page, {
      ...trebleToBass,
      bottomPlacement: 'above',
    });

    const brackets = await readBrackets(page);
    const geometry = await readGeometry(page, ['a4']);
    const numeralBottom = (await readStaffNumeral(page, 'treble')).bottom;

    expect(brackets.trebleBrackets).toBe(1);
    expect(brackets.bassBrackets).toBe(0);
    expect(brackets.overlayBrackets).toBe(0);
    expect(numeralBottom).toBeLessThan(geometry.treble.top);
  });

  test('an invalid group (mismatched ratios) warns and falls back to each staff drawing its own bracket', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });

    await buildCrossStaffTuplet(page, {
      ...trebleToBass,
      bottomRatio: '3:1',
    });

    const brackets = await readBrackets(page);
    expect(warnings.some((w) => w.includes('different ratios'))).toBe(true);
    expect(brackets.overlayBrackets).toBe(0);
    expect(brackets.trebleBrackets).toBe(1);
    expect(brackets.bassBrackets).toBe(1);
  });

  test('a hidden spacer rest draws nothing but keeps its beat time', async ({
    page,
  }) => {
    await buildCrossStaffTuplet(page, trebleToBass);

    const readSpacing = () =>
      page.evaluate(() => {
        const spacer = document.getElementById('bottom-spacer');
        const f3 = document.getElementById('f3');
        const alignedRest = document.getElementById('top-spacer');
        if (!spacer || !f3 || !alignedRest) {
          throw new Error('fixture elements missing');
        }
        return {
          spacerVisibility: getComputedStyle(spacer).visibility,
          f3Left: f3.getBoundingClientRect().left,
          alignedRestLeft: alignedRest.getBoundingClientRect().left,
        };
      });

    const hidden = await readSpacing();
    expect(hidden.spacerVisibility).toBe('hidden');
    // The treble spacer sits on triplet beat 3, the same beat as F3 (a beat
    // apart would be tens of px; sub-pixel staff differences are not).
    expect(Math.abs(hidden.f3Left - hidden.alignedRestLeft)).toBeLessThan(2);

    await page.evaluate(() => {
      for (const id of ['top-spacer', 'bottom-spacer']) {
        document.getElementById(id)?.removeAttribute('hidden');
      }
    });
    await waitForRedrawCycle(page);
    const visible = await readSpacing();
    expect(visible.spacerVisibility).toBe('visible');
    expect(Math.abs(visible.f3Left - hidden.f3Left)).toBeLessThan(2);
  });

  test('repeated resizes settle without a runaway redraw', async ({ page }) => {
    test.setTimeout(15_000);
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.text().includes('did not converge')) {
        warnings.push(message.text());
      }
    });
    await buildCrossStaffTuplet(page, trebleToBass);

    for (const width of [500, 300, 700, 250, 900, 400]) {
      await resizeHost(page, width);
    }

    const brackets = await readBrackets(page);
    expect(warnings).toEqual([]);
    expect(brackets.overlayBrackets).toBe(1);
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — slurs`, () => {
  test('a slur across a beam-group majority-2-vs-1 sits on the majority side', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);

        // Treble (top staff) contributes 2 of the group's 3 members — the
        // majority — so the slur (spanning the whole group) sits above.
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote1 = document.createElement(noteTag);
        trebleNote1.setAttribute('note', 'G');
        trebleNote1.setAttribute('octave', '5');
        trebleNote1.setAttribute('duration', 'eighth');
        trebleNote1.setAttribute('beam-group', 'g1');
        trebleNote1.setAttribute('slur', 'start');
        treble.appendChild(trebleNote1);
        const trebleNote2 = document.createElement(noteTag);
        trebleNote2.setAttribute('note', 'A');
        trebleNote2.setAttribute('octave', '5');
        trebleNote2.setAttribute('duration', 'eighth');
        trebleNote2.setAttribute('beam-group', 'g1');
        treble.appendChild(trebleNote2);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'eighth');
        bassNote.setAttribute('beam-group', 'g1');
        bassNote.setAttribute('slur', 'end');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const path = measure?.shadowRoot?.querySelector<SVGPathElement>(
        '.connectors-overlay .connector path:not(.connector-ink)'
      );
      if (!path) {
        return null;
      }
      const length = path.getTotalLength();
      const from = path.getPointAtLength(0);
      const middle = path.getPointAtLength(length / 2);
      const to = path.getPointAtLength(length);
      return {
        fromX: from.x,
        fromY: from.y,
        middleX: middle.x,
        middleY: middle.y,
        toX: to.x,
        toY: to.y,
      };
    });
    if (result === null) {
      throw new Error('geometry not ready');
    }

    // Majority (treble, top) → above: the curve's middle sits above the
    // straight line between its anchors.
    const { fromX, fromY, middleX, middleY, toX, toY } = result;
    const straightLineYAtMiddle =
      fromY + ((middleX - fromX) / (toX - fromX)) * (toY - fromY);
    expect(middleY).toBeLessThan(straightLineYAtMiddle);
  });

  test('a slur whose two endpoints both sit on the beam-group majority staff anchors above their noteheads and never crosses the real beam polygon', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);

        // A single melodic line alternating treble → bass → treble — the
        // slur's two endpoints both land on the majority (treble) staff, so
        // the arc sits above it, over the treble noteheads, entirely on the
        // far side of the shared beam.
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const t1 = document.createElement(noteTag);
        t1.setAttribute('note', 'G');
        t1.setAttribute('octave', '5');
        t1.setAttribute('duration', 'eighth');
        t1.setAttribute('beam-group', 'g1');
        t1.setAttribute('slur', 'start');
        treble.appendChild(t1);
        const trebleRest = document.createElement(restTag);
        trebleRest.setAttribute('duration', 'eighth');
        treble.appendChild(trebleRest);
        const t2 = document.createElement(noteTag);
        t2.setAttribute('note', 'A');
        t2.setAttribute('octave', '5');
        t2.setAttribute('duration', 'eighth');
        t2.setAttribute('beam-group', 'g1');
        t2.setAttribute('slur', 'end');
        treble.appendChild(t2);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassRest1 = document.createElement(restTag);
        bassRest1.setAttribute('duration', 'eighth');
        bass.appendChild(bassRest1);
        const b1 = document.createElement(noteTag);
        b1.setAttribute('note', 'C');
        b1.setAttribute('octave', '3');
        b1.setAttribute('duration', 'eighth');
        b1.setAttribute('beam-group', 'g1');
        bass.appendChild(b1);
        const bassRest2 = document.createElement(restTag);
        bassRest2.setAttribute('duration', 'eighth');
        bass.appendChild(bassRest2);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      {
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        restTag: MUSIC_REST,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const t1 = document.querySelector('music-staff#treble music-note');
      const head1 = t1?.shadowRoot?.querySelector('.head');
      const beamRect = measure?.shadowRoot
        ?.querySelector('.double-stemmed-beam')
        ?.getBoundingClientRect();
      const path = measure?.shadowRoot?.querySelector<SVGPathElement>(
        '.connectors-overlay .connector path:not(.connector-ink)'
      );
      if (!measure || !head1 || !beamRect || !path) {
        return null;
      }
      const measureRect = measure.getBoundingClientRect();
      const length = path.getTotalLength();
      const samples = Array.from({ length: 41 }, (_, i) => {
        const point = path.getPointAtLength((length * i) / 40);
        return { x: point.x, y: point.y };
      });
      const headRect = head1.getBoundingClientRect();
      return {
        samples,
        headTop: headRect.top - measureRect.top,
        beamRect: {
          left: beamRect.left - measureRect.left,
          right: beamRect.right - measureRect.left,
          top: beamRect.top - measureRect.top,
          bottom: beamRect.bottom - measureRect.top,
        },
      };
    });
    if (result === null) {
      throw new Error('geometry not ready');
    }

    // Treble is the top staff (forced stem-down), so its notehead faces the
    // slur's side: the curve starts just above the notehead.
    const { samples, headTop, beamRect } = result;
    expect(samples[0].y).toBeLessThan(headTop);
    expect(headTop - samples[0].y).toBeLessThan(15);

    for (const point of samples) {
      const insideBeam =
        point.x >= beamRect.left &&
        point.x <= beamRect.right &&
        point.y >= beamRect.top &&
        point.y <= beamRect.bottom;
      expect(insideBeam).toBe(false);
    }
  });

  test('a slur between two inner-voice beam-group members anchors both endpoints near their real stem tips, not the noteheads', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag, voiceTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'G');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'eighth');
        trebleNote.setAttribute('beam-group', 'g1');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const voice1 = document.createElement(voiceTag);
        const voice1Note = document.createElement(noteTag);
        voice1Note.setAttribute('note', 'C');
        voice1Note.setAttribute('octave', '4');
        voice1Note.setAttribute('duration', 'quarter');
        voice1.appendChild(voice1Note);
        bass.appendChild(voice1);
        const voice2 = document.createElement(voiceTag);
        const inner1 = document.createElement(noteTag);
        inner1.setAttribute('note', 'C');
        inner1.setAttribute('octave', '3');
        inner1.setAttribute('duration', 'eighth');
        inner1.setAttribute('beam-group', 'g1');
        inner1.setAttribute('slur', 'start');
        inner1.id = 'inner-1';
        voice2.appendChild(inner1);
        const inner2 = document.createElement(noteTag);
        inner2.setAttribute('note', 'D');
        inner2.setAttribute('octave', '3');
        inner2.setAttribute('duration', 'eighth');
        inner2.setAttribute('slur', 'end');
        inner2.id = 'inner-2';
        voice2.appendChild(inner2);
        bass.appendChild(voice2);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      {
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        voiceTag: MUSIC_VOICE,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const inner1 = document.getElementById('inner-1');
      const head1 = inner1?.shadowRoot?.querySelector('.head');
      const stem1 = inner1?.shadowRoot?.querySelector('.stem');
      const beamRect = measure?.shadowRoot
        ?.querySelector('.double-stemmed-beam')
        ?.getBoundingClientRect();
      const path = measure?.shadowRoot?.querySelector(
        '.connectors-overlay .connector path:not(.connector-ink)'
      );
      if (!measure || !head1 || !stem1 || !beamRect || !path) {
        return null;
      }
      const d = path.getAttribute('d') ?? '';
      const m = d.match(
        /M ([\d.-]+) ([\d.-]+) Q ([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+)/
      );
      if (!m) {
        return null;
      }
      const [, fromX, fromY, cx, cy, toX, toY] = m.map(Number);
      const headRect = head1.getBoundingClientRect();
      const stemRect = stem1.getBoundingClientRect();
      const measureRect = measure.getBoundingClientRect();
      return {
        curve: { fromX, fromY, cx, cy, toX, toY },
        headTop: headRect.top,
        stemTop: stemRect.top,
        beamRect: {
          left: beamRect.left - measureRect.left,
          right: beamRect.right - measureRect.left,
          top: beamRect.top - measureRect.top,
          bottom: beamRect.bottom - measureRect.top,
        },
      };
    });
    if (result === null) {
      throw new Error('geometry not ready');
    }

    // The slur's own start anchor (real page Y) sits close to the real
    // stem tip, not the notehead — voice 2's inner-voice member is forced
    // stem-up (bottom-staff role), so its stem tip is well above its own
    // notehead; the ordinary notehead-relative anchor would land near
    // headTop, far below stemTop.
    const { fromX, fromY, cx, cy, toX, toY } = result.curve;
    const distanceToStemTip = Math.abs(fromY - result.stemTop);
    const distanceToHead = Math.abs(fromY - result.headTop);
    expect(distanceToStemTip).toBeLessThan(distanceToHead);

    // Both slur endpoints sit on the same staff (bass) — an avoidable
    // crossing (unlike the cross-staff case above), so beam-avoidance
    // should have kept this curve genuinely clear of the real beam
    // polygon. Sample the actual quadratic Bezier (matching createCurveSvg's
    // own construction) across its span.
    const { beamRect } = result;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const mt = 1 - t;
      const x = mt * mt * fromX + 2 * mt * t * cx + t * t * toX;
      const y = mt * mt * fromY + 2 * mt * t * cy + t * t * toY;
      const insideBeam =
        x >= beamRect.left &&
        x <= beamRect.right &&
        y >= beamRect.top &&
        y <= beamRect.bottom;
      expect(insideBeam).toBe(false);
    }
  });
});

test.describe(`${MUSIC_MEASURE} phrase slurs (slur-group)`, () => {
  // Two "legs" of a
  // single-line hand-crossing passage (bass eighths beamed on their own,
  // then treble eighths beamed on their own — plain per-staff beaming, no
  // beam-group at all), chained by a short bridging slur between legs.
  // Four breakpoint notes share one slur-group id, in temporal order:
  // bass1-first (F2), treble1-last (D5), bass2-first (C3), treble2-last
  // (G5): exactly 3 curves (F2->D5, D5->C3, C3->G5), in rendered x order,
  // not DOM order (the treble staff comes first in the DOM).
  test('a slur-group chain across two legs draws exactly 3 curves, each between the correct real noteheads', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const composition = document.createElement(compositionTag);

        const addRests = (staff: Element, count: number): void => {
          for (let i = 0; i < count; i++) {
            const rest = document.createElement(restTag);
            rest.setAttribute('duration', 'eighth');
            staff.appendChild(rest);
          }
        };

        const addNote = (
          staff: Element,
          note: string,
          octave: string,
          slurGroup?: string
        ): Element => {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', octave);
          el.setAttribute('duration', 'eighth');
          if (slurGroup) {
            el.setAttribute('slur-group', slurGroup);
          }
          staff.appendChild(el);
          return el;
        };

        // Measure 1: bass F2-A2-D3-F3, then treble D4-F4-A4-D5.
        const measure1 = document.createElement(measureTag);
        const treble1 = document.createElement(staffTag);
        treble1.setAttribute('clef', 'treble');
        treble1.id = 'treble1';
        addRests(treble1, 4);
        addNote(treble1, 'D', '4');
        addNote(treble1, 'F', '4');
        addNote(treble1, 'A', '4');
        const d5 = addNote(treble1, 'D', '5', 'phrase1');
        d5.id = 'd5';
        const bass1 = document.createElement(staffTag);
        bass1.setAttribute('clef', 'bass');
        bass1.id = 'bass1';
        const f2 = addNote(bass1, 'F', '2', 'phrase1');
        f2.id = 'f2';
        addNote(bass1, 'A', '2');
        addNote(bass1, 'D', '3');
        addNote(bass1, 'F', '3');
        addRests(bass1, 4);
        measure1.appendChild(treble1);
        measure1.appendChild(bass1);

        // Measure 2: bass C3-E3-A3-C4, then treble A4-C5-E5-G5.
        const measure2 = document.createElement(measureTag);
        const treble2 = document.createElement(staffTag);
        treble2.setAttribute('clef', 'treble');
        treble2.id = 'treble2';
        addRests(treble2, 4);
        addNote(treble2, 'A', '4');
        addNote(treble2, 'C', '5');
        addNote(treble2, 'E', '5');
        const g5 = addNote(treble2, 'G', '5', 'phrase1');
        g5.id = 'g5';
        const bass2 = document.createElement(staffTag);
        bass2.setAttribute('clef', 'bass');
        bass2.id = 'bass2';
        const c3 = addNote(bass2, 'C', '3', 'phrase1');
        c3.id = 'c3';
        addNote(bass2, 'E', '3');
        addNote(bass2, 'A', '3');
        addNote(bass2, 'C', '4');
        addRests(bass2, 4);
        measure2.appendChild(treble2);
        measure2.appendChild(bass2);

        composition.appendChild(measure1);
        composition.appendChild(measure2);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        restTag: MUSIC_REST,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const composition = document.querySelector('music-composition');
      // Curves are rooted at .composition-wrapper, which is inset in a host
      // wider than max-width.
      const wrapperRect = composition?.shadowRoot
        ?.querySelector('.composition-wrapper')
        ?.getBoundingClientRect();
      const paths = Array.from(
        composition?.shadowRoot?.querySelectorAll(
          '.connectors-overlay .connector path:not(.connector-ink)'
        ) ?? []
      ) as SVGPathElement[];

      const noteheadX = (id: string): number | null => {
        const note = document.getElementById(id);
        const head = note?.shadowRoot?.querySelector('.head');
        const rect = head?.getBoundingClientRect();
        return rect && wrapperRect
          ? rect.left + rect.width / 2 - wrapperRect.left
          : null;
      };

      const parsed = paths
        .map((path) => {
          const d = path.getAttribute('d') ?? '';
          const m = d.match(/^M ([\d.-]+) [\d.-]+ .* ([\d.-]+) [\d.-]+$/);
          return m ? { fromX: Number(m[1]), toX: Number(m[2]) } : null;
        })
        .filter((p): p is { fromX: number; toX: number } => p !== null)
        .sort((a, b) => a.fromX - b.fromX);

      return {
        pathCount: paths.length,
        parsed,
        f2X: noteheadX('f2'),
        d5X: noteheadX('d5'),
        c3X: noteheadX('c3'),
        g5X: noteheadX('g5'),
      };
    });

    expect(result.pathCount).toBe(3);
    expect(result.f2X).not.toBeNull();
    expect(result.d5X).not.toBeNull();
    expect(result.c3X).not.toBeNull();
    expect(result.g5X).not.toBeNull();

    const tolerance = 15;
    // Curve 1: F2 -> D5
    expect(Math.abs(result.parsed[0].fromX - (result.f2X ?? 0))).toBeLessThan(
      tolerance
    );
    expect(Math.abs(result.parsed[0].toX - (result.d5X ?? 0))).toBeLessThan(
      tolerance
    );
    // Curve 2 (the bridge): D5 -> C3
    expect(Math.abs(result.parsed[1].fromX - (result.d5X ?? 0))).toBeLessThan(
      tolerance
    );
    expect(Math.abs(result.parsed[1].toX - (result.c3X ?? 0))).toBeLessThan(
      tolerance
    );
    // Curve 3: C3 -> G5
    expect(Math.abs(result.parsed[2].fromX - (result.c3X ?? 0))).toBeLessThan(
      tolerance
    );
    expect(Math.abs(result.parsed[2].toX - (result.g5X ?? 0))).toBeLessThan(
      tolerance
    );
  });
});

type ScreenPoint = { x: number; y: number };

type SlurGeometry = {
  from: ScreenPoint;
  to: ScreenPoint;
  middle: ScreenPoint;
  // The entries whose glyphs sit nearest each end of the curve — its own
  // endpoints.
  endpointOwners: string[];
  // Smallest gap from the curve to each entry's glyphs (keyed by the entry's
  // id, or a positional label) and to each beam's real outline.
  gaps: { owner: string; gap: number }[];
};

// Samples every connector the composition draws and measures how close each
// comes to every note/chord/rest glyph and every beam, in screen space.
async function measureCompositionSlurs(page: Page): Promise<SlurGeometry[]> {
  return page.evaluate(() => {
    const composition = document.querySelector('music-composition');
    const paths = Array.from(
      composition?.shadowRoot?.querySelectorAll<SVGPathElement>(
        '.connectors-overlay .connector path:not(.connector-ink)'
      ) ?? []
    );
    const entries = Array.from(
      document.querySelectorAll(
        'music-note:not(music-chord music-note), music-chord, music-rest'
      )
    ).map((element, index) => ({
      owner: element.id || `${element.tagName.toLowerCase()}-${index}`,
      rects: Array.from(
        element.shadowRoot?.querySelectorAll<SVGGraphicsElement>(
          'path, ellipse, line, rect, polygon, polyline, circle, text'
        ) ?? []
      )
        .filter((shape) => !shape.classList.contains('head-hit-zone'))
        .map((shape) => shape.getBoundingClientRect())
        .filter((rect) => rect.width > 0 || rect.height > 0),
    }));
    const beamPolygons = [
      ...Array.from(document.querySelectorAll('music-staff')).flatMap((staff) =>
        Array.from(
          staff.shadowRoot?.querySelectorAll<SVGPolygonElement>('.beam') ?? []
        )
      ),
      ...Array.from(document.querySelectorAll('music-measure')).flatMap(
        (measure) =>
          Array.from(
            measure.shadowRoot?.querySelectorAll<SVGPolygonElement>(
              '.double-stemmed-beam'
            ) ?? []
          )
      ),
    ].map((polygon) => {
      const matrix = polygon.getScreenCTM();
      return Array.from({ length: polygon.points.numberOfItems }, (_, i) => {
        const point = polygon.points.getItem(i);
        const screen = new DOMPoint(point.x, point.y).matrixTransform(
          matrix ?? undefined
        );
        return { x: screen.x, y: screen.y };
      });
    });

    const rectGap = (point: { x: number; y: number }, rect: DOMRect) =>
      Math.hypot(
        Math.max(rect.left - point.x, 0, point.x - rect.right),
        Math.max(rect.top - point.y, 0, point.y - rect.bottom)
      );
    const polygonGap = (
      point: { x: number; y: number },
      corners: { x: number; y: number }[]
    ) => {
      let inside = false;
      for (let i = 0, j = corners.length - 1; i < corners.length; j = i++) {
        const a = corners[i];
        const b = corners[j];
        if (
          a.y > point.y !== b.y > point.y &&
          point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
        ) {
          inside = !inside;
        }
      }
      if (inside) {
        return 0;
      }
      return Math.min(
        ...corners.map((a, i) => {
          const b = corners[(i + 1) % corners.length];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const t = Math.max(
            0,
            Math.min(
              1,
              ((point.x - a.x) * dx + (point.y - a.y) * dy) /
                (dx * dx + dy * dy || 1)
            )
          );
          return Math.hypot(point.x - a.x - t * dx, point.y - a.y - t * dy);
        })
      );
    };

    return paths.map((path) => {
      const matrix = path.getScreenCTM();
      const length = path.getTotalLength();
      const samples = Array.from({ length: 301 }, (_, i) => {
        const point = path.getPointAtLength((length * i) / 300);
        const screen = new DOMPoint(point.x, point.y).matrixTransform(
          matrix ?? undefined
        );
        return { x: screen.x, y: screen.y };
      });
      const nearestOwner = (point: { x: number; y: number }) =>
        entries.reduce(
          (best, entry) => {
            const gap = Math.min(...entry.rects.map((r) => rectGap(point, r)));
            return gap < best.gap ? { owner: entry.owner, gap } : best;
          },
          { owner: '', gap: Infinity }
        ).owner;
      const from = samples[0];
      const to = samples[samples.length - 1];
      return {
        from,
        to,
        middle: samples[150],
        endpointOwners: [nearestOwner(from), nearestOwner(to)],
        gaps: [
          ...entries.map((entry) => ({
            owner: entry.owner,
            gap: Math.min(
              ...samples.flatMap((point) =>
                entry.rects.map((rect) => rectGap(point, rect))
              )
            ),
          })),
          ...beamPolygons.map((corners) => ({
            owner: 'beam',
            gap: Math.min(
              ...samples.map((point) => polygonGap(point, corners))
            ),
          })),
        ],
      };
    });
  });
}

function expectClearOfOtherEntries(slur: SlurGeometry): void {
  for (const { owner, gap } of slur.gaps) {
    if (slur.endpointOwners.includes(owner)) {
      continue;
    }
    expect(
      gap,
      `slur comes within ${gap.toFixed(1)}px of ${owner}`
    ).toBeGreaterThan(SLUR_OBSTACLE_CLEARANCE_PX - 1);
  }
}

function expectAbove(slur: SlurGeometry): void {
  const { from, to, middle } = slur;
  const chordY =
    from.y + ((middle.x - from.x) / (to.x - from.x)) * (to.y - from.y);
  expect(middle.y).toBeLessThan(chordY);
}

// Literal replica of keyboard.stories.ts's HandCrossingPassage: two
// independently-slurred legs — leg 1 ordinary (stems away from the gap on
// both staves), leg 2 with `stem-direction` reversing both staves' stems
// toward the gap. Each leg splits its notes 3–3 between the staves, so both
// slurs sit above, with both anchors on that side.
async function buildHandCrossingPassage(page: Page): Promise<void> {
  await page.evaluate(
    ({ compositionTag, measureTag, staffTag, noteTag, restTag }) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = '';
      const composition = document.createElement(compositionTag);
      composition.setAttribute('time', '3/4');

      const addRests = (staff: Element, count: number): void => {
        for (let i = 0; i < count; i++) {
          const rest = document.createElement(restTag);
          rest.setAttribute('duration', 'eighth');
          staff.appendChild(rest);
        }
      };

      const addNote = (
        staff: Element,
        note: string,
        octave: string,
        id?: string,
        attrs?: Record<string, string>
      ): Element => {
        const el = document.createElement(noteTag);
        el.setAttribute('note', note);
        el.setAttribute('octave', octave);
        el.setAttribute('duration', 'eighth');
        if (attrs) {
          for (const [k, v] of Object.entries(attrs)) {
            el.setAttribute(k, v);
          }
        }
        if (id) {
          el.id = id;
        }
        staff.appendChild(el);
        return el;
      };

      const measure1 = document.createElement(measureTag);
      const treble1 = document.createElement(staffTag);
      treble1.setAttribute('clef', 'treble');
      treble1.setAttribute('group', 'grand');
      treble1.setAttribute('time', '3/4');
      addRests(treble1, 3);
      addNote(treble1, 'E', '4');
      addNote(treble1, 'G', '4');
      addNote(treble1, 'B', '4', 'leg1-end', { slur: 'start' });
      const bass1 = document.createElement(staffTag);
      bass1.setAttribute('clef', 'bass');
      bass1.setAttribute('time', '3/4');
      addNote(bass1, 'E', '3', 'leg1-start', {
        slur: 'end',
        for: 'leg1-end',
      });
      addNote(bass1, 'G', '3');
      addNote(bass1, 'B', '3');
      addRests(bass1, 3);
      measure1.appendChild(treble1);
      measure1.appendChild(bass1);

      const measure2 = document.createElement(measureTag);
      const treble2 = document.createElement(staffTag);
      treble2.setAttribute('clef', 'treble');
      treble2.setAttribute('group', 'grand');
      treble2.setAttribute('time', '3/4');
      addRests(treble2, 3);
      addNote(treble2, 'C', '5', undefined, { 'stem-direction': 'down' });
      addNote(treble2, 'E', '5', undefined, { 'stem-direction': 'down' });
      addNote(treble2, 'G', '5', 'leg2-end', {
        'stem-direction': 'down',
        slur: 'start',
      });
      const bass2 = document.createElement(staffTag);
      bass2.setAttribute('clef', 'bass');
      bass2.setAttribute('time', '3/4');
      addNote(bass2, 'C', '4', 'leg2-start', {
        'stem-direction': 'up',
        slur: 'end',
        for: 'leg2-end',
      });
      addNote(bass2, 'E', '4', undefined, { 'stem-direction': 'up' });
      addNote(bass2, 'G', '4', undefined, { 'stem-direction': 'up' });
      addRests(bass2, 3);
      measure2.appendChild(treble2);
      measure2.appendChild(bass2);

      composition.appendChild(measure1);
      composition.appendChild(measure2);
      host.appendChild(composition);
    },
    {
      compositionTag: MUSIC_COMPOSITION,
      measureTag: MUSIC_MEASURE,
      staffTag: MUSIC_STAFF,
      noteTag: MUSIC_NOTE,
      restTag: MUSIC_REST,
    }
  );
  await waitForRedrawCycle(page);
  await waitForRedrawCycle(page);
}

test.describe(`${MUSIC_MEASURE} hand-crossing passage (cross-staff slur placement)`, () => {
  test('neither leg touches any other note, stem, flag, rest or beam', async ({
    page,
  }) => {
    await buildHandCrossingPassage(page);
    const slurs = await measureCompositionSlurs(page);

    expect(slurs).toHaveLength(2);
    for (const slur of slurs) {
      expectClearOfOtherEntries(slur);
    }
  });

  test('both legs sit above, with each anchor on that side: at the notehead when it faces up, past the stem tip when the stem points up', async ({
    page,
  }) => {
    await buildHandCrossingPassage(page);
    const slurs = await measureCompositionSlurs(page);
    const endpoints = await page.evaluate(() => {
      const geometry = (id: string) => {
        const note = document.getElementById(id);
        const head = note?.shadowRoot?.querySelector('.head');
        const stem = note?.shadowRoot?.querySelector('.stem');
        const headRect = head?.getBoundingClientRect();
        const stemRect = stem?.getBoundingClientRect();
        if (!headRect || !stemRect) {
          throw new Error(`geometry not ready for ${id}`);
        }
        return {
          centerX: headRect.left + headRect.width / 2,
          headTop: headRect.top,
          stemTop: stemRect.top,
        };
      };
      return {
        leg1Start: geometry('leg1-start'),
        leg1End: geometry('leg1-end'),
        leg2Start: geometry('leg2-start'),
        leg2End: geometry('leg2-end'),
      };
    });

    expect(slurs).toHaveLength(2);
    const anchorNear = (slur: SlurGeometry, x: number): ScreenPoint =>
      Math.abs(slur.from.x - x) < Math.abs(slur.to.x - x) ? slur.from : slur.to;
    const [leg1, leg2] = [...slurs].sort(
      (a, b) => Math.min(a.from.x, a.to.x) - Math.min(b.from.x, b.to.x)
    );

    expectAbove(leg1);
    expectAbove(leg2);

    // Leg 1: E3 (stem down) anchors just above its notehead; B4 (stem up,
    // beam above) anchors past its stem tip.
    expect(anchorNear(leg1, endpoints.leg1Start.centerX).y).toBeLessThan(
      endpoints.leg1Start.headTop
    );
    expect(anchorNear(leg1, endpoints.leg1End.centerX).y).toBeLessThan(
      endpoints.leg1End.stemTop
    );

    // Leg 2: C4 (stem up toward the gap) anchors past its stem tip; G5 (stem
    // down) anchors just above its notehead.
    expect(anchorNear(leg2, endpoints.leg2Start.centerX).y).toBeLessThan(
      endpoints.leg2Start.stemTop
    );
    expect(anchorNear(leg2, endpoints.leg2End.centerX).y).toBeLessThan(
      endpoints.leg2End.headTop
    );
  });

  test('a slur-group phrase chained across both hands touches no other entry', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const composition = document.createElement(compositionTag);

        const fill = (
          staff: Element,
          items: (string | null)[],
          slurGroupAt: number[]
        ): void => {
          items.forEach((item, index) => {
            if (item === null) {
              const rest = document.createElement(restTag);
              rest.setAttribute('duration', 'eighth');
              staff.appendChild(rest);
              return;
            }
            const note = document.createElement(noteTag);
            note.setAttribute('note', item[0]);
            note.setAttribute('octave', item[1]);
            note.setAttribute('duration', 'eighth');
            if (slurGroupAt.includes(index)) {
              note.setAttribute('slur-group', 'phrase1');
            }
            staff.appendChild(note);
          });
        };

        const legs: [(string | null)[], (string | null)[]][] = [
          [
            [null, null, null, null, 'D4', 'F4', 'A4', 'D5'],
            ['F2', 'A2', 'D3', 'F3', null, null, null, null],
          ],
          [
            [null, null, null, null, 'A4', 'C5', 'E5', 'G5'],
            ['C3', 'E3', 'A3', 'C4', null, null, null, null],
          ],
        ];
        for (const [trebleItems, bassItems] of legs) {
          const measure = document.createElement(measureTag);
          const treble = document.createElement(staffTag);
          treble.setAttribute('clef', 'treble');
          treble.setAttribute('group', 'grand');
          fill(treble, trebleItems, [7]);
          const bass = document.createElement(staffTag);
          bass.setAttribute('clef', 'bass');
          fill(bass, bassItems, [0]);
          measure.appendChild(treble);
          measure.appendChild(bass);
          composition.appendChild(measure);
        }
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        restTag: MUSIC_REST,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const slurs = await measureCompositionSlurs(page);
    expect(slurs).toHaveLength(3);
    for (const slur of slurs) {
      expectClearOfOtherEntries(slur);
    }
  });
});

// HandCrossingPassage's leg 2 in a standalone measure: the slur climbs over the
// treble rests, above the measure.
async function buildStandaloneTallSlur(page: Page): Promise<void> {
  await page.evaluate(
    ({ measureTag, staffTag, noteTag, restTag }) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = '';
      const measure = document.createElement(measureTag);
      measure.setAttribute('time', '3/4');

      const addNote = (
        staff: Element,
        note: string,
        octave: string,
        attrs: Record<string, string>
      ): void => {
        const el = document.createElement(noteTag);
        el.setAttribute('note', note);
        el.setAttribute('octave', octave);
        el.setAttribute('duration', 'eighth');
        for (const [k, v] of Object.entries(attrs)) {
          el.setAttribute(k, v);
        }
        staff.appendChild(el);
      };
      const addRests = (staff: Element): void => {
        for (let i = 0; i < 3; i++) {
          const rest = document.createElement(restTag);
          rest.setAttribute('duration', 'eighth');
          staff.appendChild(rest);
        }
      };

      // HandCrossingPassage's leg 2: the slur climbs over the treble rests.
      const treble = document.createElement(staffTag);
      treble.setAttribute('clef', 'treble');
      treble.setAttribute('time', '3/4');
      addRests(treble);
      addNote(treble, 'C', '5', { 'stem-direction': 'down' });
      addNote(treble, 'E', '5', { 'stem-direction': 'down' });
      addNote(treble, 'G', '5', {
        'stem-direction': 'down',
        slur: 'start',
        id: 'leg2-end',
      });
      const bass = document.createElement(staffTag);
      bass.setAttribute('clef', 'bass');
      bass.setAttribute('time', '3/4');
      addNote(bass, 'C', '4', {
        'stem-direction': 'up',
        slur: 'end',
        for: 'leg2-end',
      });
      addNote(bass, 'E', '4', { 'stem-direction': 'up' });
      addNote(bass, 'G', '4', { 'stem-direction': 'up' });
      addRests(bass);
      measure.appendChild(treble);
      measure.appendChild(bass);
      host.appendChild(measure);
    },
    {
      measureTag: MUSIC_MEASURE,
      staffTag: MUSIC_STAFF,
      noteTag: MUSIC_NOTE,
      restTag: MUSIC_REST,
    }
  );
  await waitForRedrawCycle(page);
  await waitForRedrawCycle(page);
}

test.describe(`${MUSIC_MEASURE} row spacing for connectors (standalone)`, () => {
  test('a standalone measure grows its own margin so a slur rising above it stays on the page', async ({
    page,
  }) => {
    await buildStandaloneTallSlur(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector<HTMLElement>('music-measure');
      const path = measure?.shadowRoot?.querySelector(
        '.connectors-overlay .connector path:not(.connector-ink)'
      );
      if (!measure || !path) {
        throw new Error('geometry not ready');
      }
      const marginTop = parseFloat(measure.style.marginTop || '0');
      return {
        marginTop,
        marginBoxTop: measure.getBoundingClientRect().top - marginTop,
        pathTop: path.getBoundingClientRect().top,
      };
    });

    expect(result.marginTop).toBeGreaterThan(0);
    expect(result.pathTop).toBeGreaterThanOrEqual(
      result.marginBoxTop + VERTICAL_OVERFLOW_CLEARANCE_PX - 1
    );
  });

  test("a standalone measure's margin clears once its slur is removed", async ({
    page,
  }) => {
    await buildStandaloneTallSlur(page);

    const readMargins = () =>
      page.evaluate(() => {
        const measure = document.querySelector<HTMLElement>('music-measure');
        return {
          top: measure?.style.marginTop ?? null,
          bottom: measure?.style.marginBottom ?? null,
        };
      });
    const before = await readMargins();
    expect(before.top !== '' || before.bottom !== '').toBe(true);

    await page.evaluate(() => {
      for (const note of Array.from(document.querySelectorAll('[slur]'))) {
        note.removeAttribute('slur');
      }
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    expect(await readMargins()).toEqual({ top: '', bottom: '' });
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beams (beam-group) — rests`, () => {
  async function buildTwoRestGroup(page: Page) {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.id = 'treble';
        const c = document.createElement(noteTag);
        c.setAttribute('note', 'C');
        c.setAttribute('octave', '5');
        c.setAttribute('duration', 'eighth');
        c.setAttribute('beam-group', 'g1');
        treble.appendChild(c);
        const trebleRest = document.createElement(restTag);
        trebleRest.setAttribute('duration', 'eighth');
        trebleRest.setAttribute('beam-group', 'g1');
        trebleRest.id = 'treble-rest';
        treble.appendChild(trebleRest);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.id = 'bass';
        const bassRest = document.createElement(restTag);
        bassRest.setAttribute('duration', 'eighth');
        bassRest.setAttribute('beam-group', 'g1');
        bassRest.id = 'bass-rest';
        bass.appendChild(bassRest);
        const d = document.createElement(noteTag);
        d.setAttribute('note', 'C');
        d.setAttribute('octave', '3');
        d.setAttribute('duration', 'eighth');
        d.setAttribute('beam-group', 'g1');
        bass.appendChild(d);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      {
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        restTag: MUSIC_REST,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  test("an auto-classified interior rest lands within REST_BEAM_CLEARANCE_PX of the beam's own near edge, on the side its neighbors resolve to", async ({
    page,
  }) => {
    await buildTwoRestGroup(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const beam = measure?.shadowRoot
        ?.querySelector('.double-stemmed-beam')
        ?.getBoundingClientRect();
      const trebleRest = document
        .getElementById('treble-rest')
        ?.getBoundingClientRect();
      const bassRest = document
        .getElementById('bass-rest')
        ?.getBoundingClientRect();
      return {
        beamTop: beam?.top,
        beamBottom: beam?.bottom,
        trebleRestTop: trebleRest?.top,
        bassRestTop: bassRest?.top,
      };
    });

    if (
      result.beamTop === undefined ||
      result.beamBottom === undefined ||
      result.trebleRestTop === undefined ||
      result.bassRestTop === undefined
    ) {
      throw new Error('geometry not ready');
    }

    // The treble rest's own neighbor (the bass note it precedes) is on the
    // bottom staff, so it auto-classifies 'below' — its visible glyph
    // feature (box-top + the duration's own internal offset) lands just
    // past the beam's own bottom edge.
    const trebleRestGlyphY = result.trebleRestTop + EIGHTH_REST_GLYPH_OFFSET;
    expect(trebleRestGlyphY).toBeGreaterThan(result.beamBottom);
    expect(trebleRestGlyphY).toBeLessThan(
      result.beamBottom + REST_BEAM_CLEARANCE_PX + 2
    );

    // The bass rest's own neighbor (the treble note it follows) is on the
    // top staff, so it auto-classifies 'above' — its glyph box ends just
    // before the beam's own top edge (rest boxes are a fixed height, so we
    // only assert the box starts above the beam, not the exact bottom).
    expect(result.bassRestTop).toBeLessThan(result.beamTop);
  });

  test("a rest at the same beat as a real note nudges clear of that note's own stem, not just its notehead", async ({
    page,
  }) => {
    await buildTwoRestGroup(page);

    const result = await page.evaluate(() => {
      const trebleRest = document
        .getElementById('treble-rest')
        ?.getBoundingClientRect();
      const bassNote = document.querySelector(
        '#bass music-note'
      ) as HTMLElement | null;
      const bassStem = bassNote?.shadowRoot
        ?.querySelector('.stem')
        ?.getBoundingClientRect();
      return {
        trebleRestRight: trebleRest?.right,
        bassStemLeft: bassStem?.left,
        bassStemRight: bassStem?.right,
      };
    });

    if (
      result.trebleRestRight === undefined ||
      result.bassStemLeft === undefined ||
      result.bassStemRight === undefined
    ) {
      throw new Error('geometry not ready');
    }

    // The rest shares a beat with the bass note, whose stem runs to the beam,
    // so the rest must end left of the stem.
    expect(result.trebleRestRight).toBeLessThan(result.bassStemLeft);
  });

  test('an explicit rest-staff-side overrides the auto-classification', async ({
    page,
  }) => {
    await buildTwoRestGroup(page);

    const readTrebleRestTop = () =>
      page.evaluate(
        () =>
          document.getElementById('treble-rest')?.getBoundingClientRect().top
      );

    // Auto-classification (its own neighbors are both bass-staff members —
    // see the interior-run case in doubleStemmedBeamRules.test.ts) resolves
    // this rest to 'below'.
    const belowTop = await readTrebleRestTop();

    await page.evaluate(() => {
      document
        .getElementById('treble-rest')
        ?.setAttribute('rest-staff-side', 'above');
    });
    await waitForRedrawCycle(page);
    const aboveTop = await readTrebleRestTop();

    if (belowTop === undefined || aboveTop === undefined) {
      throw new Error('geometry not ready');
    }
    // 'above' sits BEAM_THICKNESS_PX + 2×REST_BEAM_CLEARANCE_PX higher
    // (smaller Y) than 'below', at the same X — a difference real enough to
    // hold regardless of the beam's own (possibly sloped) exact Y there.
    expect(aboveTop).toBeLessThan(belowTop - 10);
  });

  test('an explicit "centered" rest lands at the real inter-staff gap center', async ({
    page,
  }) => {
    await buildTwoRestGroup(page);

    const readBassRestTop = () =>
      page.evaluate(
        () => document.getElementById('bass-rest')?.getBoundingClientRect().top
      );

    // Auto-classification (its neighbors disagree — the treble note it
    // follows vs. the bass note it precedes — so it prefers the following
    // member's side) resolves this rest to 'below', hugging the beam
    // itself, not the real gap center.
    const belowTop = await readBassRestTop();

    await page.evaluate(() => {
      document
        .getElementById('bass-rest')
        ?.setAttribute('rest-staff-side', 'centered');
    });
    await waitForRedrawCycle(page);

    const result = await page.evaluate(() => {
      const treble = document.getElementById('treble');
      const bass = document.getElementById('bass');
      const bassRest = document
        .getElementById('bass-rest')
        ?.getBoundingClientRect();
      if (treble === null || bass === null || bassRest === undefined) {
        throw new Error('geometry not ready');
      }
      // The gap is bounded by each `.staff-container` (its borders are the
      // outer lines), not the padded element box.
      const topGapEdgeY = treble.shadowRoot
        ?.querySelector('.staff-container')
        ?.getBoundingClientRect().bottom;
      const bottomGapEdgeY = bass.shadowRoot
        ?.querySelector('.staff-container')
        ?.getBoundingClientRect().top;
      if (topGapEdgeY === undefined || bottomGapEdgeY === undefined) {
        throw new Error('geometry not ready');
      }
      const realGapCenterY = (topGapEdgeY + bottomGapEdgeY) / 2;
      return { realGapCenterY, bassRestTop: bassRest.top };
    });

    if (belowTop === undefined) {
      throw new Error('geometry not ready');
    }
    // Real, meaningful move away from the auto-classified 'below' position
    // — not an unset/default value coincidentally unchanged.
    expect(Math.abs(result.bassRestTop - belowTop)).toBeGreaterThan(5);
    // The rest's own visible glyph feature (box-top + the duration's own
    // internal offset — see EIGHTH_REST_GLYPH_OFFSET) lands close to the
    // real gap center, not just somewhere within the box's own 60px span
    // (which would also pass for a glyph rendered well off-target).
    const bassRestGlyphY = result.bassRestTop + EIGHTH_REST_GLYPH_OFFSET;
    expect(Math.abs(bassRestGlyphY - result.realGapCenterY)).toBeLessThan(2);
  });

  test('a "centered" rest also stays clear of the real beam at its own X, not just the fixed gap center', async ({
    page,
  }) => {
    await buildTwoRestGroup(page);

    // The treble rest shares the bass note's beat (x = 0.5), where the steep
    // beam has descended well past the gap's centre.
    await page.evaluate(() => {
      document
        .getElementById('treble-rest')
        ?.setAttribute('rest-staff-side', 'centered');
    });
    await waitForRedrawCycle(page);

    const result = await page.evaluate((eighthRestGlyphOffset) => {
      const measure = document.querySelector('music-measure');
      const measureRect = measure?.getBoundingClientRect();
      const beam = measure?.shadowRoot?.querySelector('.double-stemmed-beam');
      const pointsAttr = beam?.getAttribute('points');
      const trebleRest = document
        .getElementById('treble-rest')
        ?.getBoundingClientRect();
      if (
        measureRect === undefined ||
        pointsAttr === null ||
        pointsAttr === undefined ||
        trebleRest === undefined
      ) {
        return null;
      }
      // Parse the polygon's own 4 points (see createDoubleStemmedBeamPolygon:
      // (x1,y1) (x1,y1+thick) (x2,y2+thick) (x2,y2), measure-relative real
      // px) to find the beam's real local Y range at this rest's own real
      // X — its overall bounding box spans the whole sloped run and is not
      // representative of the local band at any one interior X.
      const pts = pointsAttr
        .trim()
        .split(/\s+/)
        .map((p) => p.split(',').map(Number));
      const [x1, y1] = pts[0];
      const [, y1Bottom] = pts[1];
      const [x2, y2Bottom] = pts[2];
      const [, y2] = pts[3];
      const trebleRestX =
        trebleRest.left + trebleRest.width / 2 - measureRect.left;
      const run = x2 - x1;
      const t = run === 0 ? 0 : (trebleRestX - x1) / run;
      const localBeamTop = y1 + (y2 - y1) * t;
      const localBeamBottom = y1Bottom + (y2Bottom - y1Bottom) * t;
      return {
        localBeamTop,
        localBeamBottom,
        trebleRestGlyphYReal:
          trebleRest.top - measureRect.top + eighthRestGlyphOffset,
      };
    }, EIGHTH_REST_GLYPH_OFFSET);

    if (result === null) {
      throw new Error('geometry not ready');
    }

    const clearsAbove =
      result.trebleRestGlyphYReal <=
      result.localBeamTop - REST_BEAM_CLEARANCE_PX + 2;
    const clearsBelow =
      result.trebleRestGlyphYReal >=
      result.localBeamBottom + REST_BEAM_CLEARANCE_PX - 2;
    expect(clearsAbove || clearsBelow).toBe(true);
  });

  test('rest-staff-side on a rest with no active beam-group warns and is ignored', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'warning' || msg.text().includes('rest-staff-side')) {
        warnings.push(msg.text());
      }
    });

    await page.evaluate(
      ({ measureTag, staffTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        const rest = document.createElement(restTag);
        rest.setAttribute('duration', 'eighth');
        rest.setAttribute('rest-staff-side', 'centered');
        treble.appendChild(rest);
        measure.appendChild(treble);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, restTag: MUSIC_REST }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    expect(warnings.some((w) => w.includes('rest-staff-side'))).toBe(true);
  });
});

test.describe(`${MUSIC_MEASURE} shared stem (shared-stem-for)`, () => {
  async function buildSharedStemPair(page: Page) {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'quarter');
        trebleNote.id = 'treble-note';
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'quarter');
        bassNote.id = 'bass-note';
        bassNote.setAttribute('shared-stem-for', 'treble-note');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  test('both ends suppress their own local stem, and one real stem line spans between their real noteheads', async ({
    page,
  }) => {
    await buildSharedStemPair(page);

    const result = await page.evaluate(() => {
      const measure = document.querySelector('music-measure');
      const sharedStem = measure?.shadowRoot
        ?.querySelector('.shared-stem')
        ?.getBoundingClientRect();
      const trebleNote = document.getElementById('treble-note');
      const bassNote = document.getElementById('bass-note');
      const trebleStem = trebleNote?.shadowRoot?.querySelector('.stem');
      const bassStem = bassNote?.shadowRoot?.querySelector('.stem');
      const trebleHead = trebleNote?.shadowRoot
        ?.querySelector('.head')
        ?.getBoundingClientRect();
      const bassHead = bassNote?.shadowRoot
        ?.querySelector('.head')
        ?.getBoundingClientRect();
      return {
        sharedStemTop: sharedStem?.top,
        sharedStemBottom: sharedStem?.bottom,
        trebleStemExists: trebleStem !== null && trebleStem !== undefined,
        bassStemExists: bassStem !== null && bassStem !== undefined,
        trebleHeadBottom: trebleHead?.bottom,
        bassHeadTop: bassHead?.top,
      };
    });

    // Each note's own local stem is suppressed — the measure draws the one
    // real connecting line instead.
    expect(result.trebleStemExists).toBe(false);
    expect(result.bassStemExists).toBe(false);

    if (
      result.sharedStemTop === undefined ||
      result.sharedStemBottom === undefined ||
      result.trebleHeadBottom === undefined ||
      result.bassHeadTop === undefined
    ) {
      throw new Error('geometry not ready');
    }
    // The real drawn line reaches from the treble notehead down to the bass
    // notehead — not just some short stub near one end.
    expect(result.sharedStemTop).toBeLessThanOrEqual(
      result.trebleHeadBottom + 1
    );
    expect(result.sharedStemBottom).toBeGreaterThanOrEqual(
      result.bassHeadTop - 1
    );
  });

  test("removing shared-stem-for restores each note's own local stem", async ({
    page,
  }) => {
    await buildSharedStemPair(page);

    const readState = () =>
      page.evaluate(() => {
        const measure = document.querySelector('music-measure');
        const sharedStem = measure?.shadowRoot?.querySelector('.shared-stem');
        const trebleNote = document.getElementById('treble-note');
        const bassNote = document.getElementById('bass-note');
        return {
          sharedStemExists: sharedStem !== null && sharedStem !== undefined,
          trebleStemExists:
            trebleNote?.shadowRoot?.querySelector('.stem') !== null,
          bassStemExists: bassNote?.shadowRoot?.querySelector('.stem') !== null,
        };
      });

    // Confirm the suppressed, paired state actually happened first — this
    // is what makes the removal below a real restoration, not a no-op.
    const before = await readState();
    expect(before.sharedStemExists).toBe(true);
    expect(before.trebleStemExists).toBe(false);
    expect(before.bassStemExists).toBe(false);

    await page.evaluate(() => {
      document.getElementById('bass-note')?.removeAttribute('shared-stem-for');
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const after = await readState();
    expect(after.sharedStemExists).toBe(false);
    expect(after.trebleStemExists).toBe(true);
    expect(after.bassStemExists).toBe(true);
  });

  test('shared-stem-for matching no element warns and each note keeps its own local stem', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'warning') {
        warnings.push(msg.text());
      }
    });

    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'quarter');
        treble.appendChild(trebleNote);
        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'quarter');
        bassNote.setAttribute('shared-stem-for', 'missing-id');
        bass.appendChild(bassNote);
        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    expect(warnings.some((w) => w.includes('shared-stem-for'))).toBe(true);
  });
});

test.describe(`${MUSIC_MEASURE} staff labels (label)`, () => {
  test('a labeled staff renders margin text vertically centered on its own slot, and the measure reserves left margin', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.setAttribute('label', 'r.h.');
        treble.id = 'treble';
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'whole');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.setAttribute('label', 'l.h.');
        bass.id = 'bass';
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'whole');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(
      ({ measureTag }) => {
        const measure = document.querySelector(
          measureTag
        ) as HTMLElement | null;
        const treble = document.getElementById('treble');
        const bass = document.getElementById('bass');
        if (
          measure === null ||
          measure.shadowRoot === null ||
          treble === null ||
          bass === null
        ) {
          throw new Error('not ready');
        }
        const labels = Array.from(
          measure.shadowRoot.querySelectorAll('.staff-labels > *')
        );
        return {
          hasClass: measure.classList.contains('has-staff-label'),
          marginLeft: parseFloat(getComputedStyle(measure).marginLeft),
          labelCount: labels.length,
          labelTexts: labels.map((el) => el.textContent),
          firstLabelRect: labels[0]?.getBoundingClientRect() ?? null,
          trebleRect: treble.getBoundingClientRect(),
        };
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(result.hasClass).toBe(true);
    expect(result.marginLeft).toBeGreaterThan(0);
    expect(result.labelCount).toBe(2);
    expect(result.labelTexts).toEqual(['r.h.', 'l.h.']);
    expect(result.firstLabelRect).not.toBeNull();
    if (result.firstLabelRect === null) {
      throw new Error('unreachable');
    }
    // "r.h." sits roughly vertically centered on the treble staff's own
    // slot, not off at the top/bottom of the whole measure.
    const trebleMidY = (result.trebleRect.top + result.trebleRect.bottom) / 2;
    const labelMidY =
      (result.firstLabelRect.top + result.firstLabelRect.bottom) / 2;
    expect(Math.abs(labelMidY - trebleMidY)).toBeLessThan(
      result.trebleRect.height
    );
  });

  test('a label is not drawn on a measure that is not first in its row', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '2000px';
        const composition = document.createElement(compositionTag);

        for (let i = 0; i < 2; i++) {
          const measure = document.createElement(measureTag);
          const staff = document.createElement(staffTag);
          staff.setAttribute('clef', 'treble');
          staff.setAttribute('label', 'r.h.');
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'C');
          note.setAttribute('octave', '5');
          note.setAttribute('duration', 'whole');
          staff.appendChild(note);
          measure.appendChild(staff);
          composition.appendChild(measure);
        }
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const counts = await page.evaluate(
      ({ measureTag }) => {
        const measures = Array.from(document.querySelectorAll(measureTag));
        return measures.map(
          (m) => m.shadowRoot?.querySelectorAll('.staff-labels > *').length ?? 0
        );
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(counts[0]).toBe(1);
    expect(counts[1]).toBe(0);
  });

  test('a label on a bracket-grouped staff renders entirely to the left of the bracket glyph, not overlapping it', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.setAttribute('group', 'bracket');
        treble.setAttribute('group-id', 'piano');
        treble.setAttribute('label', 'r.h.');
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'whole');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        bass.setAttribute('group', 'bracket');
        bass.setAttribute('group-id', 'piano');
        bass.setAttribute('label', 'l.h.');
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'whole');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const result = await page.evaluate(
      ({ measureTag }) => {
        const measure = document.querySelector(
          measureTag
        ) as HTMLElement | null;
        if (measure === null || measure.shadowRoot === null) {
          throw new Error('not ready');
        }
        const bracket = measure.shadowRoot.querySelector(
          '.group-connectors svg.bracket'
        );
        const label = measure.shadowRoot.querySelector('.staff-labels > *');
        if (bracket === null || label === null) {
          throw new Error('bracket or label not rendered');
        }
        return {
          bracketLeft: bracket.getBoundingClientRect().left,
          labelRight: label.getBoundingClientRect().right,
        };
      },
      { measureTag: MUSIC_MEASURE }
    );

    // The label's right edge must land at or left of the bracket's own left
    // edge — no horizontal overlap between the two glyphs.
    expect(result.labelRight).toBeLessThanOrEqual(result.bracketLeft);
  });
});

test.describe(`${MUSIC_MEASURE} system decorations follow staff margins`, () => {
  // Brace and barline edges relative to the treble's top line and the
  // bass's bottom line. Calibration constants make these non-zero; what
  // matters is that a staff's headroom margin doesn't change them.
  async function readDecorationOffsets(page: Page, trebleTriplet: boolean) {
    await page.evaluate(
      ({ trebleTriplet, measureTag, staffTag, noteTag, tupletTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = '500px';
        const note = (pitch: string, octave: string, duration: string) =>
          `<${noteTag} note="${pitch}" octave="${octave}" duration="${duration}"></${noteTag}>`;
        const treble = trebleTriplet
          ? `<${tupletTag} ratio="3">${note('E', '4', 'quarter').repeat(
              3
            )}</${tupletTag}>`
          : note('C', '5', 'half');
        host.innerHTML = `<${measureTag}>
          <${staffTag} clef="treble" group="grand" label="r.h.">${treble}</${staffTag}>
          <${staffTag} clef="bass" label="l.h.">${note(
          'C',
          '3',
          'half'
        )}</${staffTag}>
        </${measureTag}>`;
      },
      {
        trebleTriplet,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    return page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      const [treble, bass] = Array.from(measure?.children ?? []);
      const trebleLines = treble?.shadowRoot
        ?.querySelector('.staff-container')
        ?.getBoundingClientRect();
      const bassLines = bass?.shadowRoot
        ?.querySelector('.staff-container')
        ?.getBoundingClientRect();
      const brace = measure?.shadowRoot
        ?.querySelector('.group-connectors svg.brace')
        ?.getBoundingClientRect();
      const barline = measure?.shadowRoot
        ?.querySelector('.staff-connector')
        ?.getBoundingClientRect();
      const labels = Array.from(
        measure?.shadowRoot?.querySelectorAll('.staff-label') ?? []
      ).map((label) => label.getBoundingClientRect());
      if (
        !trebleLines ||
        !bassLines ||
        !brace ||
        !barline ||
        labels.length !== 2
      ) {
        throw new Error('decorations not ready');
      }
      return {
        trebleMarginTop: (treble as HTMLElement).style.marginTop,
        braceTop: brace.top - trebleLines.top,
        braceBottom: brace.bottom - bassLines.bottom,
        barlineTop: barline.top - trebleLines.top,
        barlineBottom: barline.bottom - bassLines.bottom,
        trebleLabel: labels[0].top - trebleLines.top,
        bassLabel: labels[1].top - bassLines.top,
      };
    }, MUSIC_MEASURE);
  }

  test('the brace, barline and staff labels stay on the staff lines when a staff takes headroom margin', async ({
    page,
  }) => {
    const plain = await readDecorationOffsets(page, false);
    const withHeadroom = await readDecorationOffsets(page, true);

    expect(plain.trebleMarginTop).toBe('');
    expect(withHeadroom.trebleMarginTop).not.toBe('');
    for (const key of [
      'braceTop',
      'braceBottom',
      'barlineTop',
      'barlineBottom',
      'trebleLabel',
      'bassLabel',
    ] as const) {
      expect(Math.abs(withHeadroom[key] - plain[key])).toBeLessThan(1);
    }
    // Flush, not merely unchanged: the barline and brace start on the first
    // staff's top line and end on the last staff's bottom line.
    for (const offsets of [plain, withHeadroom]) {
      for (const key of [
        'braceTop',
        'braceBottom',
        'barlineTop',
        'barlineBottom',
      ] as const) {
        expect(Math.abs(offsets[key])).toBeLessThan(0.5);
      }
    }
  });

  test('the system barline is flush with the outer staff lines of a three-staff composition row', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, chordTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = '400px';
        host.innerHTML = `<${compositionTag} key-sig="D" mode="major" time="4/4">
          <${measureTag}>
            <${staffTag} clef="treble">
              <${chordTag} duration="eighth"><${noteTag} note="A" octave="4"></${noteTag}><${noteTag} note="E" octave="4"></${noteTag}></${chordTag}>
              <${chordTag} duration="eighth"><${noteTag} note="A" octave="4"></${noteTag}><${noteTag} note="E" octave="4"></${noteTag}></${chordTag}>
              <${noteTag} note="D" octave="4" duration="quarter"></${noteTag}>
            </${staffTag}>
            <${staffTag} clef="bass">
              <${noteTag} note="A" duration="quarter"></${noteTag}>
            </${staffTag}>
            <${staffTag} clef="treble"></${staffTag}>
          </${measureTag}>
        </${compositionTag}>`;
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        chordTag: MUSIC_CHORD,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const offsets = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      const staves = Array.from(measure?.children ?? []);
      const lines = staves.map((staff) =>
        staff.shadowRoot
          ?.querySelector('.staff-container')
          ?.getBoundingClientRect()
      );
      const barline = measure?.shadowRoot
        ?.querySelector('.staff-connector')
        ?.getBoundingClientRect();
      const first = lines[0];
      const last = lines[lines.length - 1];
      if (!barline || !first || !last || lines.length !== 3) {
        throw new Error('barline not ready');
      }
      return {
        top: barline.top - first.top,
        bottom: barline.bottom - last.bottom,
      };
    }, MUSIC_MEASURE);

    expect(Math.abs(offsets.top)).toBeLessThan(0.5);
    expect(Math.abs(offsets.bottom)).toBeLessThan(0.5);
  });
});

test.describe(`${MUSIC_MEASURE} staff hairpin defaults`, () => {
  test('a staff-drawn dynamic sits at its reported default baseline', async ({
    page,
  }) => {
    await page.evaluate(
      ({ measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const measure = document.createElement(measureTag);
        const pitches = ['C', 'G', 'C'];
        for (const [clef, octave] of [
          ['treble', '5'],
          ['bass', '3'],
        ]) {
          const staff = document.createElement(staffTag);
          staff.setAttribute('clef', clef);
          staff.id = clef;
          pitches.forEach((pitch, index) => {
            const note = document.createElement(noteTag);
            note.setAttribute('note', pitch);
            note.setAttribute('octave', octave);
            note.setAttribute('duration', 'quarter');
            if (index === 0) {
              note.setAttribute('dynamic', 'p');
              note.setAttribute('crescendo', 'start');
            }
            if (index === pitches.length - 1) {
              note.setAttribute('crescendo', 'end');
            }
            staff.appendChild(note);
          });
          measure.appendChild(staff);
        }
        host.appendChild(measure);
      },
      { measureTag: MUSIC_MEASURE, staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const results = await page.evaluate(() =>
      ['treble', 'bass'].map((id) => {
        const staff = document.getElementById(id) as
          | (HTMLElement & {
              hairpinDefaultsForMeasure: () => {
                pairs: { baselineClientY: number }[];
              };
            })
          | null;
        const marking = staff?.shadowRoot?.querySelector<SVGTextElement>(
          '.dynamics-container .dynamic-marking'
        );
        const matrix = marking?.getScreenCTM();
        if (!staff || !marking || !matrix) {
          throw new Error(`${id} not ready`);
        }
        const baselineY = Number(marking.getAttribute('y'));
        const realBaselineY = matrix.d * baselineY + matrix.f;
        const reported =
          staff.hairpinDefaultsForMeasure().pairs[0].baselineClientY;
        return { realBaselineY, reported };
      })
    );

    for (const { realBaselineY, reported } of results) {
      expect(Math.abs(realBaselineY - reported)).toBeLessThanOrEqual(1);
    }
  });
});

type Point = { x: number; y: number };

type MeasureDynamicsSnapshot = {
  overlayHairpins: { angled: boolean; edges: [Point, Point][] }[];
  overlayMarkings: { text: string; x: number; y: number }[];
  staffHairpinCounts: number[];
  staffHairpinLocalYs: number[][];
  staffMarkings: string[][];
  staffContainers: { top: number; bottom: number }[];
  heads: { left: number; right: number; top: number; bottom: number }[];
  gapTop: number;
  gapBottom: number;
  beamPolygons: Point[][];
};

async function buildGrandStaffMeasure(page: Page, markup: string, width = 500) {
  await page.evaluate(
    ({ html, hostWidth }) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = '';
      host.style.width = `${hostWidth}px`;
      // Cloned from a template, the way the stories' lit templates render:
      // assigning the markup through innerHTML builds a grand-staff
      // double-stemmed group whose shared-beam stem extensions don't converge
      // (root cause not diagnosed), which a story never hits.
      const template = document.createElement('template');
      template.innerHTML = html;
      host.appendChild(document.importNode(template.content, true));
    },
    { html: markup, hostWidth: width }
  );
  await waitForRedrawCycle(page);
  await waitForRedrawCycle(page);
}

async function snapshotMeasureDynamics(
  page: Page
): Promise<MeasureDynamicsSnapshot> {
  return page.evaluate((measureTag) => {
    const measure = document.querySelector(measureTag);
    if (measure === null || measure.shadowRoot === null) {
      throw new Error('measure not ready');
    }
    const measureRect = measure.getBoundingClientRect();
    const overlay = measure.shadowRoot.querySelector(
      '.shared-dynamics-overlay'
    );
    if (overlay === null) {
      throw new Error('overlay missing');
    }
    const parsePath = (
      d: string
    ): [{ x: number; y: number }, { x: number; y: number }] => {
      const [, x1, y1, , x2, y2] = d.split(' ');
      return [
        { x: Number(x1), y: Number(y1) },
        { x: Number(x2), y: Number(y2) },
      ];
    };
    const staves = Array.from(measure.children).filter(
      (child) => child.shadowRoot?.querySelector('.staff-container') != null
    );
    const containers = staves.map((staff) =>
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- filtered above
      staff
        .shadowRoot!.querySelector('.staff-container')!
        .getBoundingClientRect()
    );
    return {
      overlayHairpins: Array.from(overlay.querySelectorAll('.hairpin')).map(
        (hairpin) => ({
          angled: hairpin.classList.contains('hairpin-angled'),
          edges: Array.from(
            hairpin.querySelectorAll('path:not(.connector-ink)')
          ).map((path) => parsePath(path.getAttribute('d') ?? '')),
        })
      ),
      staffHairpinLocalYs: staves.map((staff) =>
        Array.from(
          staff.shadowRoot?.querySelectorAll('.hairpin path') ?? []
        ).flatMap((path) =>
          parsePath(path.getAttribute('d') ?? '').map((point) => point.y)
        )
      ),
      staffMarkings: staves.map((staff) =>
        Array.from(
          staff.shadowRoot?.querySelectorAll('.dynamic-marking') ?? []
        ).map((text) => text.textContent ?? '')
      ),
      staffContainers: containers.map((rect) => ({
        top: rect.top - measureRect.top,
        bottom: rect.bottom - measureRect.top,
      })),
      heads: staves.flatMap((staff) =>
        Array.from(
          staff.querySelectorAll(
            'music-note:not(music-chord music-note), music-chord'
          )
        ).flatMap((element) =>
          Array.from(element.shadowRoot?.querySelectorAll('.head') ?? []).map(
            (head) => {
              const rect = head.getBoundingClientRect();
              return {
                left: rect.left - measureRect.left,
                right: rect.right - measureRect.left,
                top: rect.top - measureRect.top,
                bottom: rect.bottom - measureRect.top,
              };
            }
          )
        )
      ),
      overlayMarkings: Array.from(
        overlay.querySelectorAll<SVGTextElement>('.dynamic-marking')
      ).map((text) => ({
        text: text.textContent ?? '',
        x: Number(text.getAttribute('x')),
        y: Number(text.getAttribute('y')),
      })),
      staffHairpinCounts: staves.map(
        (staff) => staff.shadowRoot?.querySelectorAll('.hairpin').length ?? 0
      ),
      gapTop: containers[0].bottom - measureRect.top,
      gapBottom: containers[1].top - measureRect.top,
      beamPolygons: Array.from(
        measure.shadowRoot.querySelectorAll<SVGPolygonElement>(
          '.double-stemmed-beams-overlay .double-stemmed-beam'
        )
      ).map((polygon) =>
        Array.from({ length: polygon.points.numberOfItems }, (_, i) => {
          const point = polygon.points.getItem(i);
          return { x: point.x, y: point.y };
        })
      ),
    };
  }, MUSIC_MEASURE);
}

const note = (
  pitch: `${Note}${Octave}`,
  duration: DurationType,
  attributes = ''
): string => {
  const letter = pitch.slice(0, -1);
  const octave = pitch.slice(-1);
  return `<${MUSIC_NOTE} note="${letter}" octave="${octave}" duration="${duration}" ${attributes}></${MUSIC_NOTE}>`;
};

const grandStaff = (treble: string, bass: string): string =>
  `<${MUSIC_MEASURE}>
    <${MUSIC_STAFF} clef="treble" group="grand" time="4/4">${treble}</${MUSIC_STAFF}>
    <${MUSIC_STAFF} clef="bass" time="4/4">${bass}</${MUSIC_STAFF}>
  </${MUSIC_MEASURE}>`;

test.describe(`${MUSIC_MEASURE} shared hairpins (dynamic-shared)`, () => {
  test('a shared hairpin is drawn once by the measure, centred in the gap with its dynamics', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      grandStaff(
        note('C5', 'quarter', 'dynamic="p" dynamic-shared crescendo="start"') +
          note('D5', 'quarter') +
          note('E5', 'quarter') +
          note('F5', 'quarter', 'dynamic="f" crescendo="end"'),
        note('C3', 'whole')
      )
    );

    const snapshot = await snapshotMeasureDynamics(page);

    expect(snapshot.staffHairpinCounts).toEqual([0, 0]);
    expect(snapshot.overlayHairpins.length).toBe(1);
    const hairpinYs = snapshot.overlayHairpins[0].edges.flatMap(([a, b]) => [
      a.y,
      b.y,
    ]);
    const centreY = (Math.min(...hairpinYs) + Math.max(...hairpinYs)) / 2;
    expect(centreY).toBeGreaterThan(snapshot.gapTop);
    expect(centreY).toBeLessThan(snapshot.gapBottom);
    expect(
      snapshot.overlayMarkings.map((marking) => marking.text).sort()
    ).toEqual(['f', 'p']);
    for (const marking of snapshot.overlayMarkings) {
      expect(marking.y).toBeCloseTo(centreY, 5);
    }
  });

  test('a shared hairpin under a double-stemmed beam never touches the beam', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${grandStaff(
        note(
          'A5',
          'eighth',
          'beam-group="g1" dynamic="p" dynamic-shared crescendo="start"'
        ) +
          note('B5', 'eighth', 'beam-group="g1"') +
          note('C6', 'eighth', 'beam-group="g1"') +
          note('D6', 'eighth', 'beam-group="g1" dynamic="ff" crescendo="end"'),
        note('E2', 'eighth', 'beam-group="g1"') +
          note('F2', 'eighth', 'beam-group="g1"') +
          note('G2', 'eighth', 'beam-group="g1"') +
          note('A2', 'eighth', 'beam-group="g1"')
      )}</${MUSIC_COMPOSITION}>`
    );

    const snapshot = await snapshotMeasureDynamics(page);

    expect(snapshot.beamPolygons.length).toBeGreaterThan(0);
    expect(snapshot.overlayHairpins.length).toBe(1);
    const slices = snapshot.beamPolygons.flatMap((polygon) =>
      sliceConvexPolygon(polygon, SLUR_BEAM_SLICE_WIDTH_PX)
    );
    const padded = slices.map((slice) => ({
      left: slice.left,
      right: slice.right,
      top: slice.top - HAIRPIN_BEAM_CLEARANCE_PX + 1,
      bottom: slice.bottom + HAIRPIN_BEAM_CLEARANCE_PX - 1,
    }));
    for (const [from, to] of snapshot.overlayHairpins[0].edges) {
      expect(padded.some((rect) => segmentIntersectsRect(from, to, rect))).toBe(
        false
      );
    }
  });

  test('a shared hairpin may end on the other staff', async ({ page }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });

    await buildGrandStaffMeasure(
      page,
      grandStaff(
        note('C5', 'half', 'dynamic="p" dynamic-shared crescendo="start"') +
          note('D5', 'half'),
        note('C3', 'half') + note('E3', 'half', 'dynamic="f" crescendo="end"')
      )
    );

    const snapshot = await snapshotMeasureDynamics(page);

    expect(snapshot.staffHairpinCounts).toEqual([0, 0]);
    expect(snapshot.overlayHairpins.length).toBe(1);
    expect(warnings.filter((text) => text.includes('orphan'))).toEqual([]);
  });

  test('removing dynamic-shared hands the hairpin back to its staff', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      grandStaff(
        note(
          'C5',
          'half',
          'id="shared-start" dynamic="p" dynamic-shared crescendo="start"'
        ) + note('D5', 'half', 'crescendo="end"'),
        note('C3', 'whole')
      )
    );
    expect((await snapshotMeasureDynamics(page)).overlayHairpins.length).toBe(
      1
    );

    await page.evaluate(() =>
      document.getElementById('shared-start')?.removeAttribute('dynamic-shared')
    );
    await waitForRedrawCycle(page);

    const snapshot = await snapshotMeasureDynamics(page);
    expect(snapshot.overlayHairpins.length).toBe(0);
    expect(snapshot.staffHairpinCounts).toEqual([1, 0]);
  });

  test('a grand staff inside a composition draws its shared hairpin exactly once', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${grandStaff(
        note('C5', 'half', 'dynamic="p" dynamic-shared crescendo="start"') +
          note('D5', 'half'),
        note('C3', 'half') + note('E3', 'half', 'crescendo="end"')
      )}</${MUSIC_COMPOSITION}>`
    );

    const counts = await page.evaluate((compositionTag) => {
      const composition = document.querySelector(compositionTag);
      const measure = composition?.querySelector('music-measure');
      const staves = Array.from(measure?.children ?? []);
      return {
        composition:
          composition?.shadowRoot?.querySelectorAll('.hairpin').length ?? -1,
        measure: measure?.shadowRoot?.querySelectorAll('.hairpin').length ?? -1,
        staves: staves.map(
          (staff) => staff.shadowRoot?.querySelectorAll('.hairpin').length ?? 0
        ),
      };
    }, MUSIC_COMPOSITION);

    expect(counts).toEqual({ composition: 0, measure: 1, staves: [0, 0] });
  });
});

const hiddenSixteenth = `<${MUSIC_REST} duration="sixteenth" hidden></${MUSIC_REST}>`;

// A group rising from the bass into the treble, its beam climbing across the
// gap. The crescendo runs from the low D2 to a separate bass chord under the
// group's last member (ff), then a short diminuendo continues from it.
// `fallingTail` adds two more group members back on the bass stave, so the
// group's beam flattens across the gap, and starts the crescendo on A2, so
// the whole hairpin sits under that beam with no room for an angled route.
const angledHairpinMarkup = (fallingTail: boolean): string => {
  const treble = [
    hiddenSixteenth.repeat(3),
    note('G4', 'sixteenth', 'beam-group="g1"'),
    note('B4', 'sixteenth', 'beam-group="g1"'),
    note('D5', 'sixteenth', 'beam-group="g1"'),
    `<${MUSIC_CHORD} duration="sixteenth" beam-group="g1">${note(
      'E5',
      'sixteenth'
    )}${note('B5', 'sixteenth')}</${MUSIC_CHORD}>`,
    hiddenSixteenth,
    `<${MUSIC_REST} duration="eighth" hidden></${MUSIC_REST}>`,
    `<${MUSIC_REST} duration="quarter"></${MUSIC_REST}>`,
  ].join('');
  const bass = [
    note(
      'D2',
      'sixteenth',
      `beam-group="g1"${fallingTail ? '' : ' crescendo="start"'}`
    ),
    note(
      'A2',
      'sixteenth',
      `beam-group="g1"${fallingTail ? ' crescendo="start"' : ''}`
    ),
    note('E3', 'sixteenth', 'beam-group="g1"'),
    hiddenSixteenth.repeat(3),
    `<${MUSIC_CHORD} duration="sixteenth" stem-direction="down" dynamic="ff" crescendo="end" decrescendo="start">${note(
      'C3',
      'sixteenth'
    )}${note('Eb3', 'sixteenth')}</${MUSIC_CHORD}>`,
    fallingTail
      ? note('B3', 'sixteenth', 'beam-group="g1" decrescendo="end"') +
        note('G3', 'sixteenth', 'beam-group="g1"')
      : note('G2', 'sixteenth', 'decrescendo="end"'),
    fallingTail ? '' : `<${MUSIC_REST} duration="eighth"></${MUSIC_REST}>`,
    `<${MUSIC_REST} duration="quarter"></${MUSIC_REST}>`,
  ].join('');
  return `<${MUSIC_COMPOSITION} key-sig="C" mode="major" time="3/4">
    <${MUSIC_MEASURE}>
      <${MUSIC_STAFF} clef="treble" group="grand" key-sig="C" mode="major" time="3/4">${treble}</${MUSIC_STAFF}>
      <${MUSIC_STAFF} clef="bass" key-sig="C" mode="major" time="3/4">${bass}</${MUSIC_STAFF}>
    </${MUSIC_MEASURE}>
  </${MUSIC_COMPOSITION}>`;
};

const hairpinCentre = (edges: [Point, Point][]): number => {
  const ys = edges.flatMap(([a, b]) => [a.y, b.y]);
  return (Math.min(...ys) + Math.max(...ys)) / 2;
};

const paddedBeamSlices = (snapshot: MeasureDynamicsSnapshot) =>
  snapshot.beamPolygons
    .flatMap((polygon) => sliceConvexPolygon(polygon, SLUR_BEAM_SLICE_WIDTH_PX))
    .map((slice) => ({
      left: slice.left,
      right: slice.right,
      top: slice.top - HAIRPIN_BEAM_CLEARANCE_PX + 1,
      bottom: slice.bottom + HAIRPIN_BEAM_CLEARANCE_PX - 1,
    }));

function expectValidAngledRoute(snapshot: MeasureDynamicsSnapshot) {
  const angled = snapshot.overlayHairpins.filter((hairpin) => hairpin.angled);
  expect(angled.length).toBe(1);
  const [[closedPoint, upperOpen], [, lowerOpen]] = angled[0].edges;
  const openEnd = {
    x: (upperOpen.x + lowerOpen.x) / 2,
    y: (upperOpen.y + lowerOpen.y) / 2,
  };
  const [treble, bass] = snapshot.staffContainers;

  expect(
    Math.abs(openEnd.y - closedPoint.y) / (openEnd.x - closedPoint.x)
  ).toBeGreaterThanOrEqual(Math.tan(HAIRPIN_MIN_ROUTE_SLANT_RADIANS) - 0.001);
  const outsideStave = (point: Point) =>
    point.y >= bass.bottom + HAIRPIN_ROUTE_OUTSIDE_CLEARANCE_PX - 1;
  const inGap = (point: Point) => point.y > treble.bottom && point.y < bass.top;
  expect(
    (outsideStave(closedPoint) && inGap(openEnd)) ||
      (inGap(closedPoint) && outsideStave(openEnd))
  ).toBe(true);

  const beams = paddedBeamSlices(snapshot);
  for (const [from, to] of angled[0].edges) {
    expect(beams.some((rect) => segmentIntersectsRect(from, to, rect))).toBe(
      false
    );
    expect(
      snapshot.heads.some((rect) => segmentIntersectsRect(from, to, rect))
    ).toBe(false);
  }
  return openEnd;
}

test.describe(`${MUSIC_MEASURE} hairpins angled around a double-stemmed beam`, () => {
  test('an obstructed one-hand hairpin angles through its stave from outside it into the gap, its dynamic and continuation following', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });
    await buildGrandStaffMeasure(page, angledHairpinMarkup(false), 900);

    const snapshot = await snapshotMeasureDynamics(page);
    const openEnd = expectValidAngledRoute(snapshot);

    const fortissimo = snapshot.overlayMarkings.find(
      (marking) => marking.text === 'ff'
    );
    expect(fortissimo?.y).toBeCloseTo(openEnd.y, 5);
    expect(snapshot.staffHairpinCounts).toEqual([0, 0]);
    expect(snapshot.staffMarkings[1]).not.toContain('ff');

    const level = snapshot.overlayHairpins.filter((hairpin) => !hairpin.angled);
    expect(level.length).toBe(1);
    expect(hairpinCentre(level[0].edges)).toBeCloseTo(openEnd.y, 5);
    expect(
      warnings.filter((text) => text.includes('did not converge'))
    ).toEqual([]);
  });

  test('at the story width, the wedge rises from below the stave to its dynamic in the gap, past the stem above it, and the diminuendo continues level', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(page, angledHairpinMarkup(false), 868);

    const snapshot = await snapshotMeasureDynamics(page);
    const openEnd = expectValidAngledRoute(snapshot);
    const angled = snapshot.overlayHairpins.find((hairpin) => hairpin.angled);
    if (angled === undefined) {
      throw new Error('angled hairpin missing');
    }
    const [[closedPoint]] = angled.edges;
    const [treble, bass] = snapshot.staffContainers;
    expect(closedPoint.y).toBeGreaterThan(bass.bottom);
    expect(openEnd.y).toBeGreaterThan(treble.bottom);
    expect(openEnd.y).toBeLessThan(bass.top);

    const fortissimos = snapshot.overlayMarkings.filter(
      (marking) => marking.text === 'ff'
    );
    expect(fortissimos.length).toBe(1);
    expect(fortissimos[0].y).toBeCloseTo(openEnd.y, 5);
    const trebleChordStemRight = await page.evaluate(
      ({ measureTag, chordTag }) => {
        const measure = document.querySelector(measureTag);
        const stem = measure
          ?.querySelector(`[clef="treble"] ${chordTag}`)
          ?.shadowRoot?.querySelector('.stem');
        if (!measure || !stem) {
          throw new Error('treble chord stem missing');
        }
        return (
          stem.getBoundingClientRect().right -
          measure.getBoundingClientRect().left
        );
      },
      { measureTag: MUSIC_MEASURE, chordTag: MUSIC_CHORD }
    );
    expect(fortissimos[0].x).toBeGreaterThan(trebleChordStemRight);

    const level = snapshot.overlayHairpins.filter((hairpin) => !hairpin.angled);
    expect(level.length).toBe(1);
    expect(hairpinCentre(level[0].edges)).toBeCloseTo(openEnd.y, 5);
    const levelStartX = Math.min(...level[0].edges.map(([from]) => from.x));
    expect(levelStartX).toBeGreaterThan(
      fortissimos[0].x + DYNAMICS_CHAR_WIDTH_PX
    );
  });

  test('a stem direction forced on the bass chord carries the whole same-staff beam, so every stem reaches it', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(page, angledHairpinMarkup(false), 868);

    const stems = await page.evaluate(() => {
      const bass = document.querySelector('music-staff[clef="bass"]');
      const polygons = Array.from(
        bass?.shadowRoot?.querySelectorAll<SVGPolygonElement>('.beam') ?? []
      ).map((polygon) => {
        const matrix = polygon.getScreenCTM();
        return Array.from({ length: polygon.points.numberOfItems }, (_, i) => {
          const point = polygon.points.getItem(i);
          return matrix
            ? new DOMPoint(point.x, point.y).matrixTransform(matrix)
            : new DOMPoint(point.x, point.y);
        }).map(({ x, y }) => ({ x, y }));
      });
      const beamed = Array.from(
        bass?.querySelectorAll(
          'music-chord, music-note:not(music-chord music-note):not([beam-group])'
        ) ?? []
      ).filter((element) => element.getAttribute('decrescendo') !== null);
      return {
        polygons,
        tips: beamed.map((element) => {
          const rect = element.shadowRoot
            ?.querySelector('.stem')
            ?.getBoundingClientRect();
          if (!rect) {
            throw new Error('stem missing');
          }
          return {
            x: rect.left + rect.width / 2,
            top: rect.top,
            bottom: rect.bottom,
          };
        }),
      };
    });

    expect(stems.tips.length).toBe(2);
    expect(stems.polygons.length).toBeGreaterThan(0);
    const slices = stems.polygons.flatMap((polygon) =>
      sliceConvexPolygon(polygon, SLUR_BEAM_SLICE_WIDTH_PX)
    );
    for (const tip of stems.tips) {
      const slice = slices.find(
        (candidate) =>
          candidate.left - 2 <= tip.x && tip.x <= candidate.right + 2
      );
      if (slice === undefined) {
        throw new Error(`no beam under the stem at x=${tip.x}`);
      }
      // Both stems point down, so each one's lower end is its tip.
      expect(tip.bottom).toBeGreaterThanOrEqual(slice.top - 1);
      expect(tip.bottom).toBeLessThanOrEqual(slice.bottom + 1);
    }
  });

  test('an angled route stays valid after a resize', async ({ page }) => {
    await buildGrandStaffMeasure(page, angledHairpinMarkup(false), 868);
    await resizeHost(page, 900);
    await waitForRedrawCycle(page);

    expectValidAngledRoute(await snapshotMeasureDynamics(page));
  });

  test('a chain with no clear route keeps its staff row outside the system', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(page, angledHairpinMarkup(true), 900);

    const snapshot = await snapshotMeasureDynamics(page);

    expect(snapshot.overlayHairpins).toEqual([]);
    expect(snapshot.staffHairpinCounts).toEqual([0, 2]);
    expect(snapshot.staffMarkings[1]).toContain('ff');
  });

  test('a top-staff hairpin blocked in the gap with no route moves above the system', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${grandStaff(
        note(
          'A5',
          'thirtysecond',
          'beam-group="g1" dynamic="p" crescendo="start"'
        ) +
          note(
            'B5',
            'thirtysecond',
            'beam-group="g1" dynamic="f" crescendo="end"'
          ) +
          note('C6', 'thirtysecond', 'beam-group="g1"') +
          note('D6', 'thirtysecond', 'beam-group="g1"'),
        note('E2', 'thirtysecond', 'beam-group="g1"') +
          note('F2', 'thirtysecond', 'beam-group="g1"') +
          note('G2', 'thirtysecond', 'beam-group="g1"') +
          note('A2', 'thirtysecond', 'beam-group="g1"')
      )}</${MUSIC_COMPOSITION}>`
    );

    const snapshot = await snapshotMeasureDynamics(page);

    expect(snapshot.overlayHairpins).toEqual([]);
    expect(snapshot.staffHairpinCounts[0]).toBe(1);
    expect(
      snapshot.staffHairpinLocalYs[0].every((y) => y < STAFF_TOP_LINE_Y)
    ).toBe(true);
  });
});

test.describe(`${MUSIC_MEASURE} double-stemmed beam notehead clearance`, () => {
  // Each beam-group member's notehead gap to the beam level nearest it:
  // below the beam for the top staff's stem-down members, above it for the
  // bottom staff's stem-up ones.
  async function memberHeadGaps(page: Page): Promise<number[]> {
    const snapshot = await page.evaluate((measureTag) => {
      const measure = document.querySelector(measureTag);
      if (measure === null || measure.shadowRoot === null) {
        throw new Error('measure not ready');
      }
      const measureRect = measure.getBoundingClientRect();
      const staves = Array.from(measure.children).filter(
        (child) => child.shadowRoot?.querySelector('.staff-container') != null
      );
      return {
        heads: staves.flatMap((staff, staffIndex) =>
          Array.from(staff.querySelectorAll('[beam-group]')).flatMap((member) =>
            Array.from(member.shadowRoot?.querySelectorAll('.head') ?? []).map(
              (head) => {
                const rect = head.getBoundingClientRect();
                return {
                  left: rect.left - measureRect.left,
                  right: rect.right - measureRect.left,
                  top: rect.top - measureRect.top,
                  bottom: rect.bottom - measureRect.top,
                  stemUp: staffIndex === 1,
                };
              }
            )
          )
        ),
        beamPolygons: Array.from(
          measure.shadowRoot.querySelectorAll<SVGPolygonElement>(
            '.double-stemmed-beams-overlay .double-stemmed-beam'
          )
        ).map((polygon) =>
          Array.from({ length: polygon.points.numberOfItems }, (_, i) => {
            const point = polygon.points.getItem(i);
            return { x: point.x, y: point.y };
          })
        ),
      };
    }, MUSIC_MEASURE);

    const slices = snapshot.beamPolygons.flatMap((polygon) =>
      sliceConvexPolygon(polygon, 1)
    );
    return snapshot.heads.flatMap((head) => {
      const over = slices.filter(
        (slice) => slice.right >= head.left && slice.left <= head.right
      );
      if (over.length === 0) {
        return [];
      }
      return [
        head.stemUp
          ? head.top - Math.max(...over.map((slice) => slice.bottom))
          : Math.min(...over.map((slice) => slice.top)) - head.bottom,
      ];
    });
  }

  for (const width of [700, 900]) {
    test(`a rising sloped beam keeps clear of every notehead at ${width}px`, async ({
      page,
    }) => {
      await buildGrandStaffMeasure(page, angledHairpinMarkup(false), width);

      const gaps = await memberHeadGaps(page);
      expect(gaps.length).toBeGreaterThan(0);
      for (const gap of gaps) {
        expect(gap).toBeGreaterThanOrEqual(DOUBLE_STEMMED_BEAM_MIN_STEM_PX - 1);
      }
    });

    test(`a flat beam keeps its secondary clear of a stem-up notehead at ${width}px`, async ({
      page,
    }) => {
      await buildGrandStaffMeasure(page, angledHairpinMarkup(true), width);

      const gaps = await memberHeadGaps(page);
      expect(gaps.length).toBeGreaterThan(0);
      for (const gap of gaps) {
        expect(gap).toBeGreaterThanOrEqual(DOUBLE_STEMMED_BEAM_MIN_STEM_PX - 1);
      }
    });
  }
});

type OctaveBeamRect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

type OctaveBeamSnapshot = {
  staves: {
    container: { top: number; bottom: number };
    marginTop: string;
    octave: { kind: string; rect: OctaveBeamRect }[];
    heads: OctaveBeamRect[];
  }[];
  beamPolygons: Point[][];
  tupletRects: OctaveBeamRect[];
  hairpinEdges: [Point, Point][];
};

// Measure-relative geometry of a two-staff measure's octave signs, beams,
// noteheads and gap decorations.
async function snapshotOctaveBeam(page: Page): Promise<OctaveBeamSnapshot> {
  return page.evaluate((measureTag) => {
    const measure = document.querySelector(measureTag);
    if (measure === null || measure.shadowRoot === null) {
      throw new Error('measure not ready');
    }
    const measureRect = measure.getBoundingClientRect();
    const relative = (rect: DOMRect) => ({
      left: rect.left - measureRect.left,
      right: rect.right - measureRect.left,
      top: rect.top - measureRect.top,
      bottom: rect.bottom - measureRect.top,
    });
    const staves = Array.from(measure.children).filter(
      (child) => child.shadowRoot?.querySelector('.staff-container') != null
    ) as HTMLElement[];
    return {
      staves: staves.map((staff) => ({
        container: relative(
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- filtered above
          staff
            .shadowRoot!.querySelector('.staff-container')!
            .getBoundingClientRect()
        ),
        marginTop: staff.style.marginTop,
        octave: Array.from(
          staff.shadowRoot?.querySelectorAll('.octave-signs-container > *') ??
            []
        ).map((shape) => ({
          kind: shape.getAttribute('class') ?? '',
          rect: relative(shape.getBoundingClientRect()),
        })),
        heads: Array.from(
          staff.querySelectorAll('music-note:not(music-chord music-note)')
        ).flatMap((note) =>
          Array.from(note.shadowRoot?.querySelectorAll('.head') ?? []).map(
            (head) => relative(head.getBoundingClientRect())
          )
        ),
      })),
      beamPolygons: Array.from(
        measure.shadowRoot.querySelectorAll<SVGPolygonElement>(
          '.double-stemmed-beams-overlay .double-stemmed-beam'
        )
      ).map((polygon) =>
        Array.from({ length: polygon.points.numberOfItems }, (_, i) => {
          const point = polygon.points.getItem(i);
          return { x: point.x, y: point.y };
        })
      ),
      tupletRects: Array.from(
        measure.shadowRoot.querySelectorAll(
          '.cross-staff-tuplets-overlay line, .cross-staff-tuplets-overlay text'
        )
      ).map((shape) => relative(shape.getBoundingClientRect())),
      hairpinEdges: Array.from(
        measure.shadowRoot.querySelectorAll(
          '.shared-dynamics-overlay .hairpin path'
        )
      ).map((path) => {
        const [, x1, y1, , x2, y2] = (path.getAttribute('d') ?? '').split(' ');
        return [
          { x: Number(x1), y: Number(y1) },
          { x: Number(x2), y: Number(y2) },
        ] as [Point, Point];
      }),
    };
  }, MUSIC_MEASURE);
}

// The octave-sign shapes on the side of a staff that faces the gap.
const gapSideSigns = (
  snapshot: OctaveBeamSnapshot,
  staffIndex: number,
  side: 'above' | 'below'
) => {
  const { container, octave } = snapshot.staves[staffIndex];
  return octave
    .map((shape) => shape.rect)
    .filter((rect) => {
      const centerY = (rect.top + rect.bottom) / 2;
      return side === 'above'
        ? centerY < container.top
        : centerY > container.bottom;
    });
};

const overlapsX = (a: OctaveBeamRect, b: OctaveBeamRect) =>
  a.left < b.right && b.left < a.right;

// Smallest vertical gap between any beam slice and any sign it overlaps
// horizontally — signs below the beam when `signsBelow`, above otherwise.
const beamToSignGap = (
  snapshot: OctaveBeamSnapshot,
  signs: OctaveBeamRect[],
  signsBelow: boolean
): number => {
  let gap = Infinity;
  for (const slice of snapshot.beamPolygons.flatMap((polygon) =>
    sliceConvexPolygon(polygon, 2)
  )) {
    for (const sign of signs) {
      if (overlapsX(slice, sign)) {
        gap = Math.min(
          gap,
          signsBelow ? sign.top - slice.bottom : slice.top - sign.bottom
        );
      }
    }
  }
  return gap;
};

const hidden = (duration: DurationType, count = 1) =>
  `<${MUSIC_REST} duration="${duration}" hidden></${MUSIC_REST}>`.repeat(count);

const beamed = (
  pitches: `${Note}${Octave}`[],
  duration: DurationType,
  group: string,
  first = '',
  last = ''
) =>
  pitches
    .map((pitch, i) =>
      note(
        pitch,
        duration,
        [
          `beam-group="${group}"`,
          i === 0 ? first : '',
          i === pitches.length - 1 ? last : '',
        ].join(' ')
      )
    )
    .join('');

const keyboardMeasure = (
  top: string,
  bottom: string,
  { time = '6/8', bottomClef = 'treble' } = {}
) =>
  `<${MUSIC_MEASURE}>
    <${MUSIC_STAFF} clef="treble" group="grand" time="${time}">${top}</${MUSIC_STAFF}>
    <${MUSIC_STAFF} clef="${bottomClef}" time="${time}">${bottom}</${MUSIC_STAFF}>
  </${MUSIC_MEASURE}>`;

// Both hands transposed under common beams, the left hand's line in the gap.
const bothHandsOctave = keyboardMeasure(
  hidden('sixteenth', 3) +
    beamed(['G5', 'B5', 'D6'], 'sixteenth', 'g1', 'octave-shift="8va"') +
    hidden('sixteenth', 3) +
    beamed(['G5', 'B5', 'D6'], 'sixteenth', 'g2', '', 'octave-stop'),
  beamed(['F4', 'A4', 'C5'], 'sixteenth', 'g1', 'octave-shift="8va"') +
    hidden('sixteenth', 3) +
    beamed(['F4', 'A4', 'C5'], 'sixteenth', 'g2', '', 'octave-stop') +
    hidden('sixteenth', 3)
);

test.describe(`${MUSIC_MEASURE} octave signs with double-stemmed beams`, () => {
  test("keeps the lower staff's octave line next to its staff and lifts the beam clear of it", async ({
    page,
  }) => {
    await buildGrandStaffMeasure(page, bothHandsOctave, 700);
    const snapshot = await snapshotOctaveBeam(page);

    const signs = gapSideSigns(snapshot, 1, 'above');
    expect(signs.length).toBeGreaterThan(0);
    expect(beamToSignGap(snapshot, signs, true)).toBeGreaterThanOrEqual(
      OCTAVE_SIGN_BEAM_CLEARANCE_PX - 0.5
    );
    expect(snapshot.staves[1].marginTop).toBe('');

    // The line keeps the row it has with no shared beam at all, rather than
    // moving toward the other hand.
    const lineOffset = (shot: OctaveBeamSnapshot) =>
      shot.staves[1].container.top -
      (shot.staves[1].octave.find(
        (shape) => shape.kind === 'octave-extension-line'
      )?.rect.top ?? NaN);
    await buildGrandStaffMeasure(
      page,
      bothHandsOctave.replace(/beam-group="g\d"/g, ''),
      700
    );
    expect(
      Math.abs(
        lineOffset(snapshot) - lineOffset(await snapshotOctaveBeam(page))
      )
    ).toBeLessThan(0.5);
  });

  test("a tuplet numeral hanging off the shared beam doesn't push the octave line toward the other hand", async ({
    page,
  }) => {
    const triplet = (wrapped: boolean) => {
      const notes = beamed(
        ['F4', 'A4', 'C5'],
        'eighth',
        'g1',
        'octave-shift="8va"',
        'octave-stop'
      );
      return wrapped
        ? `<${MUSIC_TUPLET} ratio="3">${notes}</${MUSIC_TUPLET}>`
        : notes;
    };
    const lineOffset = async (wrapped: boolean) => {
      await buildGrandStaffMeasure(
        page,
        keyboardMeasure(
          hidden('quarter') + beamed(['G5', 'B5'], 'eighth', 'g1'),
          triplet(wrapped) + hidden('quarter'),
          { time: '2/4' }
        ),
        600
      );
      const snapshot = await snapshotOctaveBeam(page);
      const line = snapshot.staves[1].octave.find(
        (shape) => shape.kind === 'octave-extension-line'
      );
      return snapshot.staves[1].container.top - (line?.rect.top ?? NaN);
    };

    const plain = await lineOffset(false);
    expect(Math.abs((await lineOffset(true)) - plain)).toBeLessThan(0.5);
  });

  test("drops the beam below the upper staff's bassa line", async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      keyboardMeasure(
        beamed(
          ['G4', 'G4', 'G4'],
          'eighth',
          'g1',
          'octave-shift="8vb"',
          'octave-stop'
        ) + hidden('eighth', 3),
        hidden('eighth', 3) + beamed(['E4', 'E4', 'E4'], 'eighth', 'g1'),
        { bottomClef: 'bass' }
      ),
      700
    );
    const snapshot = await snapshotOctaveBeam(page);

    const signs = gapSideSigns(snapshot, 0, 'below');
    expect(signs.length).toBeGreaterThan(0);
    expect(beamToSignGap(snapshot, signs, false)).toBeGreaterThanOrEqual(
      OCTAVE_SIGN_BEAM_CLEARANCE_PX - 0.5
    );
  });

  test("widens the gap when the other hand's stems can't give up enough length, and releases it", async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      keyboardMeasure(
        hidden('sixteenth', 3) +
          beamed(['C4', 'C4', 'C4'], 'sixteenth', 'g1') +
          hidden('sixteenth', 3) +
          beamed(['C4', 'C4', 'C4'], 'sixteenth', 'g2'),
        beamed(['F4', 'A4', 'C5'], 'sixteenth', 'g1', 'octave-shift="8va"') +
          hidden('sixteenth', 3) +
          beamed(['F4', 'A4', 'C5'], 'sixteenth', 'g2', '', 'octave-stop') +
          hidden('sixteenth', 3)
      ),
      700
    );
    const snapshot = await snapshotOctaveBeam(page);

    expect(parseFloat(snapshot.staves[1].marginTop)).toBeGreaterThan(0);
    expect(
      beamToSignGap(snapshot, gapSideSigns(snapshot, 1, 'above'), true)
    ).toBeGreaterThanOrEqual(OCTAVE_SIGN_BEAM_CLEARANCE_PX - 0.5);
    const slices = snapshot.beamPolygons.flatMap((polygon) =>
      sliceConvexPolygon(polygon, 2)
    );
    for (const head of snapshot.staves[0].heads) {
      const centerX = (head.left + head.right) / 2;
      const nearestLevelTop = Math.min(
        ...slices
          .filter((slice) => slice.left <= centerX && centerX <= slice.right)
          .map((slice) => slice.top)
      );
      expect(nearestLevelTop - head.bottom).toBeGreaterThanOrEqual(
        DOUBLE_STEMMED_BEAM_MIN_STEM_PX - 1
      );
    }

    await page.evaluate(
      ({ measureTag }) => {
        document
          .querySelector(`${measureTag} music-staff:nth-of-type(2) music-note`)
          ?.removeAttribute('octave-shift');
      },
      { measureTag: MUSIC_MEASURE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expect((await snapshotOctaveBeam(page)).staves[1].marginTop).toBe('');
  });

  test("breaks a one-hand line around the other hand's notes of the shared beam", async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      keyboardMeasure(
        hidden('sixteenth') +
          beamed(['E5', 'A5', 'C6'], 'sixteenth', 'g1', 'octave-shift="8va"') +
          hidden('sixteenth', 2) +
          beamed(['A5', 'C6'], 'sixteenth', 'g2', '', 'octave-stop'),
        beamed(['A4'], 'sixteenth', 'g1') +
          hidden('sixteenth', 3) +
          beamed(['G4', 'C5'], 'sixteenth', 'g2') +
          hidden('sixteenth', 2),
        { time: '2/4' }
      ),
      700
    );
    const snapshot = await snapshotOctaveBeam(page);

    const signs = snapshot.staves[0].octave.filter(
      (shape) => shape.kind === 'octave-sign'
    );
    expect(signs.length).toBe(2);
    const leftHandHeads = snapshot.staves[1].heads.slice(1);
    for (const line of snapshot.staves[0].octave.filter(
      (shape) => shape.kind === 'octave-extension-line'
    )) {
      for (const head of leftHandHeads) {
        expect(overlapsX(line.rect, head)).toBe(false);
      }
    }
  });

  test('keeps one line when both hands are transposed', async ({ page }) => {
    await buildGrandStaffMeasure(page, bothHandsOctave, 700);
    const snapshot = await snapshotOctaveBeam(page);

    expect(
      snapshot.staves[0].octave.filter((shape) => shape.kind === 'octave-sign')
        .length
    ).toBe(1);
  });

  test('warns when the other hand shares every beat, unless that staff is marked loco', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });
    const sharedBeats = (loco: boolean) =>
      keyboardMeasure(
        beamed(
          ['E6', 'E6', 'E6'],
          'eighth',
          'g1',
          'octave-shift="8va"',
          'octave-stop'
        ),
        beamed(['F5', 'F5', 'F5'], 'eighth', 'g1', loco ? 'loco' : ''),
        { time: '3/8' }
      );

    await buildGrandStaffMeasure(page, sharedBeats(false), 500);
    expect(warnings.some((text) => text.includes('loco'))).toBe(true);

    warnings.length = 0;
    await buildGrandStaffMeasure(page, sharedBeats(true), 500);
    expect(warnings.some((text) => text.includes('loco'))).toBe(false);
    const snapshot = await snapshotOctaveBeam(page);
    expect(
      snapshot.staves[0].octave.filter((shape) => shape.kind === 'octave-sign')
        .length
    ).toBe(1);
    const locoLabel = snapshot.staves[1].octave.find(
      (shape) => shape.kind === 'octave-loco-label'
    );
    expect(locoLabel?.rect.right ?? Infinity).toBeLessThan(
      snapshot.staves[1].heads[0].left
    );
  });

  test('a cross-staff tuplet bracket in the gap stays clear of a gap-side octave line', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      keyboardMeasure(
        `<${MUSIC_TUPLET} ratio="3" tuplet-group="t1">${
          note('A4', 'quarter') + note('G5', 'quarter') + hidden('quarter')
        }</${MUSIC_TUPLET}>${hidden('half')}`,
        `<${MUSIC_TUPLET} ratio="3" tuplet-group="t1">${
          hidden('half') +
          note('F3', 'quarter', 'octave-shift="8va" octave-stop')
        }</${MUSIC_TUPLET}>${hidden('half')}`,
        { time: '4/4', bottomClef: 'bass' }
      ),
      500
    );
    const snapshot = await snapshotOctaveBeam(page);

    const signs = gapSideSigns(snapshot, 1, 'above');
    expect(signs.length).toBeGreaterThan(0);
    expect(snapshot.tupletRects.length).toBeGreaterThan(0);
    for (const bracket of snapshot.tupletRects) {
      for (const sign of signs) {
        const overlaps =
          overlapsX(bracket, sign) &&
          bracket.top < sign.bottom &&
          sign.top < bracket.bottom;
        expect(overlaps).toBe(false);
      }
    }
  });

  test('a shared hairpin steps around a gap-side octave line', async ({
    page,
  }) => {
    await buildGrandStaffMeasure(
      page,
      grandStaff(
        note('C5', 'quarter', 'dynamic="p" dynamic-shared crescendo="start"') +
          note('D5', 'quarter') +
          note('E5', 'quarter') +
          note('F5', 'quarter', 'dynamic="f" crescendo="end"'),
        note('E4', 'half', 'octave-shift="8va"') +
          note('F4', 'half', 'octave-stop')
      )
    );
    const snapshot = await snapshotOctaveBeam(page);

    const signs = gapSideSigns(snapshot, 1, 'above');
    expect(signs.length).toBeGreaterThan(0);
    expect(snapshot.hairpinEdges.length).toBeGreaterThan(0);
    // The same clearance a shared hairpin keeps from noteheads.
    for (const [start, end] of snapshot.hairpinEdges) {
      for (const sign of signs) {
        const padded = {
          left: sign.left - HAIRPIN_NOTE_CLEARANCE_PX + 1,
          right: sign.right + HAIRPIN_NOTE_CLEARANCE_PX - 1,
          top: sign.top - HAIRPIN_NOTE_CLEARANCE_PX + 1,
          bottom: sign.bottom + HAIRPIN_NOTE_CLEARANCE_PX - 1,
        };
        expect(segmentIntersectsRect(start, end, padded)).toBe(false);
      }
    }
  });
});

test.describe(`${MUSIC_MEASURE} mid-bar clef changes across staves`, () => {
  const quarters = (pitches: string[]) =>
    pitches
      .map((pitch) =>
        pitch === '|bass' || pitch === '|treble'
          ? `<music-clef clef="${pitch.slice(1)}"></music-clef>`
          : `<music-note note="${pitch[0]}" octave="${pitch.slice(
              1
            )}" duration="quarter"></music-note>`
      )
      .join('');

  async function buildMeasure(page: Page, staves: string) {
    await page.goto('./');
    await page.evaluate((html) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = '';
      host.style.width = '900px';
      const template = document.createElement('template');
      template.innerHTML = `<music-measure time="4/4">${html}</music-measure>`;
      host.appendChild(document.importNode(template.content, true));
    }, staves);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  const noteLeftsByStaff = (page: Page, noteTag = 'music-note') =>
    page.evaluate(
      (tag) =>
        Array.from(document.querySelectorAll('music-measure > *')).map(
          (staff) =>
            Array.from(staff.querySelectorAll(tag)).map(
              (note) => note.getBoundingClientRect().left
            )
        ),
      noteTag
    );

  // Compares spacing, not absolute x: a fret number's box and a notehead's
  // box are anchored differently, which shifts a whole staff, not a column.
  const columnSpread = (top: number[], bottom: number[]) => {
    expect(top.length).toBe(bottom.length);
    const offsets = top.map((left, i) => left - bottom[i]);
    return Math.max(...offsets) - Math.min(...offsets);
  };
  const expectColumnsAligned = (top: number[], bottom: number[]) => {
    expect(columnSpread(top, bottom)).toBeLessThan(1);
  };

  test("a sibling staff keeps its notes aligned past one staff's clef change, across a resize", async ({
    page,
  }) => {
    await buildMeasure(
      page,
      `<music-staff clef="treble">${quarters([
        'C5',
        'D5',
        '|bass',
        'C3',
        'D3',
      ])}</music-staff>
       <music-staff clef="bass">${quarters([
         'C3',
         'D3',
         'E3',
         'F3',
       ])}</music-staff>`
    );

    let [treble, bass] = await noteLeftsByStaff(page);
    expectColumnsAligned(treble, bass);

    await resizeHost(page, 500);
    await waitForRedrawCycle(page);
    [treble, bass] = await noteLeftsByStaff(page);
    expectColumnsAligned(treble, bass);
  });

  test('two staves changing clef on the same beat share one slot', async ({
    page,
  }) => {
    await buildMeasure(
      page,
      `<music-staff clef="treble">${quarters([
        'C5',
        'D5',
        '|bass',
        'C3',
        'D3',
      ])}</music-staff>
       <music-staff clef="bass">${quarters([
         'C3',
         'D3',
         '|treble',
         'C5',
         'D5',
       ])}</music-staff>`
    );

    const [treble, bass] = await noteLeftsByStaff(page);
    expectColumnsAligned(treble, bass);
    const clefLefts = await page.evaluate(() =>
      Array.from(document.querySelectorAll('music-clef')).map(
        (clef) => clef.getBoundingClientRect().left
      )
    );
    expect(Math.abs(clefLefts[0] - clefLefts[1])).toBeLessThan(1);
  });

  test('a tab staff with a wider start area keeps its frets under the notes, across a resize', async ({
    page,
  }) => {
    const fret = (value: number) =>
      `<music-guitar-note fret="${value}" string="1" duration="quarter"></music-guitar-note>`;
    await buildMeasure(
      page,
      `<music-staff clef="treble">${quarters([
        'C5',
        'D5',
        'E5',
        'F5',
      ])}</music-staff>
       <music-staff-guitar-tab>${[0, 1, 2, 3]
         .map(fret)
         .join('')}</music-staff-guitar-tab>`
    );

    const columns = async () => {
      const [notation] = await noteLeftsByStaff(page);
      const [, tab] = await noteLeftsByStaff(page, 'music-guitar-note');
      return { notation, tab };
    };
    let { notation, tab } = await columns();
    expectColumnsAligned(tab, notation);

    await resizeHost(page, 500);
    await waitForRedrawCycle(page);
    ({ notation, tab } = await columns());
    expectColumnsAligned(tab, notation);
  });

  test('a tab staff follows the notation staff it mirrors, and only while linked', async ({
    page,
  }) => {
    const fret = (value: number) =>
      `<music-guitar-note fret="${value}" string="1" duration="quarter"></music-guitar-note>`;
    await buildMeasure(
      page,
      `<music-staff clef="treble" part="guitar">${quarters([
        'C5',
        'D5',
        '|bass',
        'C3',
        'D3',
      ])}</music-staff>
       <music-staff-guitar-tab>${[0, 1, 2, 3]
         .map(fret)
         .join('')}</music-staff-guitar-tab>`
    );

    const tabLefts = async () =>
      (await noteLeftsByStaff(page, 'music-guitar-note'))[1];
    const [notation] = await noteLeftsByStaff(page);
    const unlinked = await tabLefts();
    // Unlinked, the tab ignores the clef change and falls out of step.
    expect(columnSpread(unlinked, notation)).toBeGreaterThan(10);

    const setTabFor = async (value: string | null) => {
      await page.evaluate((tabFor) => {
        const tab = document.querySelector('music-staff-guitar-tab');
        if (tab === null) {
          throw new Error('tab missing');
        }
        if (tabFor === null) {
          tab.removeAttribute('tab-for');
        } else {
          tab.setAttribute('tab-for', tabFor);
        }
      }, value);
      await waitForRedrawCycle(page);
    };

    await setTabFor('guitar');
    expectColumnsAligned(await tabLefts(), notation);

    await setTabFor(null);
    const unlinkedAgain = await tabLefts();
    unlinkedAgain.forEach((left, i) => {
      expect(Math.abs(left - unlinked[i])).toBeLessThan(0.5);
    });
  });
});

test.describe(`${MUSIC_MEASURE} swells and hairpins on the same note`, () => {
  // Two staves; `top` and `bottom` are each staff's notes.
  async function render(
    page: Page,
    top: string,
    bottom: string
  ): Promise<void> {
    await page.goto('./');
    await page.evaluate(
      ([topNotes, bottomNotes]) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = '700px';
        host.innerHTML = `<music-measure time="4/4">
          <music-staff clef="treble" group="grand">${topNotes}</music-staff>
          <music-staff clef="bass">${bottomNotes}</music-staff>
        </music-measure>`;
      },
      [top, bottom]
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  const half = (id: string, octave: number, extra = '') =>
    `<music-note id="${id}" note="C" octave="${octave}" duration="half" ${extra}></music-note>`;

  const sharedHairpins = (page: Page) =>
    page.evaluate(
      () =>
        document
          .querySelector('music-measure')
          ?.shadowRoot?.querySelectorAll('.shared-dynamics-overlay .hairpin')
          .length
    );

  const measureSwells = (page: Page) =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll('music-staff')).map(
        (staff) =>
          (
            staff as unknown as {
              hairpinDefaultsForMeasure(): { swells: unknown[] };
            }
          ).hairpinDefaultsForMeasure().swells.length
      )
    );

  async function setAttributes(
    page: Page,
    id: string,
    attributes: Record<string, string | null>
  ): Promise<void> {
    await page.evaluate(
      ([elementId, values]) => {
        const element = document.getElementById(elementId);
        for (const [name, value] of Object.entries(values)) {
          if (value === null) {
            element?.removeAttribute(name);
          } else {
            element?.setAttribute(name, value);
          }
        }
      },
      [id, attributes] as const
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  test('a shared hairpin wins over a swell on its notes, which draws once the hairpin goes', async ({
    page,
  }) => {
    await render(
      page,
      half('a', 5, 'dynamic-shared crescendo="start"') +
        half('b', 5, 'dynamic-shared crescendo="end"'),
      half('c', 3) + half('d', 3)
    );
    expect(await sharedHairpins(page)).toBe(1);

    await setAttributes(page, 'a', { swell: '' });
    expect(await sharedHairpins(page)).toBe(1);

    await setAttributes(page, 'b', { crescendo: null });
    await setAttributes(page, 'a', { crescendo: null });
    expect(await sharedHairpins(page)).toBe(2);
  });

  test('a shared hairpin ending on the other staff wins over a swell on either end', async ({
    page,
  }) => {
    await render(
      page,
      half('a', 5, 'dynamic-shared crescendo="start"') + half('b', 5),
      half('c', 3) + half('d', 3, 'dynamic-shared crescendo="end"')
    );
    expect(await sharedHairpins(page)).toBe(1);

    await setAttributes(page, 'a', { swell: '' });
    await setAttributes(page, 'd', { swell: '' });
    expect(await sharedHairpins(page)).toBe(1);
  });

  test('a staff hands the measure no swell a hairpin of its own starts, ends or runs over', async ({
    page,
  }) => {
    await render(
      page,
      half('a', 5, 'crescendo="start"') + half('b', 5, 'crescendo="end"'),
      half('c', 3) + half('d', 3)
    );
    await setAttributes(page, 'a', { swell: '' });
    await setAttributes(page, 'b', { swell: '' });
    await setAttributes(page, 'c', { swell: '' });
    expect(await measureSwells(page)).toEqual([0, 1]);

    await setAttributes(page, 'b', { crescendo: null });
    await setAttributes(page, 'a', { crescendo: null });
    expect(await measureSwells(page)).toEqual([2, 1]);
  });
});

test.describe('barlines of a group', () => {
  test('keep filling the gap between its staves as it grows', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.style.width = '600px';
      host.innerHTML = `<music-measure>
        <music-staff clef="treble" time="4/4" group="grand">
          <music-note note="C" octave="5" duration="whole"></music-note>
        </music-staff>
        <music-staff clef="bass" time="4/4">
          <music-note id="lower" note="C" octave="3" duration="whole"></music-note>
        </music-staff>
      </music-measure>`;
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const read = () =>
      page.evaluate(() => {
        const measure = document.querySelector('music-measure');
        const line = measure?.shadowRoot
          ?.querySelector('.group-barline')
          ?.getBoundingClientRect();
        const staves = Array.from(
          document.querySelectorAll('music-staff'),
          (staff) =>
            staff.shadowRoot
              ?.querySelector('.staff-container')
              ?.getBoundingClientRect()
        );
        if (!line || !staves[0] || !staves[1]) {
          throw new Error('missing line or staff');
        }
        return {
          gap: staves[1].top - staves[0].bottom,
          above: line.top - staves[0].bottom,
          below: staves[1].top - line.bottom,
        };
      });
    const before = await read();
    expect(before.above).toBeCloseTo(0, 0);
    expect(before.below).toBeCloseTo(0, 0);

    await page.evaluate(() => {
      document
        .getElementById('lower')
        ?.setAttribute('glissando-label', 'a|b|c|d|e|f');
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const after = await read();
    expect(after.above).toBeCloseTo(0, 0);
    expect(after.below).toBeCloseTo(0, 0);
    expect(after.gap).toBeGreaterThan(before.gap);
  });
});
