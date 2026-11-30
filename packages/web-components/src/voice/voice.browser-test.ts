import { expect, type Page, test } from '@playwright/test';
import { resizeHost, waitForRedrawCycle } from '../../test-fixtures/helpers';
import { generateYCoordinates } from '../rules/theoryHelpers';
import type { NoteLetterOctave } from '../types/elements';
import type { ClefType } from '../types/theory';
import {
  ADJACENT_NOTE_X_DISPLACEMENT_PX,
  NOTE_Y_HEAD_OFFSET_STEM_DOWN,
} from '../utils/svgCreator/note';

const CLEF_RANGES: Record<ClefType, [NoteLetterOctave, NoteLetterOctave]> = {
  treble: ['C6', 'C4'],
  bass: ['E4', 'E2'],
  alto: ['D5', 'D3'],
  tenor: ['B4', 'B2'],
};
const STAFF_Y_PADDING = 8;

// Expected `style.top` for a voice-2 (always down-stem) note — mirrors
// staff.test.ts's own expectedNoteTop helper, forced down-stem since voice 2
// is policy-driven, not pitch-driven.
function expectedDownStemNoteTop(
  clef: ClefType,
  value: NoteLetterOctave
): string {
  const [highest, lowest] = CLEF_RANGES[clef];
  const yCoordinates = generateYCoordinates(highest, lowest);
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- test fixture values are always in range
  const staffY = yCoordinates[value]!;
  return `${STAFF_Y_PADDING + staffY - NOTE_Y_HEAD_OFFSET_STEM_DOWN}px`;
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

async function render(page: Page, markup: string): Promise<void> {
  await page.evaluate((html) => {
    const host = document.getElementById('host');
    if (host === null) {
      throw new Error('host element missing');
    }
    host.style.width = '800px';
    host.innerHTML = html;
  }, markup);
  await waitForRedrawCycle(page);
  await waitForRedrawCycle(page);
}

async function noteLefts(page: Page): Promise<number[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('music-note')).map(
      (note) => note.getBoundingClientRect().left
    )
  );
}

async function restTops(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('music-rest')).map(
      (rest) => (rest as HTMLElement).style.top
    )
  );
}

async function beamWidths(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const staff = document.querySelector('music-staff');
    const beams = Array.from(
      staff?.shadowRoot?.querySelectorAll('.beams-container .beam') ?? []
    ) as SVGGraphicsElement[];
    return beams.map((beam) => beam.getBBox().width);
  });
}

function rectsOverlap(a: DOMRect, b: DOMRect): boolean {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

// Derives each <music-note>'s rendered stem direction from real geometry
// (rather than reading back an internal property) — the stem's bounding box
// extends above the notehead for an up-stem note, below it for a down-stem
// one. Order matches document order (voice 1's notes, then voice 2's, etc.).
async function stemDirections(page: Page): Promise<boolean[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('music-note')).map((note) => {
      const head = note.shadowRoot?.querySelector('.head');
      const stem = note.shadowRoot?.querySelector('.stem');
      const headRect = (head as SVGGraphicsElement).getBoundingClientRect();
      const stemRect = (stem as SVGGraphicsElement).getBoundingClientRect();
      return stemRect.top < headRect.top;
    })
  );
}

test.describe('multi-voice staff', () => {
  test('same-beat notes across two voices land at the same x', async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="C" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="E" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="F" octave="5" duration="quarter" articulation="accent"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="4" duration="quarter"></music-note>
           <music-note note="B" octave="3" duration="quarter"></music-note>
           <music-note note="A" octave="3" duration="quarter"></music-note>
           <music-note note="G" octave="3" duration="quarter"></music-note>
         </music-voice>
       </music-staff>`
    );

    const lefts = await noteLefts(page);
    expect(lefts.length).toBe(8);
    const [voice1, voice2] = [lefts.slice(0, 4), lefts.slice(4, 8)];
    for (let i = 0; i < 4; i++) {
      expect(Math.abs(voice1[i] - voice2[i])).toBeLessThan(1);
    }
  });

  test('voice 1 rests displace upward and voice 2 rests displace downward, away from each other', async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="C" octave="5" duration="quarter"></music-note>
           <music-rest duration="quarter"></music-rest>
           <music-note note="D" octave="5" duration="quarter"></music-note>
           <music-note note="E" octave="5" duration="quarter"></music-note>
         </music-voice>
         <music-voice>
           <music-rest duration="quarter"></music-rest>
           <music-note note="C" octave="4" duration="quarter"></music-note>
           <music-note note="B" octave="3" duration="quarter"></music-note>
           <music-note note="A" octave="3" duration="quarter"></music-note>
         </music-voice>
       </music-staff>`
    );

    const [voice1RestTop, voice2RestTop] = (await restTops(page)).map((top) =>
      parseFloat(top)
    );
    // Voice 1 (up) displaces its rest above the plain duration-keyed Y;
    // voice 2 (down) displaces below — the two must land on opposite sides.
    expect(voice1RestTop).toBeLessThan(voice2RestTop);
  });

  test("a rest in voice 1 does not break voice 2's beam group", async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="C" octave="5" duration="eighth" articulation="accent"></music-note>
           <music-rest duration="eighth"></music-rest>
           <music-note note="D" octave="5" duration="eighth" articulation="accent"></music-note>
           <music-note note="E" octave="5" duration="eighth" articulation="accent"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="4" duration="eighth"></music-note>
           <music-note note="B" octave="3" duration="eighth"></music-note>
           <music-note note="A" octave="3" duration="eighth"></music-note>
           <music-note note="G" octave="3" duration="eighth"></music-note>
         </music-voice>
       </music-staff>`
    );

    const widths = (await beamWidths(page)).sort((a, b) => a - b);
    // Voice 1's rest splits its run into a single 2-note beam spanning only
    // its last half-beat (D5-E5, beat 1.0 to 1.5); voice 2's uninterrupted
    // run beams all 4 notes together, spanning beat 0 to 1.5 — 3x as wide.
    expect(widths.length).toBe(2);
    const ratio = widths[1] / widths[0];
    expect(Math.abs(ratio - 3)).toBeLessThan(0.3);
  });

  test('resizing a multi-voice staff reflows both voices together, preserving same-beat alignment', async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="C" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="E" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="F" octave="5" duration="quarter" articulation="accent"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="4" duration="quarter"></music-note>
           <music-note note="B" octave="3" duration="quarter"></music-note>
           <music-note note="A" octave="3" duration="quarter"></music-note>
           <music-note note="G" octave="3" duration="quarter"></music-note>
         </music-voice>
       </music-staff>`
    );

    const wideLefts = await noteLefts(page);
    await resizeHost(page, 400);

    const narrowLefts = await noteLefts(page);
    const [narrowVoice1, narrowVoice2] = [
      narrowLefts.slice(0, 4),
      narrowLefts.slice(4, 8),
    ];
    for (let i = 0; i < 4; i++) {
      expect(Math.abs(narrowVoice1[i] - narrowVoice2[i])).toBeLessThan(1);
    }
    // Genuinely reflowed, not just re-measured at the same position.
    expect(narrowLefts[3]).toBeLessThan(wideLefts[3]);
  });

  test('rhythmically identical voices auto-combine onto one shared stem', async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="C" octave="5" duration="quarter"></music-note>
           <music-note note="D" octave="5" duration="quarter"></music-note>
           <music-note note="E" octave="5" duration="quarter"></music-note>
           <music-note note="F" octave="5" duration="quarter"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="4" duration="quarter"></music-note>
           <music-note note="D" octave="4" duration="quarter"></music-note>
           <music-note note="E" octave="4" duration="quarter"></music-note>
           <music-note note="F" octave="4" duration="quarter"></music-note>
         </music-voice>
       </music-staff>`
    );

    const originalsHidden = await page.evaluate(() =>
      Array.from(document.querySelectorAll('music-note')).every(
        (note) => (note as HTMLElement).style.display === 'none'
      )
    );
    expect(originalsHidden).toBe(true);

    const synthesizedChordCount = await page.evaluate(() => {
      const staff = document.querySelector('music-staff');
      return staff?.shadowRoot?.querySelectorAll('music-chord').length ?? 0;
    });
    expect(synthesizedChordCount).toBe(4);
  });

  test('a fully silent measure across both voices renders one centered shared rest', async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-rest duration="whole"></music-rest>
         </music-voice>
         <music-voice>
           <music-rest duration="whole"></music-rest>
         </music-voice>
       </music-staff>`
    );

    const originalsHidden = await page.evaluate(() =>
      Array.from(document.querySelectorAll('music-rest')).every(
        (rest) => (rest as HTMLElement).style.display === 'none'
      )
    );
    expect(originalsHidden).toBe(true);

    const geometry = await page.evaluate(() => {
      const staff = document.querySelector('music-staff') as
        | (Element & { describeEndX: number })
        | null;
      if (staff === null) {
        throw new Error('staff not found');
      }
      const synthesizedRest = staff.shadowRoot?.querySelector('music-rest');
      if (synthesizedRest === null || synthesizedRest === undefined) {
        throw new Error('synthesized rest not found');
      }
      const staffRect = staff.getBoundingClientRect();
      const restRect = synthesizedRest.getBoundingClientRect();
      return {
        restVisible: (synthesizedRest as HTMLElement).style.display !== 'none',
        restCenter: restRect.left + restRect.width / 2 - staffRect.left,
        notesAreaLeft: staff.describeEndX,
        staffWidth: staffRect.width,
      };
    });

    expect(geometry.restVisible).toBe(true);
    const notesAreaCenter =
      geometry.notesAreaLeft +
      (geometry.staffWidth - geometry.notesAreaLeft) / 2;
    expect(Math.abs(geometry.restCenter - notesAreaCenter)).toBeLessThan(
      geometry.staffWidth * 0.1
    );
  });

  test('a tuplet in the lower voice renders its own bracket without disturbing the upper voice', async ({
    page,
  }) => {
    // Matches TwoVoicesWithTupletInLowerVoice exactly (voice.stories.ts) —
    // the tuplet notes are quarter notes (never beamed), so this exercises
    // the real bracket line + numeral, not just the beamed omitBracket path.
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="E" octave="5" duration="half"></music-note>
           <music-note note="D" octave="5" duration="half" articulation="staccato"></music-note>
         </music-voice>
         <music-voice>
           <music-tuplet ratio="3">
             <music-note note="B" octave="3" duration="quarter"></music-note>
             <music-note note="A" octave="3" duration="quarter"></music-note>
             <music-note note="G" octave="3" duration="quarter"></music-note>
           </music-tuplet>
           <music-note note="F" octave="3" duration="half"></music-note>
         </music-voice>
       </music-staff>`
    );

    const geometry = await page.evaluate(() => {
      const staff = document.querySelector('music-staff');
      const svg = staff?.shadowRoot?.querySelector('.transcribe-container');
      const group = staff?.shadowRoot?.querySelector(
        '.tuplet-group'
      ) as SVGGraphicsElement | null;
      const bracketLines = Array.from(
        staff?.shadowRoot?.querySelectorAll('.tuplet-bracket') ?? []
      ) as SVGLineElement[];
      const notes = Array.from(document.querySelectorAll('music-note'));
      return {
        groupWidth: group === null ? null : group.getBBox().width,
        svgRect: svg?.getBoundingClientRect() ?? null,
        groupRect: group?.getBoundingClientRect() ?? null,
        bracketRects: bracketLines.map((line) => line.getBoundingClientRect()),
        voice1NoteRects: notes
          .slice(0, 2)
          .map((note) => note.getBoundingClientRect()),
        // The notehead specifically, not the whole <music-note> (which
        // includes its stem — the bracket is meant to sit just past the
        // stem tip, so comparing against the full element would be
        // overly strict).
        tupletNoteheadRects: notes.slice(2, 5).map((note) => {
          const head = note.shadowRoot?.querySelector('.head');
          return head?.getBoundingClientRect() ?? note.getBoundingClientRect();
        }),
      };
    });
    expect(geometry.groupWidth).not.toBeNull();
    expect(geometry.groupWidth ?? 0).toBeGreaterThan(0);

    // The bracket/numeral, forced below the staff by voice 2's down-stem
    // policy, stays within the staff's own rendered SVG area —
    // #estimateBelowStaffBudget must reserve enough room for it.
    expect(geometry.svgRect).not.toBeNull();
    expect(geometry.groupRect).not.toBeNull();
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- checked above
    expect(geometry.groupRect!.bottom).toBeLessThanOrEqual(
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- checked above
      geometry.svgRect!.bottom + 1
    );
    // ...and never vertically overlaps voice 1's own notes/stems.
    for (const noteRect of geometry.voice1NoteRects) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- checked above
      expect(geometry.groupRect!.top).toBeGreaterThanOrEqual(noteRect.bottom);
    }

    // The bracket's arm/hook lines never overlap the tuplet's own noteheads.
    // A rectangle-overlap test: a hook only needs to clear its own note.
    expect(geometry.bracketRects.length).toBeGreaterThan(0);
    for (const bracketRect of geometry.bracketRects) {
      for (const noteheadRect of geometry.tupletNoteheadRects) {
        expect(rectsOverlap(bracketRect, noteheadRect)).toBe(false);
      }
    }

    const upperVoiceLefts = (await noteLefts(page)).slice(0, 2);
    for (let i = 1; i < upperVoiceLefts.length; i++) {
      expect(upperVoiceLefts[i]).toBeGreaterThan(upperVoiceLefts[i - 1]);
    }
  });

  test('dynamics and hairpins in the lower voice render independently of the upper voice', async ({
    page,
  }) => {
    // Matches TwoVoicesWithDynamicsInBothVoices exactly (voice.stories.ts) —
    // voice 2 reaches down to B3/A3/G3/F3, outside the fixed
    // DYNAMICS_BASELINE_Y's safe range, exercising the per-voice clamp.
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="C" octave="5" duration="quarter" dynamic="f" articulation="staccato"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="staccato"></music-note>
           <music-note note="E" octave="5" duration="quarter" articulation="staccato"></music-note>
           <music-note note="F" octave="5" duration="quarter" articulation="staccato"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="B" octave="3" duration="quarter" dynamic="pp" crescendo="start"></music-note>
           <music-note note="A" octave="3" duration="quarter"></music-note>
           <music-note note="G" octave="3" duration="quarter"></music-note>
           <music-note note="F" octave="3" duration="quarter" crescendo="end"></music-note>
         </music-voice>
       </music-staff>`
    );

    const result = await page.evaluate(() => {
      const staff = document.querySelector('music-staff');
      const markings = Array.from(
        staff?.shadowRoot?.querySelectorAll('.dynamic-marking') ?? []
      ).map((el) => el.textContent);
      // Per-voice dynamics containers, in creation order (voice 1's default
      // one first, voice 2's created lazily second) — comparing each
      // voice's own marking(s) against its own notes and, for the
      // cross-voice check below, against the other voice's notes too.
      const dynamicsContainers = staff?.shadowRoot?.querySelectorAll(
        '.dynamics-container'
      );
      const voice1MarkingRects = Array.from(
        dynamicsContainers?.[0]?.querySelectorAll('.dynamic-marking') ?? []
      ).map((el) => el.getBoundingClientRect());
      const voice2MarkingRects = Array.from(
        dynamicsContainers?.[1]?.querySelectorAll('.dynamic-marking') ?? []
      ).map((el) => el.getBoundingClientRect());
      const hairpin = staff?.shadowRoot?.querySelector(
        '.hairpin'
      ) as SVGGraphicsElement | null;
      const notes = Array.from(document.querySelectorAll('music-note'));
      const voice1NoteRects = notes
        .slice(0, 4)
        .map((note) => note.getBoundingClientRect());
      const voice2NoteRects = notes
        .slice(4, 8)
        .flatMap((note) =>
          Array.from(
            note.shadowRoot?.querySelectorAll('.head, .stem, .flag') ?? []
          ).map((glyph) => glyph.getBoundingClientRect())
        );
      return {
        markings,
        voice1MarkingRects,
        voice2MarkingRects,
        voice1NoteRects,
        voice2NoteRects,
        hairpinWidth:
          hairpin === null || hairpin === undefined
            ? null
            : hairpin.getBBox().width,
      };
    });

    expect(result.markings).toEqual(expect.arrayContaining(['pp', 'f']));
    expect(result.hairpinWidth).not.toBeNull();
    expect(result.hairpinWidth ?? 0).toBeGreaterThan(0);

    // Voice 2's dynamic marking never overlaps its own low, down-stem note.
    expect(result.voice2MarkingRects.length).toBeGreaterThan(0);
    for (const markingRect of result.voice2MarkingRects) {
      for (const noteRect of result.voice2NoteRects) {
        expect(rectsOverlap(markingRect, noteRect)).toBe(false);
      }
    }

    // Voice 1's dynamic marking sits above the staff (its stem side): clear
    // of voice 2's notes and above voice 2's marking.
    expect(result.voice1MarkingRects.length).toBeGreaterThan(0);
    for (const markingRect of result.voice1MarkingRects) {
      for (const noteRect of result.voice2NoteRects) {
        expect(rectsOverlap(markingRect, noteRect)).toBe(false);
      }
      for (const voice2MarkingRect of result.voice2MarkingRects) {
        expect(markingRect.top).toBeLessThan(voice2MarkingRect.top);
      }
      // Renders within the visible page: the above-staff budget must reach
      // the host's margin, not just the internal viewBox.
      expect(markingRect.top).toBeGreaterThanOrEqual(0);
    }
  });

  test('a trill in the lower voice renders its sign and line without needing a trill in the upper voice', async ({
    page,
  }) => {
    // Matches TwoVoicesWithTrillInLowerVoice exactly (voice.stories.ts) —
    // voice 1's E5/D5 are high enough that the trill's nominal above-staff
    // Y would otherwise cross straight through voice 1's own stem.
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="E" octave="5" duration="half"></music-note>
           <music-note note="D" octave="5" duration="half" articulation="staccato"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="B" octave="3" duration="half" trill></music-note>
           <music-note note="F" octave="3" duration="half"></music-note>
         </music-voice>
       </music-staff>`
    );

    const result = await page.evaluate(() => {
      const trillingNote = document.querySelectorAll('music-note')[2];
      const staff = document.querySelector('music-staff');
      const line = staff?.shadowRoot?.querySelector(
        '.trill-lines-container .trill-line'
      ) as SVGGElement | null;
      const sign = trillingNote?.shadowRoot?.querySelector(
        '.trill-sign'
      ) as SVGGElement | null;
      const voice1NoteRects = Array.from(
        document.querySelectorAll('music-note')
      )
        .slice(0, 2)
        .flatMap((note) =>
          Array.from(
            note.shadowRoot?.querySelectorAll('.head, .stem, .flag') ?? []
          ).map((glyph) => glyph.getBoundingClientRect())
        );
      return {
        signRect:
          sign === null || sign === undefined
            ? null
            : sign.getBoundingClientRect(),
        lineRect:
          line === null || line === undefined
            ? null
            : line.getBoundingClientRect(),
        voice1NoteRects,
      };
    });

    expect(result.signRect).not.toBeNull();
    expect(result.lineRect).not.toBeNull();
    expect(result.lineRect?.width ?? 0).toBeGreaterThan(0);

    // Neither the trill sign nor the line overlaps voice 1's notehead/stem;
    // they're checked separately since two code paths draw them
    // (#trillLineLift).
    for (const noteRect of result.voice1NoteRects) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- checked above
      expect(rectsOverlap(result.signRect!, noteRect)).toBe(false);
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- checked above
      expect(rectsOverlap(result.lineRect!, noteRect)).toBe(false);
    }
  });

  test("a trill line raises above another voice's own content directly in its horizontal path", async ({
    page,
  }) => {
    // A whole-note trill has no next note in its voice, so its line runs to
    // the bar's end, crossing voice 1's later up-stem note.
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="E" octave="5" duration="half"></music-note>
           <music-note note="D" octave="5" duration="half" articulation="staccato"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="B" octave="3" duration="whole" trill></music-note>
         </music-voice>
       </music-staff>`
    );

    const result = await page.evaluate(() => {
      const staff = document.querySelector('music-staff');
      const line = staff?.shadowRoot?.querySelector(
        '.trill-lines-container .trill-line'
      ) as SVGGElement | null;
      const voice1Notes = Array.from(
        document.querySelectorAll('music-note')
      ).slice(0, 2);
      const voice1NoteRects = voice1Notes.flatMap((note) =>
        Array.from(
          note.shadowRoot?.querySelectorAll('.head, .stem, .flag') ?? []
        ).map((glyph) => glyph.getBoundingClientRect())
      );
      return {
        secondNoteLeft: voice1Notes[1].getBoundingClientRect().left,
        lineRect:
          line === null || line === undefined
            ? null
            : line.getBoundingClientRect(),
        voice1NoteRects,
      };
    });

    expect(result.lineRect).not.toBeNull();
    expect(result.lineRect?.width ?? 0).toBeGreaterThan(0);
    // The line's own horizontal span genuinely reaches voice 1's 2nd note —
    // confirms this scenario actually exercises the collision path, not
    // just a coincidental non-overlap.
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- checked above
    expect(result.lineRect!.right).toBeGreaterThan(result.secondNoteLeft);
    for (const noteRect of result.voice1NoteRects) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- checked above
      expect(rectsOverlap(result.lineRect!, noteRect)).toBe(false);
    }
  });

  test('voice 3 resolves up when it crowds voice 2 (the lower voice)', async ({
    page,
  }) => {
    // Voice 1/2/3 each get a distinct articulation — otherwise these plain,
    // rhythmically-identical quarter notes would auto-combine onto one
    // shared stem (rules/voiceCombineRules.ts's combineKey deliberately
    // ignores pitch), which isn't what this test means to exercise.
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="G" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="F" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="E" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="accent"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="3" duration="quarter"></music-note>
           <music-note note="D" octave="3" duration="quarter"></music-note>
           <music-note note="E" octave="3" duration="quarter"></music-note>
           <music-note note="F" octave="3" duration="quarter"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="E" octave="3" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="F" octave="3" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="G" octave="3" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="A" octave="3" duration="quarter" articulation="tenuto"></music-note>
         </music-voice>
       </music-staff>`
    );

    const directions = await stemDirections(page);
    expect(directions.length).toBe(12);
    const [voice1, voice2, voice3] = [
      directions.slice(0, 4),
      directions.slice(4, 8),
      directions.slice(8, 12),
    ];
    expect(voice1.every((up) => up)).toBe(true);
    expect(voice2.every((up) => !up)).toBe(true);
    // Voice 3 sits right above voice 2 throughout, far from voice 1 — it
    // should stem up (away from voice 2), matching voice 1.
    expect(voice3.every((up) => up)).toBe(true);
  });

  test('voice 3 resolves down when it crowds voice 1 (the upper voice)', async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="G" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="F" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="E" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="accent"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="3" duration="quarter"></music-note>
           <music-note note="D" octave="3" duration="quarter"></music-note>
           <music-note note="E" octave="3" duration="quarter"></music-note>
           <music-note note="F" octave="3" duration="quarter"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="F" octave="5" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="E" octave="5" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="C" octave="5" duration="quarter" articulation="tenuto"></music-note>
         </music-voice>
       </music-staff>`
    );

    const directions = await stemDirections(page);
    expect(directions.length).toBe(12);
    const voice3 = directions.slice(8, 12);
    // Voice 3 sits right below voice 1 throughout, far from voice 2 — it
    // should stem down (away from voice 1), matching voice 2.
    expect(voice3.every((up) => !up)).toBe(true);
  });

  test('a same-direction collision between two voices displaces the physically lower notehead right', async ({
    page,
  }) => {
    // Voice 3 crowds voice 1 for 3 of its 4 notes (resolves 'down' overall,
    // same as voice 2), but its last note dips down a diatonic second above
    // voice 2's own last note — a same-direction collision
    // (rules/voiceRules.ts#computeCrossVoiceDisplacements).
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="G" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="F" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="E" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="accent"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="3" duration="quarter"></music-note>
           <music-note note="D" octave="3" duration="quarter"></music-note>
           <music-note note="E" octave="3" duration="quarter"></music-note>
           <music-note note="F" octave="3" duration="quarter"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="E" octave="5" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="C" octave="5" duration="quarter" articulation="tenuto"></music-note>
           <music-note note="G" octave="3" duration="quarter" articulation="tenuto"></music-note>
         </music-voice>
       </music-staff>`
    );

    const directions = await stemDirections(page);
    expect(directions.slice(8, 12).every((up) => !up)).toBe(true); // voice 3 resolved down

    const lefts = await noteLefts(page);
    const [beat4Voice1, beat4Voice2, beat4Voice3] = [
      lefts[3],
      lefts[7],
      lefts[11],
    ];
    // Voice 1 and voice 3 are unaffected — same x, matching every other beat.
    expect(Math.abs(beat4Voice1 - beat4Voice3)).toBeLessThan(1);
    // Voice 2's F3 is physically lower (larger staffY) than voice 3's G3, a
    // diatonic second apart, both resolved 'down' — it displaces right.
    expect(beat4Voice2 - beat4Voice1).toBeGreaterThan(
      ADJACENT_NOTE_X_DISPLACEMENT_PX - 1
    );
    expect(beat4Voice2 - beat4Voice1).toBeLessThan(
      ADJACENT_NOTE_X_DISPLACEMENT_PX + 1
    );
  });

  test('a <music-clef> nested in the first voice re-anchors every voice past its beat-offset, not just voice 1', async ({
    page,
  }) => {
    // Voice 1 gets a distinct articulation from voice 2 — otherwise these
    // rhythmically-identical quarter notes would auto-combine onto one
    // shared stem (see the same note on the contextual-direction tests
    // above), which isn't what this test means to exercise.
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="C" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-note note="D" octave="5" duration="quarter" articulation="accent"></music-note>
           <music-clef clef="bass"></music-clef>
           <music-note note="C" octave="4" duration="quarter" articulation="accent"></music-note>
           <music-note note="B" octave="3" duration="quarter" articulation="accent"></music-note>
         </music-voice>
         <music-voice>
           <music-note note="C" octave="4" duration="quarter"></music-note>
           <music-note note="C" octave="4" duration="quarter"></music-note>
           <music-note note="C" octave="4" duration="quarter"></music-note>
           <music-note note="C" octave="4" duration="quarter"></music-note>
         </music-voice>
       </music-staff>`
    );

    const tops = await page.evaluate(() =>
      Array.from(document.querySelectorAll('music-note')).map(
        (note) => (note as HTMLElement).style.top
      )
    );
    expect(tops.length).toBe(8);
    const [v2C4A, v2C4B, v2C4C, v2C4D] = tops.slice(4, 8);
    // Voice 2's first two C4s (beat-offset 0, 0.25) sound before the clef
    // change, which takes effect where voice 1's D5 ends (beat-offset 0.5) —
    // still treble.
    expect(v2C4A).toBe(v2C4B);
    // Voice 2's last two C4s (beat-offset 0.5, 0.75) sound after it — bass.
    expect(v2C4C).toBe(v2C4D);
    // Confirms it's a genuine clef re-resolution, not just any difference —
    // voice 2 is always down-stem (unlike voice 1's up-stem C4 in this same
    // markup, which uses a different head-offset and so isn't directly
    // comparable), so the expected value is derived independently here
    // rather than compared against voice 1's own reading.
    expect(v2C4A).toBe(expectedDownStemNoteTop('treble', 'C4'));
    expect(v2C4C).toBe(expectedDownStemNoteTop('bass', 'C4'));
  });

  test.describe('unisons', () => {
    async function headCounts(page: Page): Promise<number[]> {
      return page.evaluate(() =>
        Array.from(document.querySelectorAll('music-note')).map(
          (note) => note.shadowRoot?.querySelectorAll('.head').length ?? 0
        )
      );
    }

    const unisonMarkup = (lowerDuration: string): string =>
      `<music-staff clef="treble" time="4/4">
         <music-voice>
           <music-note note="G" octave="4" duration="quarter"></music-note>
         </music-voice>
         <music-voice>
           <music-note id="lower" note="G" octave="4" duration="${lowerDuration}"></music-note>
         </music-voice>
       </music-staff>`;

    test('two equal stemmed parts share one head, and un-share it when the lower duration changes', async ({
      page,
    }) => {
      await render(page, unisonMarkup('quarter'));
      expect(await headCounts(page)).toEqual([1, 0]);

      await page.evaluate(() =>
        document.getElementById('lower')?.setAttribute('duration', 'half')
      );
      await waitForRedrawCycle(page);
      expect(await headCounts(page)).toEqual([1, 1]);
    });

    test('a different notehead on the lower part un-shares the head', async ({
      page,
    }) => {
      await render(page, unisonMarkup('quarter'));
      expect(await headCounts(page)).toEqual([1, 0]);

      await page.evaluate(() =>
        document.getElementById('lower')?.setAttribute('notehead', 'x')
      );
      await waitForRedrawCycle(page);
      expect(await headCounts(page)).toEqual([1, 1]);
    });

    test('turning the lower part’s stem up un-shares the head', async ({
      page,
    }) => {
      await render(page, unisonMarkup('quarter'));
      expect(await headCounts(page)).toEqual([1, 0]);

      await page.evaluate(() =>
        document.getElementById('lower')?.setAttribute('stem-direction', 'up')
      );
      await waitForRedrawCycle(page);
      expect(await headCounts(page)).toEqual([1, 1]);
    });

    test('a note that shared a head draws its own once it leaves the staff', async ({
      page,
    }) => {
      await render(page, unisonMarkup('quarter'));
      expect(await headCounts(page)).toEqual([1, 0]);

      await page.evaluate(() => {
        const lower = document.getElementById('lower');
        if (lower) {
          document.getElementById('host')?.appendChild(lower);
        }
      });
      await waitForRedrawCycle(page);
      await waitForRedrawCycle(page);
      expect(await headCounts(page)).toEqual([1, 1]);
    });

    test('a third voice joining a shared head keeps a head of its own', async ({
      page,
    }) => {
      await render(
        page,
        `<music-staff clef="treble" time="4/4">
           <music-voice><music-note note="G" octave="4" duration="quarter"></music-note></music-voice>
           <music-voice><music-note note="G" octave="4" duration="quarter"></music-note></music-voice>
           <music-voice><music-note id="third" note="B" octave="4" duration="quarter"></music-note></music-voice>
         </music-staff>`
      );
      expect(await headCounts(page)).toEqual([1, 0, 1]);

      await page.evaluate(() =>
        document.getElementById('third')?.setAttribute('note', 'G')
      );
      await waitForRedrawCycle(page);
      expect(await headCounts(page)).toEqual([1, 0, 1]);
    });

    test('two semibreves keep two heads, and the upper part stays on the beat', async ({
      page,
    }) => {
      await render(
        page,
        `<music-staff clef="treble" time="4/4">
           <music-voice><music-note note="G" octave="4" duration="whole"></music-note></music-voice>
           <music-voice><music-note note="G" octave="4" duration="whole"></music-note></music-voice>
         </music-staff>`
      );
      expect(await headCounts(page)).toEqual([1, 1]);
      const lefts = await noteLefts(page);
      expect(lefts[1] - lefts[0]).toBeGreaterThan(0);
    });

    test('a semibreve is never joined to the stem beside it, whichever side its accidental puts it', async ({
      page,
    }) => {
      await render(
        page,
        `<music-staff clef="treble" time="4/4">
           <music-voice><music-note id="crotchet" note="G" octave="4" duration="quarter"></music-note></music-voice>
           <music-voice><music-note id="semibreve" note="G#" octave="4" duration="whole"></music-note></music-voice>
         </music-staff>`
      );
      const layout = () =>
        page.evaluate(() => {
          const shadow = (id: string) =>
            document.getElementById(id)?.shadowRoot;
          const box = (element: Element | null | undefined) =>
            element?.getBoundingClientRect() ?? null;
          const stem = box(shadow('crotchet')?.querySelector('.stem'));
          const crotchetHead = box(shadow('crotchet')?.querySelector('.head'));
          const semibreveHead = box(
            shadow('semibreve')?.querySelector('.head')
          );
          return {
            stemLeft: stem?.left ?? 0,
            stemRight: stem?.right ?? 0,
            crotchetHeadLeft: crotchetHead?.left ?? 0,
            crotchetHeadRight: crotchetHead?.right ?? 0,
            semibreveLeft: semibreveHead?.left ?? 0,
            semibreveRight: semibreveHead?.right ?? 0,
            joins:
              document
                .querySelector('music-staff')
                ?.shadowRoot?.querySelectorAll(
                  '.unison-prong, .unison-diagonal'
                ).length ?? 0,
          };
        });

      // G♯ follows the G: the semibreve sits right of the crotchet's up stem.
      const sharp = await layout();
      expect(sharp.joins).toBe(0);
      expect(sharp.semibreveLeft).toBeGreaterThan(sharp.stemRight);
      expect(sharp.stemLeft).toBeGreaterThanOrEqual(
        sharp.crotchetHeadRight - 2
      );

      // G♭ comes first: the crotchet moves right of the semibreve, its stem
      // still on its own head.
      await page.evaluate(() =>
        document.getElementById('semibreve')?.setAttribute('note', 'Gb')
      );
      await waitForRedrawCycle(page);
      const flat = await layout();
      expect(flat.joins).toBe(0);
      expect(flat.crotchetHeadLeft).toBeGreaterThan(flat.semibreveRight);
      expect(flat.stemLeft).toBeGreaterThanOrEqual(flat.crotchetHeadRight - 2);
    });

    test('two semibreves that differ by an accidental are bracketed', async ({
      page,
    }) => {
      await render(
        page,
        `<music-staff clef="treble" time="4/4">
           <music-voice><music-note note="G" octave="4" duration="whole"></music-note></music-voice>
           <music-voice><music-note note="G#" octave="4" duration="whole"></music-note></music-voice>
         </music-staff>`
      );
      expect(
        await page.evaluate(
          () =>
            document
              .querySelector('music-staff')
              ?.shadowRoot?.querySelectorAll('.unison-bracket').length ?? 0
        )
      ).toBe(1);
    });

    test('the entry after a unison keeps clear of its moved part at any width', async ({
      page,
    }) => {
      await render(
        page,
        `<music-staff clef="treble" time="4/4">
           <music-voice>
             <music-note note="G" octave="4" duration="eighth"></music-note>
             <music-note note="C" octave="5" duration="quarter"></music-note>
           </music-voice>
           <music-voice>
             <music-note note="G#" octave="4" duration="eighth"></music-note>
             <music-note note="G#" octave="4" duration="eighth"></music-note>
           </music-voice>
         </music-staff>`
      );
      const lowerLefts = (): Promise<number[]> =>
        page.evaluate(() =>
          Array.from(
            document.querySelectorAll('music-voice:nth-of-type(2) > music-note')
          ).map((note) => note.getBoundingClientRect().left)
        );

      for (const width of [800, 220]) {
        await resizeHost(page, width);
        await waitForRedrawCycle(page);
        const [moved, next] = await lowerLefts();
        expect(next).toBeGreaterThan(moved);
      }
    });

    test('a crossed semibreve warns once, however often the staff redraws', async ({
      page,
    }) => {
      const warnings: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'warning') {
          warnings.push(message.text());
        }
      });
      await render(
        page,
        `<music-staff clef="treble" time="4/4">
           <music-voice><music-note note="G" octave="4" duration="whole"></music-note></music-voice>
           <music-voice><music-note note="A" octave="4" duration="half"></music-note><music-note note="A" octave="4" duration="half"></music-note></music-voice>
         </music-staff>`
      );
      await resizeHost(page, 700);
      await waitForRedrawCycle(page);
      expect(
        warnings.filter((text) => text.includes('semibreves'))
      ).toHaveLength(1);
    });

    test('a chord and a note on one pitch share the chord’s head', async ({
      page,
    }) => {
      await render(
        page,
        `<music-staff clef="treble" time="4/4">
           <music-voice>
             <music-chord duration="quarter">
               <music-note note="G" octave="4"></music-note>
               <music-note note="B" octave="4"></music-note>
             </music-chord>
           </music-voice>
           <music-voice><music-note note="G" octave="4" duration="quarter"></music-note></music-voice>
         </music-staff>`
      );
      expect(
        await page.evaluate(
          () =>
            document
              .querySelector('music-voice:nth-of-type(2) > music-note')
              ?.shadowRoot?.querySelectorAll('.head').length
        )
      ).toBe(0);
    });
  });
});

test.describe('a tie on a staff of two voices', () => {
  test('moves to its voice’s side when a second voice is there, and back', async ({
    page,
  }) => {
    const half = (pitch: string, attrs = '') =>
      `<music-note note="${pitch}" octave="4" duration="half" ${attrs}></music-note>`;
    await render(
      page,
      `<music-staff clef="treble" time="4/4">
        <music-voice>${half('G', 'tie="start"')}${half(
        'G',
        'tie="end"'
      )}</music-voice>
        <music-voice id="lower">${half('D')}${half('C')}</music-voice>
      </music-staff>`
    );
    // Whether the tie's middle is above its ends.
    const curvesUp = () =>
      page.evaluate(() => {
        const path = document
          .querySelector('music-staff')
          ?.shadowRoot?.querySelector<SVGPathElement>('.connector path');
        if (!path) {
          throw new Error('no tie');
        }
        const at = (t: number) =>
          path.getPointAtLength(path.getTotalLength() * t).y;
        return at(0.5) < at(0);
      });
    expect(await curvesUp()).toBe(true);

    await page.evaluate(() => document.getElementById('lower')?.remove());
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    // Alone, G4's stem points up and the tie goes below.
    expect(await curvesUp()).toBe(false);

    await page.evaluate((lower) => {
      document
        .querySelector('music-staff')
        ?.insertAdjacentHTML('beforeend', lower);
    }, `<music-voice>${half('D')}${half('C')}</music-voice>`);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expect(await curvesUp()).toBe(true);
  });
});

test.describe('cue-sized voice', () => {
  test("toggling a voice's size re-lays its notes, and back", async ({
    page,
  }) => {
    await render(
      page,
      `<music-staff clef="treble" time="2/4">
        <music-voice>
          <music-note note="C" octave="5" duration="eighth"></music-note>
          <music-note note="D" octave="5" duration="eighth"></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note note="E" octave="4" duration="half"></music-note>
        </music-voice>
      </music-staff>`
    );
    const measure = () =>
      page.evaluate(() => {
        const notes = Array.from(
          document.querySelectorAll('music-voice:first-child music-note')
        );
        const staff = document.querySelector('music-staff');
        const beam = staff?.shadowRoot
          ?.querySelector('.beam')
          ?.getBoundingClientRect();
        return {
          heads: notes.map(
            (note) =>
              note.shadowRoot?.querySelector('.head')?.getBoundingClientRect()
                .height ?? 0
          ),
          stem:
            notes[2].shadowRoot?.querySelector('.stem')?.getBoundingClientRect()
              .height ?? 0,
          beam: beam?.height ?? 0,
        };
      });
    const setSize = async (size: string | null) => {
      await page.evaluate((value) => {
        const voice = document.querySelector('music-voice');
        if (value === null) {
          voice?.removeAttribute('size');
        } else {
          voice?.setAttribute('size', value);
        }
      }, size);
      await waitForRedrawCycle(page);
    };

    const full = await measure();
    await setSize('cue');
    const cue = await measure();
    cue.heads.forEach((height, i) =>
      expect(height).toBeLessThan(full.heads[i])
    );
    expect(cue.stem).toBeLessThan(full.stem);
    expect(cue.beam).toBeGreaterThan(0);
    expect(cue.beam).toBeLessThan(full.beam);

    await setSize(null);
    expect(await measure()).toEqual(full);
  });
});
