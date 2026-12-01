import { expect, type Page, test } from '@playwright/test';
import {
  buildComposition,
  resizeHost,
  waitForRedrawCycle,
} from '../../test-fixtures/helpers';
import {
  segmentIntersectsRect,
  sliceConvexPolygon,
} from '../rules/connectorPlacementRules';
import type {
  Note,
  Octave,
  OctaveDisplayMode,
  OctaveShiftAmount,
} from '../types/theory';
import {
  COMMON_ATTRIBUTES,
  MUSIC_COMPOSITION,
  MUSIC_LYRICS,
  MUSIC_MEASURE,
  MUSIC_NOTE,
  MUSIC_REST,
  MUSIC_STAFF,
  MUSIC_STAFF_GUITAR_TAB,
  MUSIC_STAFF_VOCAL,
  MUSIC_TUPLET,
} from '../utils/consts';
import {
  HAIRPIN_BEAM_CLEARANCE_PX,
  OCTAVE_SIGN_BEAM_CLEARANCE_PX,
  SLUR_BEAM_SLICE_WIDTH_PX,
  VERTICAL_OVERFLOW_CLEARANCE_PX,
} from '../utils/notationDimensions';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test.describe(`${MUSIC_COMPOSITION} responsive layout`, () => {
  test('connectors stay attached to their endpoint notes across a resize', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        const noteA = document.createElement(noteTag);
        noteA.setAttribute('note', 'C4');
        noteA.setAttribute('duration', 'quarter');
        noteA.setAttribute('tie', 'start');
        const noteB = document.createElement(noteTag);
        noteB.setAttribute('note', 'C4');
        noteB.setAttribute('duration', 'quarter');
        noteB.setAttribute('tie', 'end');
        const noteC = document.createElement(noteTag);
        noteC.setAttribute('note', 'D4');
        noteC.setAttribute('duration', 'quarter');
        const noteD = document.createElement(noteTag);
        noteD.setAttribute('note', 'E4');
        noteD.setAttribute('duration', 'quarter');
        treble.appendChild(noteA);
        treble.appendChild(noteB);
        treble.appendChild(noteC);
        treble.appendChild(noteD);
        measure.appendChild(treble);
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

    const baseline = await page.evaluate(
      ({ compositionTag, noteTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const overlay = composition.shadowRoot.querySelector(
          '.connectors-overlay'
        );
        if (overlay === null) {
          throw new Error('overlay missing');
        }
        const paths = Array.from(
          overlay.querySelectorAll('path:not(.connector-ink)')
        ) as SVGPathElement[];
        const notes = Array.from(
          composition.querySelectorAll(noteTag)
        ) as HTMLElement[];
        return {
          pathCount: paths.length,
          firstPathBBox:
            paths.length > 0 ? paths[0].getBoundingClientRect() : null,
          startNoteRect: notes[0].getBoundingClientRect(),
          endNoteRect: notes[1].getBoundingClientRect(),
        };
      },
      { compositionTag: MUSIC_COMPOSITION, noteTag: MUSIC_NOTE }
    );

    expect(baseline.pathCount).toBeGreaterThanOrEqual(1);
    expect(baseline.firstPathBBox).not.toBeNull();
    if (baseline.firstPathBBox === null) {
      throw new Error('unreachable');
    }
    const baselineConnectorMidX =
      baseline.firstPathBBox.left + baseline.firstPathBBox.width / 2;
    const baselineNotesMidX =
      (baseline.startNoteRect.left + baseline.endNoteRect.right) / 2;
    expect(Math.abs(baselineConnectorMidX - baselineNotesMidX)).toBeLessThan(
      30
    );

    await resizeHost(page, 500);
    await waitForRedrawCycle(page);

    const afterResize = await page.evaluate(
      ({ compositionTag, noteTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const overlay = composition.shadowRoot.querySelector(
          '.connectors-overlay'
        );
        if (overlay === null) {
          throw new Error('overlay missing');
        }
        const paths = Array.from(
          overlay.querySelectorAll('path:not(.connector-ink)')
        ) as SVGPathElement[];
        const notes = Array.from(
          composition.querySelectorAll(noteTag)
        ) as HTMLElement[];
        return {
          pathCount: paths.length,
          firstPathBBox:
            paths.length > 0 ? paths[0].getBoundingClientRect() : null,
          startNoteRect: notes[0].getBoundingClientRect(),
          endNoteRect: notes[1].getBoundingClientRect(),
        };
      },
      { compositionTag: MUSIC_COMPOSITION, noteTag: MUSIC_NOTE }
    );

    expect(afterResize.pathCount).toBeGreaterThanOrEqual(1);
    expect(afterResize.firstPathBBox).not.toBeNull();
    if (afterResize.firstPathBBox === null) {
      throw new Error('unreachable');
    }
    const afterMidX =
      afterResize.firstPathBBox.left + afterResize.firstPathBBox.width / 2;
    const afterNotesMidX =
      (afterResize.startNoteRect.left + afterResize.endNoteRect.right) / 2;
    expect(Math.abs(afterMidX - afterNotesMidX)).toBeLessThan(30);
    expect(Math.abs(afterMidX - baselineConnectorMidX)).toBeGreaterThan(1);
  });

  test('connectors update count when a tied note pair is added', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        const a = document.createElement(noteTag);
        a.setAttribute('note', 'C4');
        a.setAttribute('duration', 'quarter');
        a.setAttribute('tie', 'start');
        const b = document.createElement(noteTag);
        b.setAttribute('note', 'C4');
        b.setAttribute('duration', 'quarter');
        b.setAttribute('tie', 'end');
        treble.appendChild(a);
        treble.appendChild(b);
        measure.appendChild(treble);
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

    const baseline = await page.evaluate((compositionTag) => {
      const composition = document.querySelector(compositionTag);
      if (composition === null || composition.shadowRoot === null) {
        throw new Error('composition not ready');
      }
      const overlay = composition.shadowRoot.querySelector(
        '.connectors-overlay'
      );
      if (overlay === null) {
        throw new Error('overlay missing');
      }
      return overlay.querySelectorAll('path:not(.connector-ink)').length;
    }, MUSIC_COMPOSITION);
    expect(baseline).toBe(1);

    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const treble = document.querySelector(staffTag);
        if (treble === null) {
          throw new Error('staff missing');
        }
        const c = document.createElement(noteTag);
        c.setAttribute('note', 'D4');
        c.setAttribute('duration', 'quarter');
        c.setAttribute('tie', 'start');
        const d = document.createElement(noteTag);
        d.setAttribute('note', 'D4');
        d.setAttribute('duration', 'quarter');
        d.setAttribute('tie', 'end');
        treble.appendChild(c);
        treble.appendChild(d);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const afterAdd = await page.evaluate((compositionTag) => {
      const composition = document.querySelector(compositionTag);
      if (composition === null || composition.shadowRoot === null) {
        throw new Error('composition not ready');
      }
      const overlay = composition.shadowRoot.querySelector(
        '.connectors-overlay'
      );
      if (overlay === null) {
        throw new Error('overlay missing');
      }
      return overlay.querySelectorAll('path:not(.connector-ink)').length;
    }, MUSIC_COMPOSITION);
    expect(afterAdd).toBeGreaterThan(baseline);

    await resizeHost(page, 500);
    await waitForRedrawCycle(page);

    const afterResize = await page.evaluate((compositionTag) => {
      const composition = document.querySelector(compositionTag);
      if (composition === null || composition.shadowRoot === null) {
        throw new Error('composition not ready');
      }
      const overlay = composition.shadowRoot.querySelector(
        '.connectors-overlay'
      );
      if (overlay === null) {
        throw new Error('overlay missing');
      }
      return overlay.querySelectorAll('path:not(.connector-ink)').length;
    }, MUSIC_COMPOSITION);
    expect(afterResize).toBe(afterAdd);
  });

  test('clef visibility — only first staff in each row shows the clef across resizes', async ({
    page,
  }) => {
    await buildComposition(page, {
      measureCount: 6,
      notesPerMeasure: 4,
      duration: 'quarter',
      hostWidth: 1600,
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const groupByRow = async () =>
      page.evaluate(
        ({ compositionTag, measureTag, staffTag }) => {
          const composition = document.querySelector(compositionTag);
          if (composition === null) {
            throw new Error('composition missing');
          }
          const measures = Array.from(
            composition.querySelectorAll(measureTag)
          ) as HTMLElement[];
          const rows: { top: number; staves: boolean[] }[] = [];
          for (const measure of measures) {
            const top = measure.getBoundingClientRect().top;
            const staff = measure.querySelector(staffTag);
            if (staff === null) {
              throw new Error('staff missing');
            }
            const showDescribe = (staff as unknown as { showDescribe: boolean })
              .showDescribe;
            const existingRow = rows.find((r) => Math.abs(r.top - top) <= 5);
            if (existingRow === undefined) {
              rows.push({ top, staves: [showDescribe] });
            } else {
              existingRow.staves.push(showDescribe);
            }
          }
          return rows.map((r) => r.staves);
        },
        {
          compositionTag: MUSIC_COMPOSITION,
          measureTag: MUSIC_MEASURE,
          staffTag: MUSIC_STAFF,
        }
      );

    const wideRows = await groupByRow();
    expect(wideRows.length).toBeGreaterThanOrEqual(1);
    for (const row of wideRows) {
      expect(row[0]).toBe(true);
      for (let i = 1; i < row.length; i++) {
        expect(row[i]).toBe(false);
      }
    }

    await resizeHost(page, 400);
    await waitForRedrawCycle(page);

    const narrowRows = await groupByRow();
    expect(narrowRows.length).toBeGreaterThanOrEqual(2);
    for (const row of narrowRows) {
      expect(row[0]).toBe(true);
      for (let i = 1; i < row.length; i++) {
        expect(row[i]).toBe(false);
      }
    }
  });

  test('clef visibility round-trips when widening back', async ({ page }) => {
    await buildComposition(page, {
      measureCount: 6,
      notesPerMeasure: 4,
      duration: 'quarter',
      hostWidth: 400,
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    await resizeHost(page, 1600);
    await waitForRedrawCycle(page);

    const rows = await page.evaluate(
      ({ compositionTag, measureTag, staffTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null) {
          throw new Error('composition missing');
        }
        const measures = Array.from(
          composition.querySelectorAll(measureTag)
        ) as HTMLElement[];
        const grouped: { top: number; staves: boolean[] }[] = [];
        for (const measure of measures) {
          const top = measure.getBoundingClientRect().top;
          const staff = measure.querySelector(staffTag);
          if (staff === null) {
            throw new Error('staff missing');
          }
          const showDescribe = (staff as unknown as { showDescribe: boolean })
            .showDescribe;
          const existingRow = grouped.find((r) => Math.abs(r.top - top) <= 5);
          if (existingRow === undefined) {
            grouped.push({ top, staves: [showDescribe] });
          } else {
            existingRow.staves.push(showDescribe);
          }
        }
        return grouped.map((r) => r.staves);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
      }
    );

    for (const row of rows) {
      expect(row[0]).toBe(true);
      for (let i = 1; i < row.length; i++) {
        expect(row[i]).toBe(false);
      }
    }
  });

  test('clef visibility — 3-per-row → 2-per-row puts clef on correct measures (regression)', async ({
    page,
  }) => {
    // 4 empty measures at 900px → flex-basis 300px each → rows [M1,M2,M3] and [M4]
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        for (let i = 0; i < 4; i++) {
          const measure = document.createElement(measureTag);
          const staff = document.createElement(staffTag);
          measure.appendChild(staff);
          composition.appendChild(measure);
        }
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
      }
    );
    await waitForRedrawCycle(page);

    const readShowClefsPerMeasure = () =>
      page.evaluate((measureTag) => {
        const measures = Array.from(
          document.querySelectorAll(measureTag)
        ) as HTMLElement[];
        return measures.map((measure) => {
          const staff = Array.from(measure.children).find(
            (el) =>
              el.nodeName === 'MUSIC-STAFF' ||
              el.nodeName.startsWith('MUSIC-STAFF-')
          );
          return staff
            ? (staff as unknown as { showDescribe: boolean }).showDescribe
            : false;
        });
      }, MUSIC_MEASURE);

    const initial = await readShowClefsPerMeasure();
    expect(initial).toEqual([true, false, false, true]);

    // Resize to 600px → 2 × 300px = 600px fits two measures → rows [M1,M2] and [M3,M4]
    await resizeHost(page, 600);

    const after = await readShowClefsPerMeasure();
    expect(after).toEqual([true, false, true, false]);
  });

  test('empty measures keep their clef flush left and unscaled as they wrap across rows (regression: stale viewBox on note-less resize)', async ({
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
        for (let i = 0; i < 4; i++) {
          const measure = document.createElement(measureTag);
          const staff = document.createElement(staffTag);
          staff.setAttribute('clef', 'treble');
          measure.appendChild(staff);
          composition.appendChild(measure);
        }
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

    const readStaffGeometry = () =>
      page.evaluate((staffTag) => {
        const staves = Array.from(
          document.querySelectorAll(staffTag)
        ) as HTMLElement[];
        return staves.map((staff) => {
          if (staff.shadowRoot === null) {
            throw new Error('staff not ready');
          }
          const transcribeContainer = staff.shadowRoot.querySelector(
            '.transcribe-container'
          ) as SVGSVGElement | null;
          if (transcribeContainer === null) {
            throw new Error('transcribe container missing');
          }
          const containerRect = transcribeContainer.getBoundingClientRect();
          const viewBox = transcribeContainer.viewBox.baseVal;
          const clef = staff.shadowRoot.querySelector(
            '.describe-container .clef'
          );
          const clefRect = clef !== null ? clef.getBoundingClientRect() : null;
          return {
            containerWidth: containerRect.width,
            viewBoxWidth: viewBox.width,
            clefOffsetX:
              clefRect !== null ? clefRect.left - containerRect.left : null,
            clefWidth: clefRect !== null ? clefRect.width : null,
          };
        });
      }, MUSIC_STAFF);

    // At 900px only M1 (row 1) and M4 (alone in row 2, stretched to fill it)
    // show a clef; that's expected — nothing has resized yet.
    const wide = await readStaffGeometry();
    expect(wide).toHaveLength(4);
    for (const staff of wide) {
      expect(staff.viewBoxWidth).toBeCloseTo(staff.containerWidth, 0);
    }

    // Narrow further so every measure wraps onto its own row — each becomes
    // first (and only) in its row, so every staff now shows a clef. M1-M3's
    // actual width shrinks from their original 300px flex-basis share, and
    // M4's shrinks from the full 900px it was stretched to fill.
    await resizeHost(page, 250);

    const narrow = await readStaffGeometry();
    expect(narrow).toHaveLength(4);
    for (const staff of narrow) {
      expect(staff.viewBoxWidth).toBeCloseTo(staff.containerWidth, 0);
      expect(staff.clefOffsetX).not.toBeNull();
      expect(staff.clefWidth).not.toBeNull();
    }

    // With viewBox tracking the container 1:1, the clef's fixed pixel
    // offset (CLEF_X_OFFSET) renders unscaled — every staff should show the
    // same left offset and the same glyph width, whichever row it wrapped to.
    const offsets = narrow.map((s) => s.clefOffsetX as number);
    const widths = narrow.map((s) => s.clefWidth as number);
    for (let i = 1; i < offsets.length; i++) {
      expect(Math.abs(offsets[i] - offsets[0])).toBeLessThan(1);
      expect(Math.abs(widths[i] - widths[0])).toBeLessThan(1);
    }
  });

  test('key signature and clef visibility — only first staff in each row shows both, across resizes', async ({
    page,
  }) => {
    await page.evaluate(
      ({
        compositionTag,
        measureTag,
        staffTag,
        noteTag,
        keySigAttr,
        modeAttr,
      }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '1600px';
        const composition = document.createElement(compositionTag);
        composition.setAttribute(keySigAttr, 'D');
        composition.setAttribute(modeAttr, 'major');
        for (let i = 0; i < 6; i++) {
          const measure = document.createElement(measureTag);
          const staff = document.createElement(staffTag);
          for (let j = 0; j < 4; j++) {
            const note = document.createElement(noteTag);
            note.setAttribute('note', 'D4');
            note.setAttribute('duration', 'quarter');
            staff.appendChild(note);
          }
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
        keySigAttr: COMMON_ATTRIBUTES.KEY_SIG,
        modeAttr: COMMON_ATTRIBUTES.MODE,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const groupByRow = async () =>
      page.evaluate(
        ({ compositionTag, measureTag, staffTag }) => {
          const composition = document.querySelector(compositionTag);
          if (composition === null) {
            throw new Error('composition missing');
          }
          const measures = Array.from(
            composition.querySelectorAll(measureTag)
          ) as HTMLElement[];
          const rows: {
            top: number;
            staves: boolean[];
            keySigVisible: boolean[];
          }[] = [];
          for (const measure of measures) {
            const top = measure.getBoundingClientRect().top;
            const staff = measure.querySelector(staffTag);
            if (staff === null) {
              throw new Error('staff missing');
            }
            const showDescribe = (staff as unknown as { showDescribe: boolean })
              .showDescribe;
            const keySigEl = staff.shadowRoot?.querySelector('.key-signature');
            const keySigHasContent =
              keySigEl !== null &&
              keySigEl !== undefined &&
              keySigEl.childElementCount > 0;
            const existingRow = rows.find((r) => Math.abs(r.top - top) <= 5);
            if (existingRow === undefined) {
              rows.push({
                top,
                staves: [showDescribe],
                keySigVisible: [keySigHasContent],
              });
            } else {
              existingRow.staves.push(showDescribe);
              existingRow.keySigVisible.push(keySigHasContent);
            }
          }
          return rows.map((r) => ({
            staves: r.staves,
            keySigVisible: r.keySigVisible,
          }));
        },
        {
          compositionTag: MUSIC_COMPOSITION,
          measureTag: MUSIC_MEASURE,
          staffTag: MUSIC_STAFF,
        }
      );

    const wideRows = await groupByRow();
    expect(wideRows.length).toBeGreaterThanOrEqual(1);
    for (const row of wideRows) {
      expect(row.staves[0]).toBe(true);
      expect(row.keySigVisible[0]).toBe(true);
      for (let i = 1; i < row.staves.length; i++) {
        expect(row.staves[i]).toBe(false);
        expect(row.keySigVisible[i]).toBe(false);
      }
    }

    await resizeHost(page, 400);
    await waitForRedrawCycle(page);

    const narrowRows = await groupByRow();
    expect(narrowRows.length).toBeGreaterThanOrEqual(2);
    for (const row of narrowRows) {
      expect(row.staves[0]).toBe(true);
      expect(row.keySigVisible[0]).toBe(true);
      for (let i = 1; i < row.staves.length; i++) {
        expect(row.staves[i]).toBe(false);
        expect(row.keySigVisible[i]).toBe(false);
      }
    }
  });

  async function buildTwoMeasureClefChange(
    page: import('@playwright/test').Page,
    hostWidth: number
  ): Promise<void> {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, hostWidth }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = `${hostWidth}px`;

        const composition = document.createElement(compositionTag);

        const m1 = document.createElement(measureTag);
        const m1Staff = document.createElement(staffTag);
        m1Staff.setAttribute('clef', 'treble');
        const m1Note = document.createElement(noteTag);
        m1Note.setAttribute('note', 'C');
        m1Note.setAttribute('octave', '5');
        m1Note.setAttribute('duration', 'whole');
        m1Staff.appendChild(m1Note);
        m1.appendChild(m1Staff);

        const m2 = document.createElement(measureTag);
        const m2Staff = document.createElement(staffTag);
        m2Staff.setAttribute('clef', 'bass');
        const m2Note = document.createElement(noteTag);
        m2Note.setAttribute('note', 'C');
        m2Note.setAttribute('octave', '3');
        m2Note.setAttribute('duration', 'whole');
        m2Staff.appendChild(m2Note);
        m2.appendChild(m2Staff);

        composition.appendChild(m1);
        composition.appendChild(m2);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        hostWidth,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  test('mid-row measure-boundary clef change: second measure shows its clef even though not first-in-row, and no courtesy clef is drawn', async ({
    page,
  }) => {
    // Wide enough that both measures land on the same row.
    await buildTwoMeasureClefChange(page, 900);

    const result = await page.evaluate(
      ({ measureTag, courtesySelector }) => {
        const measures = Array.from(
          document.querySelectorAll(measureTag)
        ) as HTMLElement[];
        const tops = measures.map((m) =>
          Math.round(m.getBoundingClientRect().top)
        );
        const staves = measures.map(
          (m) =>
            Array.from(m.children).find(
              (el) =>
                el.nodeName === 'MUSIC-STAFF' ||
                el.nodeName.startsWith('MUSIC-STAFF-')
            ) as unknown as
              | (HTMLElement & { clefChangeAtBoundary: boolean })
              | undefined
        );
        return {
          sameRow: Math.abs(tops[1] - tops[0]) <= 5,
          secondClefChangeAtBoundary: staves[1]?.clefChangeAtBoundary ?? null,
          courtesyGlyphCount:
            staves[0]?.shadowRoot?.querySelectorAll(courtesySelector).length ??
            -1,
        };
      },
      { measureTag: MUSIC_MEASURE, courtesySelector: '.courtesy-clef' }
    );

    expect(result.sameRow).toBe(true);
    expect(result.secondClefChangeAtBoundary).toBe(true);
    expect(result.courtesyGlyphCount).toBe(0);
  });

  test('a genuine clef boundary settles instead of perpetually rescheduling redraws (regression: reset-then-set two-pass assignment)', async ({
    page,
  }) => {
    await buildTwoMeasureClefChange(page, 900);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const staffNotesPositionedCount = await page.evaluate(async () => {
      let count = 0;
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.addEventListener('staff-notes-positioned', () => {
        count++;
      });

      await new Promise<void>((resolve) => {
        let frame = 0;
        const tick = () => {
          frame++;
          if (frame >= 10) {
            resolve();
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

      return count;
    });

    expect(staffNotesPositionedCount).toBe(0);
  });

  test('row-wrap clef change: outgoing staff gets a courtesy clef and incoming staff shows its clef despite not being first-in-row by default', async ({
    page,
  }) => {
    // Narrower than 2 measures' combined 100px CSS min-width, forcing each
    // measure onto its own row.
    await buildTwoMeasureClefChange(page, 150);

    const result = await page.evaluate(
      ({ measureTag, courtesySelector }) => {
        const measures = Array.from(
          document.querySelectorAll(measureTag)
        ) as HTMLElement[];
        const tops = measures.map((m) =>
          Math.round(m.getBoundingClientRect().top)
        );
        const staves = measures.map(
          (m) =>
            Array.from(m.children).find(
              (el) =>
                el.nodeName === 'MUSIC-STAFF' ||
                el.nodeName.startsWith('MUSIC-STAFF-')
            ) as unknown as
              | (HTMLElement & { clefChangeAtBoundary: boolean })
              | undefined
        );
        const courtesy = Array.from(
          staves[0]?.shadowRoot?.querySelectorAll(courtesySelector) ?? []
        );
        return {
          differentRows: Math.abs(tops[1] - tops[0]) > 5,
          secondClefChangeAtBoundary: staves[1]?.clefChangeAtBoundary ?? null,
          courtesyGlyphCount: courtesy.length,
          // Bass and treble clef SVGs have distinct viewBox dimensions
          // (createBassClefSvg vs createTrebleClefSvg) — used below to
          // confirm the courtesy glyph previews the UPCOMING (bass) clef,
          // not a repeat of the outgoing (treble) one.
          courtesyGlyphHtml: courtesy.map((glyph) => glyph.innerHTML).join(''),
        };
      },
      { measureTag: MUSIC_MEASURE, courtesySelector: '.courtesy-clef' }
    );

    expect(result.differentRows).toBe(true);
    // Second measure is first-in-its-row anyway, so this flag doesn't change
    // its visibility here — but it must still be set consistently.
    expect(result.secondClefChangeAtBoundary).toBe(true);
    expect(result.courtesyGlyphCount).toBe(1);
    // The courtesy clef must preview the incoming (bass) clef, not repeat
    // the outgoing (treble) one — this is the entire point of a courtesy
    // clef. Bass and treble clef glyphs have distinct SVG viewBox dimensions.
    expect(result.courtesyGlyphHtml).toContain('744.09');
    expect(result.courtesyGlyphHtml).not.toContain('165.4 496.2');
  });

  async function buildTimeSignatureComposition(
    page: import('@playwright/test').Page,
    measureTimes: (string | null)[],
    options?: { includeGuitarTab?: boolean }
  ): Promise<void> {
    await page.evaluate(
      ({
        compositionTag,
        measureTag,
        staffTag,
        guitarTabTag,
        noteTag,
        measureTimes,
        includeGuitarTab,
      }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';

        const composition = document.createElement(compositionTag);

        measureTimes.forEach((time) => {
          const measure = document.createElement(measureTag);

          const staff = document.createElement(staffTag);
          staff.setAttribute('clef', 'treble');
          if (time !== null) {
            staff.setAttribute('time', time);
          }
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'C');
          note.setAttribute('octave', '5');
          note.setAttribute('duration', 'whole');
          staff.appendChild(note);
          measure.appendChild(staff);

          if (includeGuitarTab) {
            const tabStaff = document.createElement(guitarTabTag);
            const tabNote = document.createElement(noteTag);
            tabNote.setAttribute('note', 'C');
            tabNote.setAttribute('octave', '4');
            tabNote.setAttribute('duration', 'whole');
            tabStaff.appendChild(tabNote);
            measure.appendChild(tabStaff);
          }

          composition.appendChild(measure);
        });

        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        guitarTabTag: MUSIC_STAFF_GUITAR_TAB,
        noteTag: MUSIC_NOTE,
        measureTimes,
        includeGuitarTab: options?.includeGuitarTab ?? false,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  async function getTimeSignatureVisibilityPerMeasure(
    page: import('@playwright/test').Page
  ): Promise<boolean[]> {
    return page.evaluate((measureTag) => {
      const measures = Array.from(
        document.querySelectorAll(measureTag)
      ) as HTMLElement[];
      return measures.map((m) => {
        const staff = Array.from(m.children).find(
          (el) => el.nodeName === 'MUSIC-STAFF'
        );
        const timeSig = staff?.shadowRoot?.querySelector('.time-signature');
        return timeSig !== null && timeSig !== undefined;
      });
    }, MUSIC_MEASURE);
  }

  async function getTimeSignatureTextPerMeasure(
    page: import('@playwright/test').Page
  ): Promise<(string | null)[]> {
    return page.evaluate((measureTag) => {
      const measures = Array.from(
        document.querySelectorAll(measureTag)
      ) as HTMLElement[];
      return measures.map((m) => {
        const staff = Array.from(m.children).find(
          (el) => el.nodeName === 'MUSIC-STAFF'
        );
        return (
          staff?.shadowRoot?.querySelector('.time-signature')?.textContent ??
          null
        );
      });
    }, MUSIC_MEASURE);
  }

  test('time signature only renders on the first measure when the time signature never changes', async ({
    page,
  }) => {
    await buildTimeSignatureComposition(page, ['4/4', '4/4', '4/4']);

    const visibility = await getTimeSignatureVisibilityPerMeasure(page);

    expect(visibility).toEqual([true, false, false]);
  });

  test('time signature renders again on a measure that changes it mid-composition', async ({
    page,
  }) => {
    await buildTimeSignatureComposition(page, ['4/4', '4/4', '3/4']);

    const visibility = await getTimeSignatureVisibilityPerMeasure(page);

    expect(visibility).toEqual([true, false, true]);
  });

  test('time signature renders again when a measure redefines the original signature after a change', async ({
    page,
  }) => {
    await buildTimeSignatureComposition(page, ['4/4', '3/4', '4/4']);

    const visibility = await getTimeSignatureVisibilityPerMeasure(page);

    expect(visibility).toEqual([true, true, true]);
  });

  test('time signature continuity check compares a guitar tab staff pair without throwing and does not disturb the classical staff pair', async ({
    page,
  }) => {
    await buildTimeSignatureComposition(page, ['4/4', '3/4', '4/4'], {
      includeGuitarTab: true,
    });

    const visibility = await getTimeSignatureVisibilityPerMeasure(page);

    expect(visibility).toEqual([true, true, true]);

    const timeChangeAtBoundaryPerMeasure = await page.evaluate((measureTag) => {
      const measures = Array.from(
        document.querySelectorAll(measureTag)
      ) as HTMLElement[];
      return measures.map((m) => {
        const staff = Array.from(m.children).find(
          (el) => el.nodeName === 'MUSIC-STAFF'
        ) as unknown as { timeChangeAtBoundary: boolean } | undefined;
        return staff?.timeChangeAtBoundary ?? null;
      });
    }, MUSIC_MEASURE);

    // Mirrors `visibility` above: the flag drives the glyph, so it should be
    // false on the first measure (visibility comes from "first measure",
    // not the boundary flag) and true on every later measure whose time
    // differs from its predecessor.
    expect(timeChangeAtBoundaryPerMeasure).toEqual([false, true, true]);
  });

  test('time signature reappears (with the new meter) after measure 1 is replaced by a fresh node (rebar remount)', async ({
    page,
  }) => {
    await buildTimeSignatureComposition(page, ['4/4', '4/4']);
    expect(await getTimeSignatureTextPerMeasure(page)).toEqual(['44', null]);

    // Replace measure 1 with a brand-new node carrying a *different* meter —
    // what a rebar does. Its staff connects before the composition's
    // MutationObserver writes `number`, so the "first measure" glyph only
    // survives if that decision is made from live DOM position, not `number`.
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const composition = document.querySelector(compositionTag);
        const oldFirst = composition?.querySelector(measureTag);
        if (composition == null || oldFirst == null) {
          throw new Error('composition/measure missing');
        }
        const measure = document.createElement(measureTag);
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        staff.setAttribute('time', '3/4');
        const note = document.createElement(noteTag);
        note.setAttribute('note', 'C');
        note.setAttribute('octave', '5');
        note.setAttribute('duration', 'half');
        staff.appendChild(note);
        measure.appendChild(staff);
        composition.replaceChild(measure, oldFirst);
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

    // Measure 1 shows the remounted meter (3/4); measure 2 now shows 4/4 as a
    // real mid-piece change at the barline.
    expect(await getTimeSignatureTextPerMeasure(page)).toEqual(['34', '44']);
  });

  test('grand-staff first measure keeps its time signature through a multi-measure remount', async ({
    page,
  }) => {
    // A grand staff in each measure, several remounted at once (as a rebar
    // to 1/4 does).
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, clefs, times }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const composition = document.createElement(compositionTag);
        times.forEach((time) => {
          const measure = document.createElement(measureTag);
          clefs.forEach((clef) => {
            const staff = document.createElement(staffTag);
            staff.setAttribute('clef', clef);
            staff.setAttribute('time', time);
            const note = document.createElement(noteTag);
            note.setAttribute('note', 'C');
            note.setAttribute('octave', '4');
            note.setAttribute('duration', 'whole');
            staff.appendChild(note);
            measure.appendChild(staff);
          });
          composition.appendChild(measure);
        });
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        clefs: ['treble', 'bass'],
        times: ['4/4'],
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    // Replace the one measure and append two more fresh 1/4 measures in one
    // commit (3 measures, uniform meter).
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, clefs }) => {
        const composition = document.querySelector(compositionTag);
        const oldFirst = composition?.querySelector(measureTag);
        if (composition == null || oldFirst == null) {
          throw new Error('composition/measure missing');
        }
        const makeMeasure = () => {
          const measure = document.createElement(measureTag);
          clefs.forEach((clef) => {
            const staff = document.createElement(staffTag);
            staff.setAttribute('clef', clef);
            staff.setAttribute('time', '1/4');
            const note = document.createElement(noteTag);
            note.setAttribute('note', 'C');
            note.setAttribute('octave', '4');
            note.setAttribute('duration', 'quarter');
            staff.appendChild(note);
            measure.appendChild(staff);
          });
          return measure;
        };
        composition.replaceChild(makeMeasure(), oldFirst);
        composition.appendChild(makeMeasure());
        composition.appendChild(makeMeasure());
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        clefs: ['treble', 'bass'],
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const perMeasure = await page.evaluate((measureTag) => {
      return Array.from(document.querySelectorAll(measureTag)).map((m) =>
        Array.from(m.children)
          .filter((el) => el.nodeName === 'MUSIC-STAFF')
          .map(
            (s) =>
              s.shadowRoot?.querySelector('.time-signature')?.textContent ??
              null
          )
      );
    }, MUSIC_MEASURE);

    expect(perMeasure).toEqual([
      ['14', '14'],
      [null, null],
      [null, null],
    ]);
  });

  test('after a full remount that wraps to a second row: clef + key sig repeat per row, time signature stays on measure 1 only', async ({
    page,
  }) => {
    // Build one wide row (D major so the key signature has visible content).
    await page.evaluate(
      ({
        compositionTag,
        measureTag,
        staffTag,
        noteTag,
        keySigAttr,
        modeAttr,
      }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        // Narrow enough that the remounted 6 measures below wrap; kept constant
        // for the whole test so no host resize is involved.
        host.style.width = '640px';
        const composition = document.createElement(compositionTag);
        composition.setAttribute(keySigAttr, 'D');
        composition.setAttribute(modeAttr, 'major');
        for (let m = 0; m < 2; m++) {
          const measure = document.createElement(measureTag);
          const staff = document.createElement(staffTag);
          staff.setAttribute('clef', 'treble');
          for (let n = 0; n < 4; n++) {
            const note = document.createElement(noteTag);
            note.setAttribute('note', 'D4');
            note.setAttribute('duration', 'quarter');
            staff.appendChild(note);
          }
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
        keySigAttr: COMMON_ATTRIBUTES.KEY_SIG,
        modeAttr: COMMON_ATTRIBUTES.MODE,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    // Full remount (what a rebar does): drop every measure and add fresh ones.
    // 6 measures at 640px wrap to a second row on their own — no host resize.
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition == null) {
          throw new Error('composition missing');
        }
        composition.querySelectorAll(measureTag).forEach((m) => m.remove());
        for (let m = 0; m < 6; m++) {
          const measure = document.createElement(measureTag);
          const staff = document.createElement(staffTag);
          staff.setAttribute('clef', 'treble');
          for (let n = 0; n < 4; n++) {
            const note = document.createElement(noteTag);
            note.setAttribute('note', 'D4');
            note.setAttribute('duration', 'quarter');
            staff.appendChild(note);
          }
          measure.appendChild(staff);
          composition.appendChild(measure);
        }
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

    const rows = await page.evaluate(
      ({ compositionTag, measureTag, staffTag }) => {
        const measures = Array.from(
          document
            .querySelector(compositionTag)
            ?.querySelectorAll(measureTag) ?? []
        ) as HTMLElement[];
        const grouped: {
          top: number;
          cells: { clef: boolean; keySig: boolean; timeSig: boolean }[];
        }[] = [];
        for (const measure of measures) {
          const top = Math.round(measure.getBoundingClientRect().top);
          const staff = measure.querySelector(staffTag);
          const describe = staff?.shadowRoot?.querySelector(
            '.describe-container'
          );
          const cell = {
            clef: describe?.querySelector('svg.clef') != null,
            keySig:
              (describe?.querySelector('.key-signature')?.childElementCount ??
                0) > 0,
            timeSig: describe?.querySelector('.time-signature') != null,
          };
          const row = grouped.find((r) => Math.abs(r.top - top) <= 5);
          if (row === undefined) {
            grouped.push({ top, cells: [cell] });
          } else {
            row.cells.push(cell);
          }
        }
        return grouped.map((r) => r.cells);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
      }
    );

    expect(rows.length).toBeGreaterThanOrEqual(2);
    rows.forEach((row, rowIndex) => {
      // Clef + key signature repeat on the first measure of every row.
      expect(row[0].clef).toBe(true);
      expect(row[0].keySig).toBe(true);
      for (let i = 1; i < row.length; i++) {
        expect(row[i].clef).toBe(false);
        expect(row[i].keySig).toBe(false);
      }
      // Time signature only on the very first measure of the piece — never
      // repeated per row.
      row.forEach((cell, colIndex) => {
        expect(cell.timeSig).toBe(rowIndex === 0 && colIndex === 0);
      });
    });
  });

  test('all measures share the same row when composition is inside a flex justify-center container (regression for 1-measure-per-row bug)', async ({
    page,
  }) => {
    // Like MusicScore.tsx: 3 measures in a flex justify-center parent with no
    // width on the composition, which must still fill the parent
    // (:host { width: 100% }). max-width is raised so the test doesn't depend
    // on the natural-width formula.
    await page.evaluate(
      ({
        compositionTag,
        measureTag,
        staffTag,
        staffVocalTag,
        noteTag,
        lyricsTag,
        keySigAttr,
        modeAttr,
        timeSigAttr,
      }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '1200px';
        host.style.display = 'flex';
        host.style.justifyContent = 'center';

        const composition = document.createElement(compositionTag);
        composition.setAttribute(keySigAttr, 'D');
        composition.setAttribute(modeAttr, 'major');
        composition.setAttribute(timeSigAttr, '4/4');
        composition.setAttribute('max-width', '1200');

        // Measure 1: treble (4 quarter notes) + bass (1 note)
        const m1 = document.createElement(measureTag);
        const m1Treble = document.createElement(staffTag);
        m1Treble.setAttribute('clef', 'treble');
        for (const v of ['C4', 'D4', 'E4', 'F4']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', v);
          note.setAttribute('duration', 'quarter');
          m1Treble.appendChild(note);
        }
        const m1Bass = document.createElement(staffTag);
        m1Bass.setAttribute('clef', 'bass');
        const m1BassNote = document.createElement(noteTag);
        m1BassNote.setAttribute('note', 'A');
        m1BassNote.setAttribute('duration', 'quarter');
        m1Bass.appendChild(m1BassNote);
        m1.appendChild(m1Treble);
        m1.appendChild(m1Bass);

        // Measure 2: treble (2 notes) + bass (2 notes) + vocal with 2 lyric verses
        const m2 = document.createElement(measureTag);
        const m2Treble = document.createElement(staffTag);
        m2Treble.setAttribute('clef', 'treble');
        for (const v of ['A', 'D']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', v);
          note.setAttribute('duration', 'eighth');
          m2Treble.appendChild(note);
        }
        const m2Bass = document.createElement(staffTag);
        m2Bass.setAttribute('clef', 'bass');
        for (const v of ['A', 'A']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', v);
          note.setAttribute('duration', 'quarter');
          m2Bass.appendChild(note);
        }
        const m2Vocal = document.createElement(staffVocalTag);
        m2Vocal.setAttribute('voice', 'soprano');
        const vocalValues = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'A5'];
        const vocalDurations = [
          'eighth',
          'eighth',
          'eighth',
          'eighth',
          'eighth',
          'eighth',
          'quarter',
        ];
        for (let i = 0; i < vocalValues.length; i++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', vocalValues[i]);
          note.setAttribute('duration', vocalDurations[i]);
          m2Vocal.appendChild(note);
        }
        const lyrics1 = document.createElement(lyricsTag);
        lyrics1.setAttribute('verse', '1');
        lyrics1.textContent = 'Hap-py birth-day to_ you you_';
        const lyrics2 = document.createElement(lyricsTag);
        lyrics2.setAttribute('verse', '2');
        lyrics2.textContent = 'Hap-py birth-day dear_ friend friend_';
        m2Vocal.appendChild(lyrics1);
        m2Vocal.appendChild(lyrics2);
        m2.appendChild(m2Treble);
        m2.appendChild(m2Bass);
        m2.appendChild(m2Vocal);

        // Measure 3: treble (4 quarter notes) + bass (1 note)
        const m3 = document.createElement(measureTag);
        const m3Treble = document.createElement(staffTag);
        m3Treble.setAttribute('clef', 'treble');
        for (const v of ['A', 'A', 'A', 'A']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', v);
          note.setAttribute('duration', 'quarter');
          m3Treble.appendChild(note);
        }
        const m3Bass = document.createElement(staffTag);
        m3Bass.setAttribute('clef', 'bass');
        const m3BassNote = document.createElement(noteTag);
        m3BassNote.setAttribute('note', 'A');
        m3BassNote.setAttribute('duration', 'quarter');
        m3Bass.appendChild(m3BassNote);
        m3.appendChild(m3Treble);
        m3.appendChild(m3Bass);

        composition.appendChild(m1);
        composition.appendChild(m2);
        composition.appendChild(m3);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        staffVocalTag: MUSIC_STAFF_VOCAL,
        noteTag: MUSIC_NOTE,
        lyricsTag: MUSIC_LYRICS,
        keySigAttr: COMMON_ATTRIBUTES.KEY_SIG,
        modeAttr: COMMON_ATTRIBUTES.MODE,
        timeSigAttr: COMMON_ATTRIBUTES.TIME,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const measureTops = await page.evaluate((measureTag) => {
      const measures = Array.from(
        document.querySelectorAll(measureTag)
      ) as HTMLElement[];
      return measures.map((m) => Math.round(m.getBoundingClientRect().top));
    }, MUSIC_MEASURE);

    expect(measureTops).toHaveLength(3);
    // Combined natural width across all measures fits under the 1200px cap,
    // so all three should land on the same row.
    const [top0, top1, top2] = measureTops;
    expect(Math.abs(top1 - top0)).toBeLessThanOrEqual(5);
    expect(Math.abs(top2 - top0)).toBeLessThanOrEqual(5);

    // Shrink the host so measures must reflow to multiple rows — well below
    // the combined natural width, so at least the last measure must wrap.
    await resizeHost(page, 500);
    await waitForRedrawCycle(page);

    const topsAfterShrink = await page.evaluate((measureTag) => {
      const measures = Array.from(
        document.querySelectorAll(measureTag)
      ) as HTMLElement[];
      return measures.map((m) => Math.round(m.getBoundingClientRect().top));
    }, MUSIC_MEASURE);

    expect(topsAfterShrink).toHaveLength(3);
    // The last measure must have wrapped below the first measure.
    expect(topsAfterShrink[2]).toBeGreaterThan(topsAfterShrink[0] + 5);
  });

  test('#scheduleRedraw debounces a burst of resizes into one redraw', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);
        const treble = document.createElement(staffTag);
        const a = document.createElement(noteTag);
        a.setAttribute('note', 'C4');
        a.setAttribute('duration', 'quarter');
        a.setAttribute('tie', 'start');
        const b = document.createElement(noteTag);
        b.setAttribute('note', 'C4');
        b.setAttribute('duration', 'quarter');
        b.setAttribute('tie', 'end');
        treble.appendChild(a);
        treble.appendChild(b);
        measure.appendChild(treble);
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

    const mutationCount = await page.evaluate(async (compositionTag) => {
      const composition = document.querySelector(compositionTag);
      if (composition === null || composition.shadowRoot === null) {
        throw new Error('composition not ready');
      }
      const overlay = composition.shadowRoot.querySelector(
        '.connectors-overlay'
      );
      if (overlay === null) {
        throw new Error('overlay missing');
      }
      let mutations = 0;
      const observer = new MutationObserver((records) => {
        mutations += records.length;
      });
      observer.observe(overlay, { childList: true });

      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      const widths = [780, 760, 740, 720, 700];
      for (const w of widths) {
        host.style.width = `${w}px`;
      }

      await new Promise<void>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => queueMicrotask(() => resolve()))
        )
      );
      observer.disconnect();
      return mutations;
    }, MUSIC_COMPOSITION);

    expect(mutationCount).toBeLessThanOrEqual(4);
  });

  test('cross measure ties — single connector arcs above on same row then splits into two segments on cross-row after resize', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '1200px';

        const composition = document.createElement(compositionTag);

        // Measure 1: C5 E5 G5 filler + C5 quarter tie=start
        const measure1 = document.createElement(measureTag);
        const staff1 = document.createElement(staffTag);
        for (const [note, octave] of [
          ['C', '5'],
          ['E', '5'],
          ['G', '5'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff1.appendChild(n);
        }
        const tieStart = document.createElement(noteTag);
        tieStart.setAttribute('note', 'C');
        tieStart.setAttribute('octave', '5');
        tieStart.setAttribute('duration', 'quarter');
        tieStart.setAttribute('tie', 'start');
        staff1.appendChild(tieStart);
        measure1.appendChild(staff1);

        // Measure 2: C5 half tie=end + E5 G5 filler
        const measure2 = document.createElement(measureTag);
        const staff2 = document.createElement(staffTag);
        const tieEnd = document.createElement(noteTag);
        tieEnd.setAttribute('note', 'C');
        tieEnd.setAttribute('octave', '5');
        tieEnd.setAttribute('duration', 'half');
        tieEnd.setAttribute('tie', 'end');
        staff2.appendChild(tieEnd);
        for (const [note, octave] of [
          ['E', '5'],
          ['G', '5'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff2.appendChild(n);
        }
        measure2.appendChild(staff2);

        composition.appendChild(measure1);
        composition.appendChild(measure2);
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

    // --- Phase 1: same row ---
    const sameRow = await page.evaluate(
      ({ compositionTag, noteTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const overlay = composition.shadowRoot.querySelector(
          '.connectors-overlay'
        );
        // Path coordinates are relative to .composition-wrapper (the rootRect used
        // in buildConnectorSvgs), not the composition element itself.
        const wrapper = composition.shadowRoot.querySelector(
          '.composition-wrapper'
        );
        if (overlay === null || wrapper === null) {
          throw new Error('overlay or wrapper missing');
        }
        const wrapperRect = wrapper.getBoundingClientRect();
        const paths = Array.from(
          overlay.querySelectorAll('path:not(.connector-ink)')
        ) as SVGPathElement[];
        const notes = Array.from(
          composition.querySelectorAll(noteTag)
        ) as HTMLElement[];

        // notes[3] = tie-start (4th note), notes[4] = tie-end (5th note)
        const startNoteRect = notes[3].getBoundingClientRect();
        const endNoteRect = notes[4].getBoundingClientRect();
        const startNoteCenterX =
          startNoteRect.left - wrapperRect.left + startNoteRect.width / 2;
        const endNoteCenterX =
          endNoteRect.left - wrapperRect.left + endNoteRect.width / 2;

        const d = paths[0]?.getAttribute('d') ?? '';
        const mMatch = d.match(/^M (\S+) (\S+)/);
        const qMatch = d.match(/Q (\S+) (\S+) (\S+) (\S+)$/);

        return {
          pathCount: paths.length,
          fromX: Number(mMatch?.[1] ?? '0'),
          fromY: Number(mMatch?.[2] ?? '0'),
          cx: Number(qMatch?.[1] ?? '0'),
          cy: Number(qMatch?.[2] ?? '0'),
          toX: Number(qMatch?.[3] ?? '0'),
          toY: Number(qMatch?.[4] ?? '0'),
          startNoteCenterX,
          endNoteCenterX,
        };
      },
      { compositionTag: MUSIC_COMPOSITION, noteTag: MUSIC_NOTE }
    );

    // One connector — both notes are on the same row
    expect(sameRow.pathCount).toBe(1);

    // Connector x-range spans from near the start note to near the end note
    expect(Math.abs(sameRow.fromX - sameRow.startNoteCenterX)).toBeLessThan(20);
    expect(Math.abs(sameRow.toX - sameRow.endNoteCenterX)).toBeLessThan(20);

    // C5 is above the staff middle line → stem-down → tie must arc ABOVE the notehead
    expect(sameRow.cy).toBeLessThan(sameRow.fromY);
    expect(sameRow.cy).toBeLessThan(sameRow.toY);

    // --- Phase 2: cross-row after resize ---
    await resizeHost(page, 200);
    await waitForRedrawCycle(page);

    const crossRow = await page.evaluate(
      ({ compositionTag, noteTag, staffTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const overlay = composition.shadowRoot.querySelector(
          '.connectors-overlay'
        );
        if (overlay === null) {
          throw new Error('overlay missing');
        }
        const paths = Array.from(
          overlay.querySelectorAll('path:not(.connector-ink)')
        ) as SVGPathElement[];

        const parseSegment = (d: string) => {
          const mMatch = d.match(/^M (\S+) (\S+)/);
          const qMatch = d.match(/Q (\S+) (\S+) (\S+) (\S+)$/);
          return {
            fromX: Number(mMatch?.[1] ?? '0'),
            fromY: Number(mMatch?.[2] ?? '0'),
            cx: Number(qMatch?.[1] ?? '0'),
            cy: Number(qMatch?.[2] ?? '0'),
            toX: Number(qMatch?.[3] ?? '0'),
            toY: Number(qMatch?.[4] ?? '0'),
          };
        };

        const wrapper = composition.shadowRoot.querySelector(
          '.composition-wrapper'
        );
        const endNote = composition.querySelectorAll(noteTag)[4];
        const endDescribe = endNote
          .closest(staffTag)
          ?.shadowRoot?.querySelector('.describe-container');
        if (wrapper === null || !endDescribe) {
          throw new Error('wrapper or end staff missing');
        }
        const wrapperLeft = wrapper.getBoundingClientRect().left;

        return {
          pathCount: paths.length,
          first: parseSegment(paths[0]?.getAttribute('d') ?? ''),
          second: parseSegment(paths[1]?.getAttribute('d') ?? ''),
          endDescribeRight:
            endDescribe.getBoundingClientRect().right - wrapperLeft,
          endNoteLeft: endNote.getBoundingClientRect().left - wrapperLeft,
        };
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        noteTag: MUSIC_NOTE,
        staffTag: MUSIC_STAFF,
      }
    );

    // Cross-row produces two path segments
    expect(crossRow.pathCount).toBe(2);

    // First segment: runs from the start-note anchor to the row-right edge
    expect(crossRow.first.toX).toBeGreaterThan(crossRow.first.fromX);

    // Second segment: starts after its own row's clef, not the first row's
    // clef and time signature, and before the end note
    expect(crossRow.second.fromX).toBeGreaterThan(crossRow.endDescribeRight);
    expect(crossRow.second.fromX).toBeLessThan(crossRow.endNoteLeft);

    // Both segments arc above (cy < fromY) — C5 is stem-down
    expect(crossRow.first.cy).toBeLessThan(crossRow.first.fromY);
    expect(crossRow.second.cy).toBeLessThan(crossRow.second.fromY);
  });

  test('cross-measure hairpin on the same row renders as a single segment', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '1200px';

        const composition = document.createElement(compositionTag);

        const measure1 = document.createElement(measureTag);
        const staff1 = document.createElement(staffTag);
        for (const [note, octave] of [
          ['C', '5'],
          ['D', '5'],
          ['E', '5'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff1.appendChild(n);
        }
        const crescendoStart = document.createElement(noteTag);
        crescendoStart.setAttribute('note', 'F');
        crescendoStart.setAttribute('octave', '5');
        crescendoStart.setAttribute('duration', 'quarter');
        crescendoStart.setAttribute('crescendo', 'start');
        staff1.appendChild(crescendoStart);
        measure1.appendChild(staff1);

        const measure2 = document.createElement(measureTag);
        const staff2 = document.createElement(staffTag);
        const crescendoEnd = document.createElement(noteTag);
        crescendoEnd.setAttribute('note', 'G');
        crescendoEnd.setAttribute('octave', '5');
        crescendoEnd.setAttribute('duration', 'quarter');
        crescendoEnd.setAttribute('crescendo', 'end');
        staff2.appendChild(crescendoEnd);
        for (const [note, octave] of [
          ['A', '5'],
          ['B', '5'],
          ['C', '6'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff2.appendChild(n);
        }
        measure2.appendChild(staff2);

        composition.appendChild(measure1);
        composition.appendChild(measure2);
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

    const hairpinCount = await page.evaluate((compositionTag) => {
      const composition = document.querySelector(compositionTag);
      if (composition === null || composition.shadowRoot === null) {
        throw new Error('composition not ready');
      }
      const overlay = composition.shadowRoot.querySelector(
        '.connectors-overlay'
      );
      if (overlay === null) {
        throw new Error('overlay missing');
      }
      return overlay.querySelectorAll('g.hairpin').length;
    }, MUSIC_COMPOSITION);

    // Both notes are on the same row (different staves, same measure row) —
    // resolveHairpinSegments' same-row branch renders exactly one segment.
    expect(hairpinCount).toBe(1);
  });

  test('cross-system hairpin splits into two segments with correct edges and stays open (decrescendo)', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '1200px';

        const composition = document.createElement(compositionTag);

        const measure1 = document.createElement(measureTag);
        const staff1 = document.createElement(staffTag);
        for (const [note, octave] of [
          ['C', '5'],
          ['D', '5'],
          ['E', '5'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff1.appendChild(n);
        }
        const decrescendoStart = document.createElement(noteTag);
        decrescendoStart.setAttribute('note', 'F');
        decrescendoStart.setAttribute('octave', '5');
        decrescendoStart.setAttribute('duration', 'quarter');
        decrescendoStart.setAttribute('decrescendo', 'start');
        staff1.appendChild(decrescendoStart);
        measure1.appendChild(staff1);

        const measure2 = document.createElement(measureTag);
        const staff2 = document.createElement(staffTag);
        const decrescendoEnd = document.createElement(noteTag);
        decrescendoEnd.setAttribute('note', 'G');
        decrescendoEnd.setAttribute('octave', '5');
        decrescendoEnd.setAttribute('duration', 'quarter');
        decrescendoEnd.setAttribute('decrescendo', 'end');
        staff2.appendChild(decrescendoEnd);
        for (const [note, octave] of [
          ['A', '5'],
          ['B', '5'],
          ['C', '6'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff2.appendChild(n);
        }
        measure2.appendChild(staff2);

        composition.appendChild(measure1);
        composition.appendChild(measure2);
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

    await resizeHost(page, 200);
    await waitForRedrawCycle(page);

    const segments = await page.evaluate((compositionTag) => {
      const composition = document.querySelector(compositionTag);
      if (composition === null || composition.shadowRoot === null) {
        throw new Error('composition not ready');
      }
      const overlay = composition.shadowRoot.querySelector(
        '.connectors-overlay'
      );
      if (overlay === null) {
        throw new Error('overlay missing');
      }
      const groups = Array.from(
        overlay.querySelectorAll('g.hairpin')
      ) as SVGGElement[];

      const parseLine = (d: string) => {
        const match = d.match(/^M (\S+) (\S+) L (\S+) (\S+)$/);
        return {
          fromX: Number(match?.[1] ?? '0'),
          fromY: Number(match?.[2] ?? '0'),
          toX: Number(match?.[3] ?? '0'),
          toY: Number(match?.[4] ?? '0'),
        };
      };

      const wrapper = composition.shadowRoot.querySelector(
        '.composition-wrapper'
      );
      const staffs = Array.from(
        document.querySelectorAll('music-staff')
      ) as HTMLElement[];
      if (wrapper === null || staffs.length !== 2) {
        throw new Error('staves not ready');
      }
      const rootRect = wrapper.getBoundingClientRect();
      const [staff1, staff2] = staffs;
      const describeContainer2 = staff2.shadowRoot?.querySelector(
        '.describe-container'
      );
      if (describeContainer2 === null || describeContainer2 === undefined) {
        throw new Error('describe container missing');
      }

      return {
        segments: groups.map((g) => {
          const paths = Array.from(
            g.querySelectorAll('path:not(.connector-ink)')
          ) as SVGPathElement[];
          return {
            top: parseLine(paths[0]?.getAttribute('d') ?? ''),
            bottom: parseLine(paths[1]?.getAttribute('d') ?? ''),
          };
        }),
        expectedRowRight: staff1.getBoundingClientRect().right - rootRect.left,
        expectedRowLeft:
          describeContainer2.getBoundingClientRect().right - rootRect.left,
      };
    }, MUSIC_COMPOSITION);

    expect(segments.segments).toHaveLength(2);
    const [first, second] = segments.segments;

    // First segment ends exactly at the row-right edge (staff1's own right
    // edge — see composition.ts pairRowRight computation).
    expect(first.top.toX).toBeCloseTo(segments.expectedRowRight, 0);
    expect(first.bottom.toX).toBeCloseTo(segments.expectedRowRight, 0);

    // Second segment starts exactly at the row-left edge (notes area start of
    // staff2, after its clef — see composition.ts pairRowLeft computation).
    expect(second.top.fromX).toBeCloseTo(segments.expectedRowLeft, 0);
    expect(second.bottom.fromX).toBeCloseTo(segments.expectedRowLeft, 0);

    // Decrescendo, first segment: right end "remains open" at the system edge
    // (top/bottom haven't converged to a point) per the engraving rule in
    // resolveHairpinSegments' openAtEnd handling.
    expect(Math.abs(first.top.toY - first.bottom.toY)).toBeGreaterThan(1);

    // Second segment starts already-open (signalling the change was in
    // progress on the previous system) and converges to a point at its end.
    const openHeightAtStart = Math.abs(second.top.fromY - second.bottom.fromY);
    const openHeightAtEnd = Math.abs(second.top.toY - second.bottom.toY);
    expect(openHeightAtStart).toBeGreaterThan(openHeightAtEnd);
    expect(openHeightAtEnd).toBeLessThan(1);
  });

  test('adding a crescendo attribute after render triggers a hairpin redraw without a resize (regression: composition must listen for dynamic-attribute-change)', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '200px';

        const composition = document.createElement(compositionTag);

        const measure1 = document.createElement(measureTag);
        const staff1 = document.createElement(staffTag);
        for (const [note, octave] of [
          ['C', '5'],
          ['D', '5'],
          ['E', '5'],
          ['F', '5'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff1.appendChild(n);
        }
        measure1.appendChild(staff1);

        const measure2 = document.createElement(measureTag);
        const staff2 = document.createElement(staffTag);
        for (const [note, octave] of [
          ['G', '5'],
          ['A', '5'],
          ['B', '5'],
          ['C', '6'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff2.appendChild(n);
        }
        measure2.appendChild(staff2);

        composition.appendChild(measure1);
        composition.appendChild(measure2);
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

    const countHairpins = () =>
      page.evaluate((compositionTag) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const overlay = composition.shadowRoot.querySelector(
          '.connectors-overlay'
        );
        if (overlay === null) {
          throw new Error('overlay missing');
        }
        return overlay.querySelectorAll('g.hairpin').length;
      }, MUSIC_COMPOSITION);

    expect(await countHairpins()).toBe(0);

    // Mutate crescendo attributes only — no resize, no slotchange, no
    // connector-attribute-change. The composition should still redraw via its
    // dynamic-attribute-change listener.
    await page.evaluate((staffTag) => {
      const staves = Array.from(
        document.querySelectorAll(staffTag)
      ) as HTMLElement[];
      const [staff1, staff2] = staves;
      const lastNoteOfStaff1 = staff1.children[
        staff1.children.length - 1
      ] as HTMLElement;
      const firstNoteOfStaff2 = staff2.children[0] as HTMLElement;
      lastNoteOfStaff1.setAttribute('crescendo', 'start');
      firstNoteOfStaff2.setAttribute('crescendo', 'end');
    }, MUSIC_STAFF);
    await waitForRedrawCycle(page);

    // Staves are on separate rows (200px host), so the new hairpin renders as
    // a two-segment cross-system split.
    expect(await countHairpins()).toBe(2);
  });

  test.describe('trill continuation across measures', () => {
    // Measure 1: 3 quarter fillers + a trill+tie=start quarter (4 beats).
    // Measure 2: a tie=end half (continuing the tie, no `trill` attribute of
    // its own) + 2 quarter fillers (4 beats). The trill's own tie chain
    // carries the line across the barline with no repeated `trill`.
    async function buildTiedTrillAcrossMeasures(
      page: Page,
      hostWidth: number,
      trillContinuation?: 'bracketed' | 'line-only'
    ): Promise<void> {
      await page.evaluate(
        ({
          compositionTag,
          measureTag,
          staffTag,
          noteTag,
          continuation,
          hostWidthPx,
        }) => {
          const host = document.getElementById('host');
          if (host === null) {
            throw new Error('host missing');
          }
          host.innerHTML = '';
          host.style.width = `${hostWidthPx}px`;

          const composition = document.createElement(compositionTag);

          const measure1 = document.createElement(measureTag);
          const staff1 = document.createElement(staffTag);
          for (const [note, octave] of [
            ['C', '5'],
            ['D', '5'],
            ['E', '5'],
          ] as const) {
            const n = document.createElement(noteTag);
            n.setAttribute('note', note);
            n.setAttribute('octave', octave);
            n.setAttribute('duration', 'quarter');
            staff1.appendChild(n);
          }
          const trillStart = document.createElement(noteTag);
          trillStart.setAttribute('note', 'F');
          trillStart.setAttribute('octave', '5');
          trillStart.setAttribute('duration', 'quarter');
          trillStart.setAttribute('trill', '');
          trillStart.setAttribute('tie', 'start');
          if (continuation) {
            trillStart.setAttribute('trill-continuation', continuation);
          }
          staff1.appendChild(trillStart);
          measure1.appendChild(staff1);

          const measure2 = document.createElement(measureTag);
          const staff2 = document.createElement(staffTag);
          const tieEnd = document.createElement(noteTag);
          tieEnd.setAttribute('note', 'F');
          tieEnd.setAttribute('octave', '5');
          tieEnd.setAttribute('duration', 'half');
          tieEnd.setAttribute('tie', 'end');
          staff2.appendChild(tieEnd);
          for (const [note, octave] of [
            ['G', '5'],
            ['A', '5'],
          ] as const) {
            const n = document.createElement(noteTag);
            n.setAttribute('note', note);
            n.setAttribute('octave', octave);
            n.setAttribute('duration', 'quarter');
            staff2.appendChild(n);
          }
          measure2.appendChild(staff2);

          composition.appendChild(measure1);
          composition.appendChild(measure2);
          host.appendChild(composition);
        },
        {
          compositionTag: MUSIC_COMPOSITION,
          measureTag: MUSIC_MEASURE,
          staffTag: MUSIC_STAFF,
          noteTag: MUSIC_NOTE,
          continuation: trillContinuation,
          hostWidthPx: hostWidth,
        }
      );
      await waitForRedrawCycle(page);
      await waitForRedrawCycle(page);
    }

    async function readTrillContinuationOverlay(page: Page) {
      return page.evaluate((compositionTag) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const overlay = composition.shadowRoot.querySelector(
          '.trill-continuation-overlay'
        );
        const wrapper = composition.shadowRoot.querySelector(
          '.composition-wrapper'
        );
        if (overlay === null || wrapper === null) {
          throw new Error('overlay or wrapper missing');
        }
        const wrapperRect = wrapper.getBoundingClientRect();
        const lines = Array.from(
          overlay.querySelectorAll('g.trill-line')
        ) as SVGGElement[];
        const signs = Array.from(
          overlay.querySelectorAll('g.trill-continuation-sign')
        ) as SVGGElement[];
        const staves = Array.from(
          composition.querySelectorAll('music-staff')
        ) as HTMLElement[];
        const secondStaffRect = staves[1].getBoundingClientRect();
        return {
          lineCount: lines.length,
          signCount: signs.length,
          parenthesisCountInSign:
            signs[0]?.querySelectorAll('.trill-parenthesis').length ?? 0,
          signGlyphCount:
            signs[0]?.querySelectorAll('.trill-sign-glyph').length ?? 0,
          signRight: signs[0]
            ? signs[0].getBoundingClientRect().right - wrapperRect.left
            : null,
          lineLeft: lines[0]
            ? lines[0].getBoundingClientRect().left - wrapperRect.left
            : null,
          secondStaffLeft: secondStaffRect.left - wrapperRect.left,
        };
      }, MUSIC_COMPOSITION);
    }

    test('resumes on the same row with no restated sign', async ({ page }) => {
      await buildTiedTrillAcrossMeasures(page, 1200);
      const result = await readTrillContinuationOverlay(page);
      expect(result.lineCount).toBe(1);
      expect(result.signCount).toBe(0);
      // The resumed line starts at or after the second measure's own left
      // edge (it begins inside that measure's notes area, past the barline).
      expect(result.lineLeft).not.toBeNull();
      expect(result.lineLeft as number).toBeGreaterThanOrEqual(
        result.secondStaffLeft - 1
      );
    });

    test('restates a bracketed sign at the start of a new row (default)', async ({
      page,
    }) => {
      await buildTiedTrillAcrossMeasures(page, 220);
      const result = await readTrillContinuationOverlay(page);
      expect(result.lineCount).toBe(1);
      expect(result.signCount).toBe(1);
      expect(result.parenthesisCountInSign).toBe(2);
      expect(result.signGlyphCount).toBe(1);
      // The line resumes clear of the restated sign's own right edge.
      expect(result.lineLeft).not.toBeNull();
      expect(result.signRight).not.toBeNull();
      expect(result.lineLeft as number).toBeGreaterThan(
        result.signRight as number
      );
    });

    test('`trill-continuation="line-only"` suppresses the restated sign at a row wrap', async ({
      page,
    }) => {
      await buildTiedTrillAcrossMeasures(page, 220, 'line-only');
      const result = await readTrillContinuationOverlay(page);
      expect(result.lineCount).toBe(1);
      expect(result.signCount).toBe(0);
      // With no sign to clear, the line starts right at the new row's own
      // notes area, same as the same-row case.
      expect(result.lineLeft).not.toBeNull();
      expect(result.lineLeft as number).toBeGreaterThanOrEqual(
        result.secondStaffLeft - 1
      );
    });
  });
});

test.describe('octave sign continuation across measures', () => {
  // Measure 1: 3 quarter fillers + an octave-shift="8va" quarter (4 beats).
  // Measure 2: a quarter carrying octave-stop (closing the span there) + a
  // quarter + a half (4 beats). Unlike trill, an octave span needs no tie
  // chain to carry across the barline — resolveOctaveSpans just keeps the
  // span open until an explicit octave-stop (or loco, or a differing
  // octave-shift) closes it, however many elements later that is.
  async function buildOctaveSpanAcrossMeasures(
    page: Page,
    hostWidth: number,
    octaveContinuation?: 'bracketed' | 'line-only',
    octaveShift: OctaveShiftAmount = '8va',
    octaveMode: OctaveDisplayMode = 'sign'
  ): Promise<void> {
    await page.evaluate(
      ({
        compositionTag,
        measureTag,
        staffTag,
        noteTag,
        continuation,
        hostWidthPx,
        shift,
        mode,
      }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = `${hostWidthPx}px`;

        const composition = document.createElement(compositionTag);

        const measure1 = document.createElement(measureTag);
        const staff1 = document.createElement(staffTag);
        for (const [note, octave] of [
          ['C', '5'],
          ['D', '5'],
          ['E', '5'],
        ] as const) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', note);
          n.setAttribute('octave', octave);
          n.setAttribute('duration', 'quarter');
          staff1.appendChild(n);
        }
        const spanStart = document.createElement(noteTag);
        spanStart.setAttribute('note', 'F');
        spanStart.setAttribute('octave', '5');
        spanStart.setAttribute('duration', 'quarter');
        spanStart.setAttribute('octave-shift', shift);
        spanStart.setAttribute('octave-mode', mode);
        if (continuation) {
          spanStart.setAttribute('octave-continuation', continuation);
        }
        staff1.appendChild(spanStart);
        measure1.appendChild(staff1);

        const measure2 = document.createElement(measureTag);
        const staff2 = document.createElement(staffTag);
        const spanStop = document.createElement(noteTag);
        spanStop.setAttribute('note', 'G');
        spanStop.setAttribute('octave', '5');
        spanStop.setAttribute('duration', 'quarter');
        spanStop.setAttribute('octave-stop', '');
        staff2.appendChild(spanStop);
        const filler = document.createElement(noteTag);
        filler.setAttribute('note', 'A');
        filler.setAttribute('octave', '5');
        filler.setAttribute('duration', 'quarter');
        staff2.appendChild(filler);
        const lastFiller = document.createElement(noteTag);
        lastFiller.setAttribute('note', 'B');
        lastFiller.setAttribute('octave', '5');
        lastFiller.setAttribute('duration', 'half');
        staff2.appendChild(lastFiller);
        measure2.appendChild(staff2);

        composition.appendChild(measure1);
        composition.appendChild(measure2);
        host.appendChild(composition);
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        continuation: octaveContinuation,
        hostWidthPx: hostWidth,
        shift: octaveShift,
        mode: octaveMode,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  async function readOctaveContinuationOverlay(page: Page) {
    return page.evaluate((compositionTag) => {
      const composition = document.querySelector(compositionTag);
      if (composition === null || composition.shadowRoot === null) {
        throw new Error('composition not ready');
      }
      const overlay = composition.shadowRoot.querySelector(
        '.octave-continuation-overlay'
      );
      const wrapper = composition.shadowRoot.querySelector(
        '.composition-wrapper'
      );
      if (overlay === null || wrapper === null) {
        throw new Error('overlay or wrapper missing');
      }
      const wrapperRect = wrapper.getBoundingClientRect();
      const lines = Array.from(
        overlay.querySelectorAll('.octave-extension-line')
      ) as SVGLineElement[];
      const corners = Array.from(
        overlay.querySelectorAll('.octave-corner')
      ) as SVGPathElement[];
      const signs = Array.from(
        overlay.querySelectorAll('g.octave-continuation-sign')
      ) as SVGGElement[];
      const signLabel = signs[0]?.querySelector('.octave-sign-col-label');
      const rightParenthesis = signs[0]?.querySelectorAll(
        '.octave-continuation-parenthesis'
      )[1];
      const staves = Array.from(
        composition.querySelectorAll('music-staff')
      ) as HTMLElement[];
      const secondStaffRect = staves[1].getBoundingClientRect();
      return {
        lineCount: lines.length,
        cornerCount: corners.length,
        signCount: signs.length,
        parenthesisCountInSign:
          signs[0]?.querySelectorAll('.octave-continuation-parenthesis')
            .length ?? 0,
        signNumeralCountInSign:
          signs[0]?.querySelectorAll('.octave-sign-numeral').length ?? 0,
        signRight: signs[0]
          ? signs[0].getBoundingClientRect().right - wrapperRect.left
          : null,
        colLabelRight: signLabel
          ? signLabel.getBoundingClientRect().right - wrapperRect.left
          : null,
        rightParenthesisLeft: rightParenthesis
          ? rightParenthesis.getBoundingClientRect().left - wrapperRect.left
          : null,
        lineLeft: lines[0]
          ? lines[0].getBoundingClientRect().left - wrapperRect.left
          : null,
        cornerLeft: corners[0]
          ? corners[0].getBoundingClientRect().left - wrapperRect.left
          : null,
        secondStaffLeft: secondStaffRect.left - wrapperRect.left,
        secondStaffRight: secondStaffRect.right - wrapperRect.left,
      };
    }, MUSIC_COMPOSITION);
  }

  test('the line continues across the barline and the corner terminator lands in the later measure, on the same row', async ({
    page,
  }) => {
    await buildOctaveSpanAcrossMeasures(page, 1200);
    const result = await readOctaveContinuationOverlay(page);
    expect(result.lineCount).toBe(1);
    expect(result.cornerCount).toBe(1);
    expect(result.signCount).toBe(0);
    // The resumed line starts at or after the second measure's own left
    // edge (it begins inside that measure's notes area, past the barline).
    expect(result.lineLeft).not.toBeNull();
    expect(result.lineLeft as number).toBeGreaterThanOrEqual(
      result.secondStaffLeft - 1
    );
    // The corner terminator lands within the second measure's own bounds,
    // near the octave-stop note rather than at the row's far right edge.
    expect(result.cornerLeft).not.toBeNull();
    expect(result.cornerLeft as number).toBeGreaterThanOrEqual(
      result.secondStaffLeft - 1
    );
    expect(result.cornerLeft as number).toBeLessThan(result.secondStaffRight);
  });

  test('restates a bracketed numeral at the start of a new row (default)', async ({
    page,
  }) => {
    await buildOctaveSpanAcrossMeasures(page, 220);
    const result = await readOctaveContinuationOverlay(page);
    expect(result.lineCount).toBe(1);
    expect(result.cornerCount).toBe(1);
    expect(result.signCount).toBe(1);
    expect(result.parenthesisCountInSign).toBe(2);
    expect(result.signNumeralCountInSign).toBe(1);
    // The line resumes clear of the restated sign's own right edge.
    expect(result.lineLeft).not.toBeNull();
    expect(result.signRight).not.toBeNull();
    expect(result.lineLeft as number).toBeGreaterThan(
      result.signRight as number
    );
  });

  test('a restated col-mode label sits fully inside its parentheses, and the line resumes after it', async ({
    page,
  }) => {
    // The stop note is the new row's first note, closer to the row start
    // than this long label reaches.
    await buildOctaveSpanAcrossMeasures(page, 220, undefined, '15mb', 'col');
    const result = await readOctaveContinuationOverlay(page);
    expect(result.signCount).toBe(1);
    expect(result.colLabelRight).not.toBeNull();
    expect(result.rightParenthesisLeft).not.toBeNull();
    expect(result.rightParenthesisLeft as number).toBeGreaterThanOrEqual(
      result.colLabelRight as number
    );
    expect(result.lineLeft).not.toBeNull();
    expect(result.lineLeft as number).toBeGreaterThan(
      result.signRight as number
    );
    expect(result.cornerLeft).not.toBeNull();
    expect(result.cornerLeft as number).toBeGreaterThan(
      result.signRight as number
    );
  });

  test('`octave-continuation="line-only"` suppresses the restated numeral at a row wrap', async ({
    page,
  }) => {
    await buildOctaveSpanAcrossMeasures(page, 220, 'line-only');
    const result = await readOctaveContinuationOverlay(page);
    expect(result.lineCount).toBe(1);
    expect(result.cornerCount).toBe(1);
    expect(result.signCount).toBe(0);
    // With no sign to clear, the line starts right at the new row's own
    // notes area, same as the same-row case.
    expect(result.lineLeft).not.toBeNull();
    expect(result.lineLeft as number).toBeGreaterThanOrEqual(
      result.secondStaffLeft - 1
    );
  });
});

test.describe('octave line across a barline: one line per system', () => {
  const quarter = (pitch: `${Note}${Octave}`, extra = ''): string =>
    `<${MUSIC_NOTE} note="${pitch.slice(0, -1)}" octave="${pitch.slice(
      -1
    )}" duration="quarter" ${extra}></${MUSIC_NOTE}>`;
  const measures = (laterPitch: `${Note}${Octave}` = 'A5'): string =>
    `<${MUSIC_MEASURE}><${MUSIC_STAFF} clef="treble">${
      quarter('C5') +
      quarter('D5') +
      quarter('E5') +
      quarter('F5', 'octave-shift="8va"')
    }</${MUSIC_STAFF}></${MUSIC_MEASURE}><${MUSIC_MEASURE}><${MUSIC_STAFF} clef="treble">${
      quarter('G5') +
      quarter(laterPitch) +
      quarter('B5') +
      quarter('C6', 'octave-stop')
    }</${MUSIC_STAFF}></${MUSIC_MEASURE}>`;

  async function build(page: Page, html: string, hostWidth: number) {
    await page.evaluate(
      ({ markup, width }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = `${width}px`;
        const template = document.createElement('template');
        template.innerHTML = markup;
        host.appendChild(document.importNode(template.content, true));
      },
      { markup: html, width: hostWidth }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  // Client geometry of the line the starting staff draws and of what the
  // composition draws after it.
  async function readLine(page: Page) {
    return page.evaluate(() => {
      const staves = Array.from(document.querySelectorAll('music-staff'));
      const start = staves[0];
      const rect = (element: Element) => {
        const box = element.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top };
      };
      const overlay = document
        .querySelector('music-composition')
        ?.shadowRoot?.querySelector('.octave-continuation-overlay');
      const laterHeads = Array.from(
        staves[1]?.querySelectorAll('music-note') ?? []
      )
        .flatMap((note) =>
          Array.from(note.shadowRoot?.querySelectorAll('.head') ?? [])
        )
        .map((head) => head.getBoundingClientRect().top);
      return {
        startLines: Array.from(
          start.shadowRoot?.querySelectorAll(
            '.octave-signs-container .octave-extension-line'
          ) ?? []
        ).map(rect),
        startCorners:
          start.shadowRoot?.querySelectorAll(
            '.octave-signs-container .octave-corner'
          ).length ?? 0,
        startStaffRight: start.getBoundingClientRect().right,
        startStaffTop:
          start.shadowRoot
            ?.querySelector('.staff-container')
            ?.getBoundingClientRect().top ?? 0,
        overlayLines: Array.from(
          overlay?.querySelectorAll('.octave-extension-line') ?? []
        ).map(rect),
        overlayCorners: overlay?.querySelectorAll('.octave-corner').length ?? 0,
        overlaySigns:
          overlay?.querySelectorAll('g.octave-continuation-sign').length ?? 0,
        overlayTop: Math.min(
          ...Array.from(overlay?.children ?? []).map(
            (shape) => shape.getBoundingClientRect().top
          )
        ),
        startStaffBottomLine:
          start.shadowRoot
            ?.querySelector('.staff-container')
            ?.getBoundingClientRect().bottom ?? 0,
        laterHeadsTop: laterHeads.length > 0 ? Math.min(...laterHeads) : null,
      };
    });
  }

  type LineReading = Awaited<ReturnType<typeof readLine>>;

  const expectOneConnectedLine = (line: LineReading) => {
    expect(line.startCorners).toBe(0);
    expect(line.startLines.length).toBe(1);
    expect(line.startLines[0].right).toBeGreaterThanOrEqual(
      line.startStaffRight - 2
    );
    expect(line.overlaySigns).toBe(0);
    expect(line.overlayCorners).toBe(1);
    expect(
      Math.abs(line.overlayLines[0].top - line.startLines[0].top)
    ).toBeLessThan(0.5);
  };

  const expectOpenAtSystemBreak = (line: LineReading) => {
    expect(line.startCorners).toBe(0);
    expect(line.startLines[0].right).toBeGreaterThanOrEqual(
      line.startStaffRight - 2
    );
    expect(line.overlaySigns).toBe(1);
    expect(line.overlayCorners).toBe(1);
  };

  test('runs on through the barline at one height, with a corner only where it stops', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });
    await build(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${measures()}</${MUSIC_COMPOSITION}>`,
      1200
    );

    expectOneConnectedLine(await readLine(page));
    expect(
      warnings.some((text) => text.includes('no matching octave-stop'))
    ).toBe(false);
  });

  test('a high note later in the system lifts the whole line', async ({
    page,
  }) => {
    await build(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${measures()}</${MUSIC_COMPOSITION}>`,
      1200
    );
    const plain = await readLine(page);
    await build(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${measures(
        'A6'
      )}</${MUSIC_COMPOSITION}>`,
      1200
    );
    const lifted = await readLine(page);

    expectOneConnectedLine(lifted);
    // Measured from the staff, which itself moves down to make headroom.
    expect(lifted.startLines[0].top - lifted.startStaffTop).toBeLessThan(
      plain.startLines[0].top - plain.startStaffTop - 1
    );
    expect(lifted.overlayLines[0].top).toBeLessThan(lifted.laterHeadsTop ?? 0);
  });

  test('at a system break the first row ends open and the next restates the sign', async ({
    page,
  }) => {
    await build(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${measures()}</${MUSIC_COMPOSITION}>`,
      220
    );

    expectOpenAtSystemBreak(await readLine(page));
  });

  test('a second system lifted over a high note makes room above itself, clear of the first', async ({
    page,
  }) => {
    await build(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${measures(
        'A6'
      )}</${MUSIC_COMPOSITION}>`,
      220
    );
    const line = await readLine(page);

    expectOpenAtSystemBreak(line);
    expect(line.overlayTop).toBeGreaterThan(line.startStaffBottomLine);
    expect(line.overlayLines[0].top).toBeLessThan(line.laterHeadsTop ?? 0);
  });

  test('follows the rows as the composition is resized', async ({ page }) => {
    await build(
      page,
      `<${MUSIC_COMPOSITION} time="4/4">${measures()}</${MUSIC_COMPOSITION}>`,
      1200
    );
    expectOneConnectedLine(await readLine(page));

    await resizeHost(page, 220);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expectOpenAtSystemBreak(await readLine(page));

    await resizeHost(page, 1200);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expectOneConnectedLine(await readLine(page));
  });

  test('a standalone measure, with nothing to continue into, still closes and warns', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });
    await build(
      page,
      `<${MUSIC_MEASURE}><${MUSIC_STAFF} clef="treble" time="4/4">${
        quarter('C5') +
        quarter('D5') +
        quarter('E5') +
        quarter('F5', 'octave-shift="8va"')
      }</${MUSIC_STAFF}></${MUSIC_MEASURE}>`,
      600
    );

    expect((await readLine(page)).startCorners).toBe(1);
    expect(
      warnings.some((text) => text.includes('no matching octave-stop'))
    ).toBe(true);
  });
});

test.describe(`${MUSIC_COMPOSITION} cross-staff slurs (grand staff)`, () => {
  // composition.ts's own #redrawConnectors() collects note-like elements
  // across every staff in every measure with no staff filter, so a slur
  // whose start/end land on two different sibling staves should already
  // pair and render — this verifies that's actually true, not assumed.
  test('a slur from the treble staff to the bass staff renders one curve spanning both endpoints', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.setAttribute('group', 'grand');
        const trebleStart = document.createElement(noteTag);
        trebleStart.setAttribute('note', 'C');
        trebleStart.setAttribute('octave', '5');
        trebleStart.setAttribute('duration', 'quarter');
        trebleStart.setAttribute('slur', 'start');
        trebleStart.setAttribute('id', 'slur-start');
        treble.appendChild(trebleStart);
        for (const value of ['D', 'E', 'F']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', value);
          note.setAttribute('octave', '5');
          note.setAttribute('duration', 'quarter');
          treble.appendChild(note);
        }

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        const bassA = document.createElement(noteTag);
        bassA.setAttribute('note', 'C');
        bassA.setAttribute('octave', '4');
        bassA.setAttribute('duration', 'half');
        bass.appendChild(bassA);
        const bassEnd = document.createElement(noteTag);
        bassEnd.setAttribute('note', 'G');
        bassEnd.setAttribute('octave', '3');
        bassEnd.setAttribute('duration', 'half');
        bassEnd.setAttribute('slur', 'end');
        bassEnd.setAttribute('for', 'slur-start');
        bass.appendChild(bassEnd);

        measure.appendChild(treble);
        measure.appendChild(bass);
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

    const result = await page.evaluate(
      ({ compositionTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const overlay = composition.shadowRoot.querySelector(
          '.connectors-overlay'
        );
        const paths = overlay
          ? (Array.from(
              overlay.querySelectorAll('path:not(.connector-ink)')
            ) as SVGPathElement[])
          : [];
        const start = document.getElementById('slur-start');
        const end = document.querySelector('[for="slur-start"]');
        return {
          pathCount: paths.length,
          pathBBox: paths.length > 0 ? paths[0].getBoundingClientRect() : null,
          startRect: start?.getBoundingClientRect() ?? null,
          endRect: end?.getBoundingClientRect() ?? null,
        };
      },
      { compositionTag: MUSIC_COMPOSITION }
    );

    expect(result.pathCount).toBeGreaterThanOrEqual(1);
    expect(result.pathBBox).not.toBeNull();
    expect(result.startRect).not.toBeNull();
    expect(result.endRect).not.toBeNull();
    if (
      result.pathBBox === null ||
      result.startRect === null ||
      result.endRect === null
    ) {
      throw new Error('unreachable');
    }
    // A real cross-staff curve spans vertically from the treble note down to
    // the bass note — a same-staff slur would never have this much height.
    // (The curve's own bulge anchors near, not exactly at, each note's own
    // edge, so this checks the span is close to the full gap rather than
    // requiring the bbox to exactly reach past both note rects.)
    const gap = result.endRect.top - result.startRect.bottom;
    expect(result.pathBBox.height).toBeGreaterThan(gap * 0.9);
    expect(result.pathBBox.top).toBeLessThanOrEqual(result.startRect.bottom);
  });
});

test.describe(`${MUSIC_COMPOSITION} measure numbers`, () => {
  test('measure-numbers="row-start" shows only the first measure of each row, with its own number', async ({
    page,
  }) => {
    await buildComposition(page, {
      measureCount: 6,
      notesPerMeasure: 4,
      duration: 'quarter',
      hostWidth: 1600,
    });
    await page.evaluate(
      ({ compositionTag, measureTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null) {
          throw new Error('composition missing');
        }
        composition.setAttribute('measure-numbers', 'row-start');
        const measures = Array.from(
          document.querySelectorAll(measureTag)
        ) as HTMLElement[];
        measures.forEach((m, i) => m.setAttribute('number', `${i + 1}`));
      },
      { compositionTag: MUSIC_COMPOSITION, measureTag: MUSIC_MEASURE }
    );
    await waitForRedrawCycle(page);
    await resizeHost(page, 400);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const rows = await page.evaluate(
      ({ measureTag }) => {
        const measures = Array.from(
          document.querySelectorAll(measureTag)
        ) as HTMLElement[];
        const grouped: { top: number; entries: (string | null)[] }[] = [];
        for (const measure of measures) {
          const top = measure.getBoundingClientRect().top;
          const text =
            measure.shadowRoot?.querySelector('.measure-numbers > *')
              ?.textContent ?? null;
          const existingRow = grouped.find((r) => Math.abs(r.top - top) <= 5);
          if (existingRow === undefined) {
            grouped.push({ top, entries: [text] });
          } else {
            existingRow.entries.push(text);
          }
        }
        return grouped.map((r) => r.entries);
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(rows.length).toBeGreaterThanOrEqual(2);
    let expectedNumber = 1;
    for (const row of rows) {
      expect(row[0]).toBe(`${expectedNumber}`);
      for (let i = 1; i < row.length; i++) {
        expect(row[i]).toBeNull();
      }
      expectedNumber += row.length;
    }
  });

  test('measure-numbers="row-end" shows only the last measure of each row, with its own number', async ({
    page,
  }) => {
    await buildComposition(page, {
      measureCount: 6,
      notesPerMeasure: 4,
      duration: 'quarter',
      hostWidth: 1600,
    });
    await page.evaluate(
      ({ compositionTag, measureTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null) {
          throw new Error('composition missing');
        }
        composition.setAttribute('measure-numbers', 'row-end');
        const measures = Array.from(
          document.querySelectorAll(measureTag)
        ) as HTMLElement[];
        measures.forEach((m, i) => m.setAttribute('number', `${i + 1}`));
      },
      { compositionTag: MUSIC_COMPOSITION, measureTag: MUSIC_MEASURE }
    );
    await waitForRedrawCycle(page);
    await resizeHost(page, 400);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const rows = await page.evaluate(
      ({ measureTag }) => {
        const measures = Array.from(
          document.querySelectorAll(measureTag)
        ) as HTMLElement[];
        const grouped: { top: number; entries: (string | null)[] }[] = [];
        for (const measure of measures) {
          const top = measure.getBoundingClientRect().top;
          const text =
            measure.shadowRoot?.querySelector('.measure-numbers > *')
              ?.textContent ?? null;
          const existingRow = grouped.find((r) => Math.abs(r.top - top) <= 5);
          if (existingRow === undefined) {
            grouped.push({ top, entries: [text] });
          } else {
            existingRow.entries.push(text);
          }
        }
        return grouped.map((r) => r.entries);
      },
      { measureTag: MUSIC_MEASURE }
    );

    expect(rows.length).toBeGreaterThanOrEqual(2);
    let seen = 0;
    for (const row of rows) {
      seen += row.length;
      for (let i = 0; i < row.length - 1; i++) {
        expect(row[i]).toBeNull();
      }
      expect(row[row.length - 1]).toBe(`${seen}`);
    }
  });

  // Measure numbers are an absolutely positioned overlay, so showing them
  // can't shift the staves under the brace.
  test('turning measure-numbers on does not move a grand-staff brace', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);
        measure.setAttribute('number', '1');

        const treble = document.createElement(staffTag);
        treble.setAttribute('clef', 'treble');
        treble.setAttribute('group', 'grand');
        const trebleNote = document.createElement(noteTag);
        trebleNote.setAttribute('note', 'C');
        trebleNote.setAttribute('octave', '5');
        trebleNote.setAttribute('duration', 'whole');
        treble.appendChild(trebleNote);

        const bass = document.createElement(staffTag);
        bass.setAttribute('clef', 'bass');
        const bassNote = document.createElement(noteTag);
        bassNote.setAttribute('note', 'C');
        bassNote.setAttribute('octave', '3');
        bassNote.setAttribute('duration', 'whole');
        bass.appendChild(bassNote);

        measure.appendChild(treble);
        measure.appendChild(bass);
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

    const readBraceTop = () =>
      page.evaluate(
        ({ measureTag }) => {
          const measure = document.querySelector(measureTag);
          const brace = measure?.shadowRoot?.querySelector(
            '.group-connectors svg.brace'
          );
          return brace?.getBoundingClientRect().top ?? null;
        },
        { measureTag: MUSIC_MEASURE }
      );

    const braceTopBefore = await readBraceTop();
    expect(braceTopBefore).not.toBeNull();

    await page.evaluate(
      ({ compositionTag }) => {
        document
          .querySelector(compositionTag)
          ?.setAttribute('measure-numbers', 'all');
      },
      { compositionTag: MUSIC_COMPOSITION }
    );
    await waitForRedrawCycle(page);

    const numberShown = await page.evaluate(
      ({ measureTag }) =>
        document
          .querySelector(measureTag)
          ?.shadowRoot?.querySelector('.measure-numbers > *')?.textContent ??
        null,
      { measureTag: MUSIC_MEASURE }
    );
    expect(numberShown).toBe('1');

    const braceTopAfter = await readBraceTop();
    expect(braceTopAfter).toBe(braceTopBefore);
  });
});

test.describe(`${MUSIC_COMPOSITION} measure width sharing`, () => {
  async function readMeasureWidths(page: Page): Promise<number[]> {
    return page.evaluate(
      (measureTag) =>
        Array.from(document.querySelectorAll(measureTag)).map(
          (m) => m.getBoundingClientRect().width
        ),
      MUSIC_MEASURE
    );
  }

  async function readWrapperWidth(page: Page): Promise<number> {
    return page.evaluate((compositionTag) => {
      const wrapper = document
        .querySelector(compositionTag)
        ?.shadowRoot?.querySelector('.composition-wrapper');
      if (!wrapper) {
        throw new Error('wrapper not found');
      }
      return wrapper.getBoundingClientRect().width;
    }, MUSIC_COMPOSITION);
  }

  async function readMeasureRowCount(page: Page): Promise<number> {
    return page.evaluate((measureTag) => {
      const tops = Array.from(document.querySelectorAll(measureTag)).map((m) =>
        Math.round(m.getBoundingClientRect().top)
      );
      return new Set(tops).size;
    }, MUSIC_MEASURE);
  }

  test('a lone measure fills the composition row', async ({ page }) => {
    await buildComposition(page, {
      measureCount: 1,
      notesPerMeasure: 4,
      duration: 'quarter',
      hostWidth: 900,
    });
    await waitForRedrawCycle(page);

    const [measureWidth] = await readMeasureWidths(page);
    const wrapperWidth = await readWrapperWidth(page);
    expect(Math.abs(measureWidth - wrapperWidth)).toBeLessThanOrEqual(2);
  });

  test('equal-content measures split the row evenly (past the first, which carries the clef)', async ({
    page,
  }) => {
    await buildComposition(page, {
      measureCount: 3,
      notesPerMeasure: 4,
      duration: 'quarter',
      hostWidth: 900,
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const widths = await readMeasureWidths(page);
    expect(widths).toHaveLength(3);
    expect(await readMeasureRowCount(page)).toBe(1);
    // measures 2 and 3 have identical content and neither shows the describe
    // area, so they get identical widths
    expect(Math.abs(widths[1] - widths[2])).toBeLessThan(3);
    // the first measure is wider — it carries the clef / key / time
    expect(widths[0]).toBeGreaterThan(widths[1]);
  });

  test('a sparse measure and a dense measure split the row in proportion to content', async ({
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

        const sparse = document.createElement(measureTag);
        const sparseStaff = document.createElement(staffTag);
        sparseStaff.setAttribute('clef', 'treble');
        const quarterNote = document.createElement(noteTag);
        quarterNote.setAttribute('note', 'C');
        quarterNote.setAttribute('octave', '4');
        quarterNote.setAttribute('duration', 'quarter');
        sparseStaff.appendChild(quarterNote);
        sparse.appendChild(sparseStaff);

        const dense = document.createElement(measureTag);
        const denseStaff = document.createElement(staffTag);
        denseStaff.setAttribute('clef', 'treble');
        for (let i = 0; i < 8; i++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'CDEFGABC'[i]);
          note.setAttribute('octave', '4');
          note.setAttribute('duration', 'eighth');
          denseStaff.appendChild(note);
        }
        dense.appendChild(denseStaff);

        composition.appendChild(sparse);
        composition.appendChild(dense);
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

    const [sparseWidth, denseWidth] = await readMeasureWidths(page);
    // both fit on one row
    expect(await readMeasureRowCount(page)).toBe(1);
    // the busier measure claims more of the row
    expect(denseWidth).toBeGreaterThan(sparseWidth * 1.5);
  });

  test('max-width attribute caps the composition wrapper', async ({ page }) => {
    await buildComposition(page, {
      measureCount: 1,
      notesPerMeasure: 4,
      duration: 'quarter',
      hostWidth: 1400,
    });
    await waitForRedrawCycle(page);
    expect(await readWrapperWidth(page)).toBeLessThanOrEqual(905);

    await page.evaluate((compositionTag) => {
      document.querySelector(compositionTag)?.setAttribute('max-width', '600');
    }, MUSIC_COMPOSITION);
    await waitForRedrawCycle(page);
    expect(Math.abs((await readWrapperWidth(page)) - 600)).toBeLessThanOrEqual(
      2
    );

    await page.evaluate((compositionTag) => {
      document.querySelector(compositionTag)?.setAttribute('max-width', 'none');
    }, MUSIC_COMPOSITION);
    await waitForRedrawCycle(page);
    expect(await readWrapperWidth(page)).toBeGreaterThan(1300);
  });

  test('raising max-width lets more measures share a row', async ({ page }) => {
    await buildComposition(page, {
      measureCount: 6,
      notesPerMeasure: 6,
      duration: 'quarter',
      hostWidth: 1800,
    });
    await waitForRedrawCycle(page);
    const cappedRows = await readMeasureRowCount(page);

    await page.evaluate((compositionTag) => {
      document.querySelector(compositionTag)?.setAttribute('max-width', 'none');
    }, MUSIC_COMPOSITION);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const uncappedRows = await readMeasureRowCount(page);

    expect(uncappedRows).toBeLessThan(cappedRows);
  });
});

// A row whose slur rises above it grows every one of its measures by the same
// margin, so the arc stays on the page and the row's measures stay aligned.
test.describe(`${MUSIC_COMPOSITION} row spacing for connectors`, () => {
  // Replica of keyboard.stories.ts's HandCrossingPassageChained: the first
  // phrase segment climbs over the treble rests, well above the row.
  async function buildChainedHandCrossing(page: Page): Promise<void> {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '1000px';
        const composition = document.createElement(compositionTag);

        const fill = (
          staff: Element,
          items: (string | null)[],
          slurGroupAt: number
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
            if (index === slurGroupAt) {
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
          fill(treble, trebleItems, 7);
          const bass = document.createElement(staffTag);
          bass.setAttribute('clef', 'bass');
          fill(bass, bassItems, 0);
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
  }

  const readLayout = (page: Page) =>
    page.evaluate(
      ({ compositionTag, measureTag }) => {
        const composition = document.querySelector(compositionTag);
        if (composition === null || composition.shadowRoot === null) {
          throw new Error('composition not ready');
        }
        const paths = Array.from(
          composition.shadowRoot.querySelectorAll(
            '.connectors-overlay .connector path:not(.connector-ink)'
          )
        );
        const measures = Array.from(
          document.querySelectorAll<HTMLElement>(measureTag)
        );
        return {
          compositionTop: composition.getBoundingClientRect().top,
          pathTops: paths.map((path) => path.getBoundingClientRect().top),
          measureTops: measures.map(
            (measure) => measure.getBoundingClientRect().top
          ),
          margins: measures.map((measure) => ({
            top: measure.style.marginTop,
            bottom: measure.style.marginBottom,
          })),
        };
      },
      { compositionTag: MUSIC_COMPOSITION, measureTag: MUSIC_MEASURE }
    );

  test('a slur rising above its row grows that row, keeping the arc on the page and the row aligned', async ({
    page,
  }) => {
    await buildChainedHandCrossing(page);
    const layout = await readLayout(page);

    expect(layout.pathTops.length).toBe(3);
    for (const top of layout.pathTops) {
      expect(top).toBeGreaterThanOrEqual(
        layout.compositionTop + VERTICAL_OVERFLOW_CLEARANCE_PX - 1
      );
    }

    // Both measures share one row: same non-empty margin, same top.
    expect(layout.margins[0].top).not.toBe('');
    expect(layout.margins[1].top).toBe(layout.margins[0].top);
    expect(
      Math.abs(layout.measureTops[0] - layout.measureTops[1])
    ).toBeLessThan(1);
  });

  test('the reserved margin is stable across further redraws', async ({
    page,
  }) => {
    await buildChainedHandCrossing(page);
    const first = await readLayout(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const second = await readLayout(page);

    expect(second.margins).toEqual(first.margins);
    expect(second.pathTops).toEqual(first.pathTops);
  });

  const marginTopPx = (margin: { top: string }): number =>
    parseFloat(margin.top || '0');

  test('removing every slur releases the reserved margin', async ({ page }) => {
    await buildChainedHandCrossing(page);
    const before = await readLayout(page);
    expect(marginTopPx(before.margins[0])).toBeGreaterThan(0);

    await page.evaluate(() => {
      for (const note of Array.from(
        document.querySelectorAll('music-note[slur-group]')
      )) {
        note.removeAttribute('slur-group');
      }
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const after = await readLayout(page);

    expect(after.pathTops).toHaveLength(0);
    expect(after.margins).toEqual([
      { top: '', bottom: '' },
      { top: '', bottom: '' },
    ]);
  });

  test('each slur keeps its shape as the composition resizes', async ({
    page,
  }) => {
    await buildChainedHandCrossing(page);
    await page.evaluate((compositionTag) => {
      document.querySelector(compositionTag)?.setAttribute('max-width', 'none');
    }, MUSIC_COMPOSITION);
    // Each arc's top, from the top of its measure.
    const arcTops = async (width: number): Promise<number[]> => {
      await resizeHost(page, width);
      await waitForRedrawCycle(page);
      const { pathTops, measureTops } = await readLayout(page);
      return pathTops.map((top) => top - measureTops[0]);
    };
    let previous = await arcTops(700);
    for (let width = 730; width <= 1180; width += 30) {
      const current = await arcTops(width);
      current.forEach((top, i) =>
        expect(Math.abs(top - previous[i])).toBeLessThan(8)
      );
      previous = current;
    }
  });

  test('dropping the tallest slur shrinks the margin instead of keeping the old value', async ({
    page,
  }) => {
    await buildChainedHandCrossing(page);
    // Without G5 the phrase is F2 to D5, which climbs over the treble rests,
    // then D5 down to C3, which stays below its first note.
    const dropFromPhrase = (staffIndex: number) =>
      page.evaluate((index) => {
        document
          .querySelectorAll('music-staff')
          [index].querySelector('music-note[slur-group]')
          ?.removeAttribute('slur-group');
      }, staffIndex);
    await dropFromPhrase(2);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const before = await readLayout(page);
    expect(before.pathTops).toHaveLength(2);

    await dropFromPhrase(1);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const after = await readLayout(page);

    expect(after.pathTops).toHaveLength(1);
    expect(marginTopPx(after.margins[0])).toBeLessThan(
      marginTopPx(before.margins[0])
    );
    expect(after.margins[1]).toEqual(after.margins[0]);
  });

  test('a measure moved out of the composition releases the row margin it was given', async ({
    page,
  }) => {
    await buildChainedHandCrossing(page);
    const before = await readLayout(page);
    expect(marginTopPx(before.margins[1])).toBeGreaterThan(0);

    const moved = await page.evaluate(async () => {
      const host = document.getElementById('host');
      const measure =
        document.querySelectorAll<HTMLElement>('music-measure')[1];
      if (!host || !measure) {
        throw new Error('fixture missing');
      }
      // Strip its slurs so the measure's own standalone pass has nothing to
      // reserve; only the composition's stale reservation could remain.
      for (const note of Array.from(
        measure.querySelectorAll('music-note[slur-group]')
      )) {
        note.removeAttribute('slur-group');
      }
      host.appendChild(measure);
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
      return {
        top: measure.style.marginTop,
        bottom: measure.style.marginBottom,
      };
    });

    expect(moved).toEqual({ top: '', bottom: '' });
  });

  test('a row whose slurs stay inside it gets no extra margin', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const composition = document.createElement(compositionTag);
        const measure = document.createElement(measureTag);
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        ['E', 'F', 'G', 'A'].forEach((value, index, all) => {
          const note = document.createElement(noteTag);
          note.setAttribute('note', value);
          note.setAttribute('octave', '4');
          note.setAttribute('duration', 'quarter');
          if (index === 0) {
            note.setAttribute('slur', 'start');
          }
          if (index === all.length - 1) {
            note.setAttribute('slur', 'end');
          }
          staff.appendChild(note);
        });
        measure.appendChild(staff);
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
    const layout = await readLayout(page);

    expect(layout.pathTops.length).toBe(1);
    expect(layout.margins).toEqual([{ top: '', bottom: '' }]);
  });
});

test.describe(`${MUSIC_COMPOSITION} row staff alignment`, () => {
  // Measure 1's treble triplet (stems up) brackets above its staff; measure
  // 2's bass triplet (stems down) brackets below its staff; measure 3 has no
  // headroom of its own.
  async function buildRow(page: Page) {
    await page.evaluate(
      ({ compositionTag, measureTag, staffTag, noteTag, tupletTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const note = (pitch: string, octave: string, duration: string) =>
          `<${noteTag} note="${pitch}" octave="${octave}" duration="${duration}"></${noteTag}>`;
        const triplet = (pitch: string, octave: string) =>
          `<${tupletTag} ratio="3">${[0, 1, 2]
            .map(() => note(pitch, octave, 'quarter'))
            .join('')}</${tupletTag}>`;
        const measure = (treble: string, bass: string) =>
          `<${measureTag}>
            <${staffTag} clef="treble" group="grand">${treble}</${staffTag}>
            <${staffTag} clef="bass">${bass}</${staffTag}>
          </${measureTag}>`;
        host.innerHTML = `<${compositionTag} time="2/4">
          ${measure(triplet('E', '4'), note('C', '3', 'half'))}
          ${measure(note('C', '5', 'half'), triplet('A', '3'))}
          ${measure(note('C', '5', 'half'), note('C', '3', 'half'))}
        </${compositionTag}>`;
      },
      {
        compositionTag: MUSIC_COMPOSITION,
        measureTag: MUSIC_MEASURE,
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  // Each measure's [treble, bass] staff-line tops, and its own row top.
  async function readStaffTops(page: Page) {
    return page.evaluate(
      (measureTag) =>
        Array.from(document.querySelectorAll(measureTag)).map((measure) => ({
          measureTop: measure.getBoundingClientRect().top,
          staffTops: Array.from(measure.children).map(
            (staff) =>
              staff.shadowRoot
                ?.querySelector('.staff-container')
                ?.getBoundingClientRect().top ?? NaN
          ),
        })),
      MUSIC_MEASURE
    );
  }

  test("each staff lines up across a row's measures, at the largest headroom any of them needs", async ({
    page,
  }) => {
    await buildRow(page);

    const measures = await readStaffTops(page);
    expect(new Set(measures.map((m) => Math.round(m.measureTop))).size).toBe(1);
    for (const staffIndex of [0, 1]) {
      const tops = measures.map((m) => m.staffTops[staffIndex]);
      expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1);
    }
  });

  test('alignment is released once the headroom that caused it is gone', async ({
    page,
  }) => {
    await buildRow(page);
    const before = await readStaffTops(page);

    await page.evaluate(
      ({ tupletTag }) => {
        for (const tuplet of Array.from(document.querySelectorAll(tupletTag))) {
          const staff = tuplet.parentElement;
          tuplet.remove();
          const note = document.createElement('music-note');
          note.setAttribute('note', 'C');
          note.setAttribute(
            'octave',
            staff?.getAttribute('clef') === 'bass' ? '3' : '5'
          );
          note.setAttribute('duration', 'half');
          staff?.appendChild(note);
        }
      },
      { tupletTag: MUSIC_TUPLET }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const after = await readStaffTops(page);
    const margins = await page.evaluate(
      (staffTag) =>
        Array.from(document.querySelectorAll(staffTag)).map(
          (staff) =>
            `${(staff as HTMLElement).style.marginTop}|${
              (staff as HTMLElement).style.marginBottom
            }`
        ),
      MUSIC_STAFF
    );
    expect(margins.every((margin) => margin === '|')).toBe(true);
    // Measure 3 never needed headroom; it moves up once the row stops
    // aligning to measure 1's.
    expect(after[2].staffTops[0]).toBeLessThan(before[2].staffTops[0]);
  });

  test("rows align independently — a measure that wraps no longer takes its old row's headroom", async ({
    page,
  }) => {
    await buildRow(page);
    const aligned = await readStaffTops(page);

    await resizeHost(page, 150);
    await waitForRedrawCycle(page);

    const wrapped = await readStaffTops(page);
    const rowTops = new Set(wrapped.map((m) => Math.round(m.measureTop)));
    expect(rowTops.size).toBe(3);
    // Measure 3 now sits alone on its row: its treble lines sit at the
    // top-of-row offset with no borrowed headroom.
    const offset = (m: { measureTop: number; staffTops: number[] }) =>
      m.staffTops[0] - m.measureTop;
    expect(offset(wrapped[2])).toBeLessThan(offset(aligned[2]));
    expect(offset(wrapped[0])).toBeCloseTo(offset(aligned[0]), 0);
  });
});

type Point = { x: number; y: number };

type CompositionHairpinSnapshot = {
  hairpins: [Point, Point][][];
  markings: { text: string; y: number }[];
  measureMarkingCount: number;
  gaps: { top: number; bottom: number }[];
  beamPolygons: Point[][];
};

const hairpinNote = (
  pitch: `${Note}${Octave}`,
  duration: string,
  attributes = ''
): string =>
  `<${MUSIC_NOTE} note="${pitch.slice(0, -1)}" octave="${pitch.slice(
    -1
  )}" duration="${duration}" ${attributes}></${MUSIC_NOTE}>`;

const grandStaffMeasure = (treble: string, bass: string): string =>
  `<${MUSIC_MEASURE}>
    <${MUSIC_STAFF} clef="treble" group="grand">${treble}</${MUSIC_STAFF}>
    <${MUSIC_STAFF} clef="bass">${bass}</${MUSIC_STAFF}>
  </${MUSIC_MEASURE}>`;

async function buildHairpinComposition(
  page: Page,
  measures: string[],
  width: number
): Promise<string[]> {
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'warning') {
      warnings.push(message.text());
    }
  });
  await page.evaluate(
    ({ html, hostWidth }) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.innerHTML = '';
      host.style.width = `${hostWidth}px`;
      host.innerHTML = html;
    },
    {
      html: `<${MUSIC_COMPOSITION} time="4/4">${measures.join(
        ''
      )}</${MUSIC_COMPOSITION}>`,
      hostWidth: width,
    }
  );
  await waitForRedrawCycle(page);
  await waitForRedrawCycle(page);
  await waitForRedrawCycle(page);
  return warnings;
}

async function snapshotCompositionHairpins(
  page: Page
): Promise<CompositionHairpinSnapshot> {
  return page.evaluate((compositionTag) => {
    const composition = document.querySelector(compositionTag);
    const wrapper = composition?.shadowRoot?.querySelector(
      '.composition-wrapper'
    );
    if (!composition || !wrapper) {
      throw new Error('composition not ready');
    }
    const root = wrapper.getBoundingClientRect();
    const toRoot = (x: number, y: number, matrix: DOMMatrix | null) => {
      const point = matrix
        ? new DOMPoint(x, y).matrixTransform(matrix)
        : new DOMPoint(x, y);
      return { x: point.x - root.left, y: point.y - root.top };
    };
    const hairpins = Array.from(
      composition.shadowRoot?.querySelectorAll(
        '.connectors-overlay .hairpin'
      ) ?? []
    ).map((hairpin) =>
      Array.from(
        hairpin.querySelectorAll<SVGPathElement>('path:not(.connector-ink)')
      ).map((path) => {
        const [, x1, y1, , x2, y2] = (path.getAttribute('d') ?? '').split(' ');
        const matrix = path.getScreenCTM();
        return [
          toRoot(Number(x1), Number(y1), matrix),
          toRoot(Number(x2), Number(y2), matrix),
        ] as [Point, Point];
      })
    );
    const gaps = Array.from(composition.querySelectorAll('music-measure')).map(
      (measure) => {
        const containers = Array.from(measure.children).map((staff) =>
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- every child is a rendered staff
          staff
            .shadowRoot!.querySelector('.staff-container')!
            .getBoundingClientRect()
        );
        return {
          top: containers[0].bottom - root.top,
          bottom: containers[1].top - root.top,
        };
      }
    );
    const beamPolygons = Array.from(
      composition.querySelectorAll('music-measure')
    ).flatMap((measure) =>
      Array.from(
        measure.shadowRoot?.querySelectorAll<SVGPolygonElement>(
          '.double-stemmed-beam'
        ) ?? []
      ).map((polygon) => {
        const matrix = polygon.getScreenCTM();
        return Array.from({ length: polygon.points.numberOfItems }, (_, i) => {
          const point = polygon.points.getItem(i);
          return toRoot(point.x, point.y, matrix);
        });
      })
    );
    const markings = Array.from(
      composition.shadowRoot?.querySelectorAll<SVGTextElement>(
        '.connectors-overlay .dynamic-marking'
      ) ?? []
    ).map((text) => ({
      text: text.textContent ?? '',
      y: toRoot(
        Number(text.getAttribute('x')),
        Number(text.getAttribute('y')),
        text.getScreenCTM()
      ).y,
    }));
    const measureMarkingCount = Array.from(
      composition.querySelectorAll('music-measure')
    ).reduce(
      (count, measure) =>
        count +
        (measure.shadowRoot?.querySelectorAll('.dynamic-marking').length ?? 0),
      0
    );
    return { hairpins, gaps, beamPolygons, markings, measureMarkingCount };
  }, MUSIC_COMPOSITION);
}

const hairpinCentreY = (edges: [Point, Point][]): number => {
  const ys = edges.flatMap(([a, b]) => [a.y, b.y]);
  return (Math.min(...ys) + Math.max(...ys)) / 2;
};

test.describe(`${MUSIC_COMPOSITION} hairpins across measures on a grand staff`, () => {
  test('each hand pairs its own hairpin across the barline', async ({
    page,
  }) => {
    const warnings = await buildHairpinComposition(
      page,
      [
        grandStaffMeasure(
          hairpinNote('C5', 'whole', 'crescendo="start"'),
          hairpinNote('C3', 'whole', 'crescendo="start"')
        ),
        grandStaffMeasure(
          hairpinNote('E5', 'whole', 'crescendo="end"'),
          hairpinNote('E3', 'whole', 'crescendo="end"')
        ),
      ],
      900
    );

    const snapshot = await snapshotCompositionHairpins(page);

    expect(snapshot.hairpins.length).toBe(2);
    expect(
      warnings.filter(
        (text) => text.includes('start dropped') || text.includes('orphan')
      )
    ).toEqual([]);
  });

  test('a shared hairpin across a barline sits in the gap clear of a double-stemmed beam', async ({
    page,
  }) => {
    await buildHairpinComposition(
      page,
      [
        grandStaffMeasure(
          hairpinNote(
            'C5',
            'half',
            'dynamic="p" dynamic-shared crescendo="start"'
          ) + hairpinNote('D5', 'half'),
          hairpinNote('C3', 'whole')
        ),
        grandStaffMeasure(
          hairpinNote('A5', 'eighth', 'beam-group="g1"') +
            hairpinNote('B5', 'eighth', 'beam-group="g1"') +
            hairpinNote('C6', 'eighth', 'beam-group="g1"') +
            hairpinNote(
              'D6',
              'eighth',
              'beam-group="g1" dynamic="f" dynamic-shared crescendo="end"'
            ) +
            hairpinNote('E5', 'half'),
          hairpinNote('E2', 'eighth', 'beam-group="g1"') +
            hairpinNote('F2', 'eighth', 'beam-group="g1"') +
            hairpinNote('G2', 'eighth', 'beam-group="g1"') +
            hairpinNote('A2', 'eighth', 'beam-group="g1"') +
            hairpinNote('C3', 'half')
        ),
      ],
      900
    );

    const snapshot = await snapshotCompositionHairpins(page);

    expect(snapshot.beamPolygons.length).toBeGreaterThan(0);
    expect(snapshot.hairpins.length).toBe(1);
    const centreY = hairpinCentreY(snapshot.hairpins[0]);
    expect(centreY).toBeGreaterThan(snapshot.gaps[0].top);
    expect(centreY).toBeLessThan(snapshot.gaps[0].bottom);
    expect(snapshot.measureMarkingCount).toBe(0);
    expect(snapshot.markings.map((marking) => marking.text).sort()).toEqual([
      'f',
      'p',
    ]);
    for (const marking of snapshot.markings) {
      expect(marking.y).toBeCloseTo(centreY, 1);
    }
    const beams = snapshot.beamPolygons
      .flatMap((polygon) =>
        sliceConvexPolygon(polygon, SLUR_BEAM_SLICE_WIDTH_PX)
      )
      .map((slice) => ({
        ...slice,
        top: slice.top - HAIRPIN_BEAM_CLEARANCE_PX + 1,
        bottom: slice.bottom + HAIRPIN_BEAM_CLEARANCE_PX - 1,
      }));
    for (const [from, to] of snapshot.hairpins[0]) {
      expect(beams.some((rect) => segmentIntersectsRect(from, to, rect))).toBe(
        false
      );
    }
  });

  test('a shared hairpin across a system break sits in each row’s own gap', async ({
    page,
  }) => {
    await buildHairpinComposition(
      page,
      [
        grandStaffMeasure(
          hairpinNote('C5', 'half') +
            hairpinNote('D5', 'half', 'dynamic-shared decrescendo="start"'),
          hairpinNote('C3', 'whole')
        ),
        grandStaffMeasure(
          hairpinNote('E5', 'half', 'decrescendo="end"') +
            hairpinNote('F5', 'half'),
          hairpinNote('E3', 'whole')
        ),
      ],
      260
    );

    const snapshot = await snapshotCompositionHairpins(page);

    expect(snapshot.gaps[1].top).toBeGreaterThan(snapshot.gaps[0].bottom);
    expect(snapshot.hairpins.length).toBe(2);
    snapshot.hairpins.forEach((edges, rowIndex) => {
      const centreY = hairpinCentreY(edges);
      expect(centreY).toBeGreaterThan(snapshot.gaps[rowIndex].top);
      expect(centreY).toBeLessThan(snapshot.gaps[rowIndex].bottom);
    });
  });
});

test.describe(`${MUSIC_COMPOSITION} first paint`, () => {
  test('a hand-crossing phrase slur paints in its settled shape on the first frame it appears', async ({
    page,
  }) => {
    const leg = (
      staffNotes: [`${Note}${Octave}`, boolean][],
      restsFirst: boolean
    ): string => {
      const rests = `<${MUSIC_REST} duration="eighth"></${MUSIC_REST}>`.repeat(
        4
      );
      const notes = staffNotes
        .map(([pitch, inPhrase]) =>
          hairpinNote(pitch, 'eighth', inPhrase ? 'slur-group="phrase1"' : '')
        )
        .join('');
      return restsFirst ? rests + notes : notes + rests;
    };
    const markup = [
      grandStaffMeasure(
        leg(
          [
            ['D4', false],
            ['F4', false],
            ['A4', false],
            ['D5', true],
          ],
          true
        ),
        leg(
          [
            ['F2', true],
            ['A2', false],
            ['D3', false],
            ['F3', false],
          ],
          false
        )
      ),
      grandStaffMeasure(
        leg(
          [
            ['A4', false],
            ['C5', false],
            ['E5', false],
            ['G5', true],
          ],
          true
        ),
        leg(
          [
            ['C3', true],
            ['E3', false],
            ['A3', false],
            ['C4', false],
          ],
          false
        )
      ),
    ].join('');

    await page.evaluate(
      ({ html, compositionTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '868px';
        const record = window as unknown as { firstPaths?: string[] };
        const tick = () => {
          const paths = Array.from(
            document
              .querySelector(compositionTag)
              ?.shadowRoot?.querySelectorAll(
                '.connectors-overlay path:not(.connector-ink)'
              ) ?? []
          ).map((path) => path.getAttribute('d') ?? '');
          if (paths.length > 0) {
            record.firstPaths = paths;
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        const template = document.createElement('template');
        template.innerHTML = `<${compositionTag} time="4/4">${html}</${compositionTag}>`;
        host.appendChild(document.importNode(template.content, true));
      },
      { html: markup, compositionTag: MUSIC_COMPOSITION }
    );
    for (let cycle = 0; cycle < 5; cycle++) {
      await waitForRedrawCycle(page);
    }

    const { firstPaths, settledPaths } = await page.evaluate(
      (compositionTag) => ({
        firstPaths:
          (window as unknown as { firstPaths?: string[] }).firstPaths ?? [],
        settledPaths: Array.from(
          document
            .querySelector(compositionTag)
            ?.shadowRoot?.querySelectorAll(
              '.connectors-overlay path:not(.connector-ink)'
            ) ?? []
        ).map((path) => path.getAttribute('d') ?? ''),
      }),
      MUSIC_COMPOSITION
    );

    const numbers = (d: string) =>
      d
        .split(/[ ,MC]+/)
        .filter((token) => token !== '')
        .map(Number);
    expect(firstPaths.length).toBe(3);
    expect(firstPaths.length).toBe(settledPaths.length);
    firstPaths.forEach((d, index) => {
      const first = numbers(d);
      const settled = numbers(settledPaths[index]);
      expect(first.length).toBe(settled.length);
      first.forEach((value, i) => {
        expect(Math.abs(value - settled[i])).toBeLessThanOrEqual(0.5);
      });
    });
  });
});

test.describe(`${MUSIC_COMPOSITION} octave continuation over a double-stemmed beam`, () => {
  const sixteenth = (
    pitch: `${Note}${Octave}`,
    group: string,
    extra = ''
  ): string =>
    `<${MUSIC_NOTE} note="${pitch.slice(0, -1)}" octave="${pitch.slice(
      -1
    )}" duration="sixteenth" beam-group="${group}" ${extra}></${MUSIC_NOTE}>`;
  const spacers = (count: number): string =>
    `<${MUSIC_REST} duration="sixteenth" hidden></${MUSIC_REST}>`.repeat(count);
  const quarter = (pitch: `${Note}${Octave}`, extra = ''): string =>
    `<${MUSIC_NOTE} note="${pitch.slice(0, -1)}" octave="${pitch.slice(
      -1
    )}" duration="quarter" ${extra}></${MUSIC_NOTE}>`;

  // The left hand's 8va starts in bar 1 and runs over two common-beam groups
  // in bar 2, where the right hand plays at pitch between them.
  const markup = `
    <${MUSIC_MEASURE}>
      <${MUSIC_STAFF} clef="treble" group="grand">${
    quarter('G5') + quarter('B5') + quarter('D6')
  }</${MUSIC_STAFF}>
      <${MUSIC_STAFF} clef="treble">${
    quarter('F4', 'octave-shift="8va"') + quarter('A4') + quarter('C5')
  }</${MUSIC_STAFF}>
    </${MUSIC_MEASURE}>
    <${MUSIC_MEASURE}>
      <${MUSIC_STAFF} clef="treble" group="grand">${
    spacers(3) +
    sixteenth('G5', 'g1') +
    sixteenth('B5', 'g1') +
    sixteenth('D6', 'g1') +
    spacers(3) +
    sixteenth('G5', 'g2') +
    sixteenth('B5', 'g2') +
    sixteenth('D6', 'g2')
  }</${MUSIC_STAFF}>
      <${MUSIC_STAFF} clef="treble">${
    sixteenth('F4', 'g1') +
    sixteenth('A4', 'g1') +
    sixteenth('C5', 'g1') +
    spacers(3) +
    sixteenth('F4', 'g2') +
    sixteenth('A4', 'g2') +
    sixteenth('C5', 'g2', 'octave-stop') +
    spacers(3)
  }</${MUSIC_STAFF}>
    </${MUSIC_MEASURE}>`;

  async function buildAt(page: Page, width: number) {
    await page.evaluate(
      ({ compositionTag, html, hostWidth }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = `${hostWidth}px`;
        const template = document.createElement('template');
        template.innerHTML = `<${compositionTag} time="6/8">${html}</${compositionTag}>`;
        host.appendChild(document.importNode(template.content, true));
      },
      { compositionTag: MUSIC_COMPOSITION, html: markup, hostWidth: width }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  }

  test('settles when the bars wrap, so the beam widens the gap a bounded amount', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') {
        warnings.push(message.text());
      }
    });
    const readMargins = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll('music-staff')).map(
          (staff) => (staff as HTMLElement).style.marginTop
        )
      );
    // Where the second bar wraps, its beam rises steeply under the
    // continuing line, so the gap has to widen.
    for (const width of [400, 420, 440, 460, 480]) {
      await buildAt(page, width);
      const margins = await readMargins();
      await waitForRedrawCycle(page);
      await waitForRedrawCycle(page);
      expect(await readMargins()).toEqual(margins);
    }
    expect(warnings.some((text) => text.includes('did not converge'))).toBe(
      false
    );
  });

  test('the beam clears a continuing gap-side line, which breaks around the other hand', async ({
    page,
  }) => {
    await page.evaluate(
      ({ compositionTag, html }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const template = document.createElement('template');
        template.innerHTML = `<${compositionTag} time="6/8">${html}</${compositionTag}>`;
        host.appendChild(document.importNode(template.content, true));
      },
      { compositionTag: MUSIC_COMPOSITION, html: markup }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const snapshot = await page.evaluate(
      ({ compositionTag, measureTag }) => {
        const composition = document.querySelector(compositionTag);
        const measure = document.querySelectorAll(measureTag)[1];
        const overlay = composition?.shadowRoot?.querySelector(
          '.octave-continuation-overlay'
        );
        const staff = measure?.querySelectorAll('music-staff')[1];
        const container = staff?.shadowRoot
          ?.querySelector('.staff-container')
          ?.getBoundingClientRect();
        if (!measure?.shadowRoot || !overlay || !container) {
          throw new Error('composition not ready');
        }
        const measureRect = measure.getBoundingClientRect();
        const relative = (rect: DOMRect) => ({
          left: rect.left - measureRect.left,
          right: rect.right - measureRect.left,
          top: rect.top - measureRect.top,
          bottom: rect.bottom - measureRect.top,
        });
        return {
          restatedSigns: Array.from(
            overlay.querySelectorAll(':scope > .octave-sign')
          ).length,
          corners: overlay.querySelectorAll('.octave-corner').length,
          shapes: Array.from(overlay.children)
            .map((shape) => relative(shape.getBoundingClientRect()))
            .filter(
              (rect) =>
                rect.right > 0 &&
                rect.left < measureRect.width &&
                (rect.top + rect.bottom) / 2 < container.top - measureRect.top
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
      },
      { compositionTag: MUSIC_COMPOSITION, measureTag: MUSIC_MEASURE }
    );

    expect(snapshot.restatedSigns).toBe(1);
    expect(snapshot.corners).toBe(2);
    expect(snapshot.shapes.length).toBeGreaterThan(0);
    expect(snapshot.beamPolygons.length).toBeGreaterThan(0);
    let gap = Infinity;
    for (const slice of snapshot.beamPolygons.flatMap((polygon) =>
      sliceConvexPolygon(polygon, 2)
    )) {
      for (const shape of snapshot.shapes) {
        if (slice.left < shape.right && shape.left < slice.right) {
          gap = Math.min(gap, shape.top - slice.bottom);
        }
      }
    }
    expect(gap).toBeGreaterThanOrEqual(OCTAVE_SIGN_BEAM_CLEARANCE_PX - 0.5);
  });
});

test.describe('a page as wide as its music', () => {
  const measure = `
    <music-measure><music-staff clef="treble">
      <music-note note="C" octave="5" duration="quarter"></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
    </music-staff></music-measure>`;
  const cases = [
    [
      'a composition with a narrow last bar',
      `<music-composition time="2/4">${measure.repeat(5)}</music-composition>`,
    ],
    ['a standalone measure', measure],
    [
      'a standalone staff',
      `<music-staff clef="treble" time="2/4">
        <music-note note="C" octave="5" duration="half"></music-note>
      </music-staff>`,
    ],
  ];
  for (const [name, markup] of cases) {
    test(`never scrolls sideways as ${name} resizes`, async ({ page }) => {
      await page.evaluate((html) => {
        document.getElementById('host')!.innerHTML = html;
      }, markup);
      for (const width of [900, 700, 500, 300]) {
        await resizeHost(page, width);
        await waitForRedrawCycle(page);
        const past = await page.evaluate(() => {
          const host = document.getElementById('host')!;
          return host.scrollWidth - host.clientWidth;
        });
        expect(past, `at ${width}px`).toBe(0);
      }
    });
  }
});

test.describe('a glissando over a system break', () => {
  test('becomes two lines of one slope when its bars wrap, and one again when they fit', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.style.width = '900px';
      host.innerHTML = `<music-composition time="4/4">
        <music-measure><music-staff clef="treble">
          <music-note note="C" octave="4" duration="half"></music-note>
          <music-note note="E" octave="4" duration="half" glissando="start"></music-note>
        </music-staff></music-measure>
        <music-measure><music-staff clef="treble">
          <music-note note="F" octave="5" duration="half" glissando="end"></music-note>
          <music-note note="C" octave="5" duration="half"></music-note>
        </music-staff></music-measure>
      </music-composition>`;
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const readSlopes = () =>
      page.evaluate(() =>
        Array.from(
          document
            .querySelector('music-composition')
            ?.shadowRoot?.querySelectorAll('.glissando path') ?? []
        ).map((path) => {
          const [x1, y1, x2, y2] = (path.getAttribute('d') ?? '')
            .match(/-?\d+(\.\d+)?/g)!
            .map(Number);
          return (y2 - y1) / (x2 - x1);
        })
      );

    expect(await readSlopes()).toHaveLength(1);
    await resizeHost(page, 320);
    const [first, second, ...rest] = await readSlopes();
    expect(rest).toHaveLength(0);
    expect(first).toBeLessThan(0);
    expect(second).toBeCloseTo(first, 3);
    await resizeHost(page, 900);
    expect(await readSlopes()).toHaveLength(1);
  });
});

test.describe('rows level across a system', () => {
  const setHost = async (page: Page, width: number, html: string) => {
    await page.evaluate(
      ({ hostWidth, markup }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = `${hostWidth}px`;
        host.innerHTML = markup;
      },
      { hostWidth: width, markup: html }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const setOctave = async (page: Page, id: string, octave: number) => {
    await page.evaluate(
      ({ noteId, value }) => {
        document.getElementById(noteId)?.setAttribute('octave', `${value}`);
      },
      { noteId: id, value: octave }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const note = (attrs: string) =>
    `<music-note duration="half" ${attrs}></music-note>`;

  test('a hairpin over barlines and the markings at its ends move together past a low note between them', async ({
    page,
  }) => {
    const bar = (content: string) =>
      `<music-measure><music-staff clef="treble">${content}</music-staff></music-measure>`;
    await setHost(
      page,
      900,
      `<music-composition time="4/4">${bar(
        note('note="C" octave="5" dynamic="p" crescendo="start"') +
          note('note="C" octave="5"')
      )}${bar(
        note('note="A" octave="4" id="middle"') + note('note="C" octave="5"')
      )}${bar(
        note('note="C" octave="5" dynamic="f" crescendo="end" id="end"') +
          note('note="C" octave="5"')
      )}</music-composition>`
    );
    const read = () =>
      page.evaluate(() => {
        const composition = document.querySelector('music-composition');
        const [first, , last] = Array.from(
          document.querySelectorAll('music-staff')
        );
        const line = (staff: Element) =>
          staff.shadowRoot
            ?.querySelector('.staff-container')
            ?.getBoundingClientRect().bottom ?? 0;
        const marking = (staff: Element) =>
          (staff.shadowRoot
            ?.querySelector('.dynamic-marking')
            ?.getBoundingClientRect().bottom ?? 0) - line(staff);
        const hairpin = composition?.shadowRoot
          ?.querySelector('.connectors-overlay .hairpin')
          ?.getBoundingClientRect();
        return {
          p: marking(first),
          f: marking(last),
          hairpin:
            hairpin === undefined
              ? null
              : (hairpin.top + hairpin.bottom) / 2 - line(first),
        };
      });
    const before = await read();

    await setOctave(page, 'middle', 3);
    const low = await read();
    const moved = low.p - before.p;
    expect(moved).toBeGreaterThan(5);
    expect(low.f - before.f).toBeCloseTo(moved, 0);
    expect((low.hairpin ?? 0) - (before.hairpin ?? 0)).toBeCloseTo(moved, 0);

    // With no hairpin joining them, each bar keeps its own row.
    await page.evaluate(() =>
      document.getElementById('end')?.removeAttribute('crescendo')
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expect((await read()).p).toBeCloseTo(before.p, 0);
  });

  test('lyrics drop past a low second voice in any bar, all on one line, and return', async ({
    page,
  }) => {
    const bar = (content: string, lyrics: string) =>
      `<music-measure><music-staff-vocal>${content}<music-lyrics>${lyrics}</music-lyrics></music-staff-vocal></music-measure>`;
    await setHost(
      page,
      900,
      `<music-composition time="4/4">${bar(
        note('note="C" octave="5"') + note('note="C" octave="5"'),
        'one two'
      )}${bar(
        `<music-voice>${note('note="C" octave="5"')}${note(
          'note="D" octave="5"'
        )}</music-voice><music-voice><music-note note="A" octave="4" duration="whole" id="low"></music-note></music-voice>`,
        'three four'
      )}</music-composition>`
    );
    const read = () =>
      page.evaluate(() => {
        const staves = Array.from(
          document.querySelectorAll('music-staff-vocal')
        );
        const lineBottom = staves.map(
          (staff) =>
            staff.shadowRoot
              ?.querySelector('.staff-container')
              ?.getBoundingClientRect().bottom ?? 0
        );
        const textTops = staves.map(
          (staff, i) =>
            (staff
              .querySelector('music-lyrics')
              ?.shadowRoot?.querySelector('text')
              ?.getBoundingClientRect().top ?? 0) - lineBottom[i]
        );
        const head = document
          .getElementById('low')
          ?.shadowRoot?.querySelector('.head')
          ?.getBoundingClientRect();
        return {
          textTops,
          headBottom: (head?.bottom ?? 0) - lineBottom[1],
        };
      });
    const before = await read();
    expect(before.textTops[0]).toBeCloseTo(before.textTops[1], 0);

    await setOctave(page, 'low', 3);
    const low = await read();
    expect(low.textTops[0]).toBeGreaterThan(before.textTops[0]);
    expect(low.textTops[0]).toBeCloseTo(low.textTops[1], 0);
    expect(low.textTops[1]).toBeGreaterThan(low.headBottom);

    await setOctave(page, 'low', 4);
    const back = await read();
    expect(back.textTops[0]).toBeCloseTo(before.textTops[0], 0);
    expect(back.textTops[1]).toBeCloseTo(before.textTops[1], 0);
  });
});

test.describe('technique text over a row', () => {
  const setHost = async (page: Page, width: number, html: string) => {
    await page.evaluate(
      ({ hostWidth, markup }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = `${hostWidth}px`;
        host.innerHTML = markup;
      },
      { hostWidth: width, markup: html }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const setWidth = async (page: Page, width: number) => {
    await page.evaluate((hostWidth) => {
      const host = document.getElementById('host');
      if (host !== null) {
        host.style.width = `${hostWidth}px`;
      }
    }, width);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const bar = (content: string) =>
    `<music-measure><music-staff clef="treble">${content}</music-staff></music-measure>`;
  const quarter = (attrs = '') =>
    `<music-note note="C" octave="5" duration="quarter" ${attrs}></music-note>`;
  const readText = (page: Page) =>
    page.evaluate(() => {
      const staves = Array.from(document.querySelectorAll('music-staff'));
      const text = staves
        .map((staff) => staff.shadowRoot?.querySelector('.technique-text'))
        .find((found) => found !== null && found !== undefined);
      const rect = text?.getBoundingClientRect();
      const owner = staves.find((staff) =>
        staff.shadowRoot?.contains(text ?? null)
      );
      const head = document
        .getElementById('labelled')
        ?.shadowRoot?.querySelector('.head')
        ?.getBoundingClientRect();
      const high = document
        .getElementById('next')
        ?.shadowRoot?.querySelector('.head')
        ?.getBoundingClientRect();
      return {
        left: rect?.left ?? 0,
        right: rect?.right ?? 0,
        bottom: rect?.bottom ?? 0,
        lines: text?.querySelectorAll('tspan').length || 1,
        headLeft: head?.left ?? 0,
        nextHeadTop: high?.top ?? 0,
        ownStaffRight: owner?.getBoundingClientRect().right ?? 0,
      };
    });

  test('shifts left at the row end, then wraps, as the composition narrows, and returns', async ({
    page,
  }) => {
    await setHost(
      page,
      900,
      `<music-composition time="4/4">${bar(
        quarter() +
          quarter() +
          quarter() +
          quarter(
            'id="labelled" technique-text="blow air through the instrument fingering the given pitches"'
          )
      )}</music-composition>`
    );
    const wide = await readText(page);
    expect(wide.lines).toBe(1);
    expect(wide.left).toBeLessThan(wide.headLeft);

    await setWidth(page, 260);
    const narrow = await readText(page);
    expect(narrow.lines).toBeGreaterThan(1);

    await setWidth(page, 900);
    const back = await readText(page);
    expect(back.lines).toBe(1);
    expect(back.left).toBeCloseTo(wide.left, 0);
  });

  test('a run-on text rises over a high note added in the next bar', async ({
    page,
  }) => {
    await setHost(
      page,
      700,
      `<music-composition time="4/4">${bar(
        `<music-note note="C" octave="5" duration="whole" id="labelled" technique-text="${'a long instruction '
          .repeat(5)
          .trim()}"></music-note>`
      )}${bar(
        `<music-note note="C" octave="5" duration="half" id="next"></music-note>${quarter()}${quarter()}`
      )}</music-composition>`
    );
    const before = await readText(page);
    expect(before.right).toBeGreaterThan(before.ownStaffRight);

    await page.evaluate(() =>
      document.getElementById('next')?.setAttribute('octave', '6')
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const high = await readText(page);
    expect(high.bottom).toBeLessThan(before.bottom);
    expect(high.bottom).toBeLessThanOrEqual(high.nextHeadTop);

    await page.evaluate(() =>
      document.getElementById('next')?.setAttribute('octave', '5')
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expect((await readText(page)).bottom).toBeCloseTo(before.bottom, 0);
  });

  test('stays in its own row when the bars wrap onto two', async ({ page }) => {
    await setHost(
      page,
      700,
      `<music-composition time="4/4">${bar(
        `<music-note note="C" octave="5" duration="whole" id="labelled" technique-text="${'a long instruction '
          .repeat(3)
          .trim()}"></music-note>`
      )}${bar(quarter().repeat(4))}${bar(
        quarter().repeat(4)
      )}</music-composition>`
    );
    const oneRow = await readText(page);
    expect(oneRow.right).toBeGreaterThan(oneRow.ownStaffRight);

    await setWidth(page, 240);
    const wrapped = await readText(page);
    expect(wrapped.right).toBeLessThanOrEqual(wrapped.ownStaffRight + 1);

    await setWidth(page, 700);
    expect((await readText(page)).right).toBeCloseTo(oneRow.right, 0);
  });
});

test.describe('swell over a tie chain', () => {
  const setHost = async (page: Page, width: number, html: string) => {
    await page.evaluate(
      ({ hostWidth, markup }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = `${hostWidth}px`;
        host.innerHTML = markup;
      },
      { hostWidth: width, markup: html }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const setWidth = async (page: Page, width: number) => {
    await page.evaluate((hostWidth) => {
      const host = document.getElementById('host');
      if (host !== null) {
        host.style.width = `${hostWidth}px`;
      }
    }, width);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const bar = (content: string) =>
    `<music-measure><music-staff clef="treble">${content}</music-staff></music-measure>`;
  const whole = (attrs = '') =>
    `<music-note note="E" octave="4" duration="whole" ${attrs}></music-note>`;
  const chain = `<music-composition time="4/4">${
    bar(whole('id="first" tie="start" swell')) +
    bar(whole('id="middle" tie="continue"')) +
    bar(whole('id="last" tie="end"')) +
    bar(whole())
  }</music-composition>`;
  // The swell's wedges over the barlines, and the rows they stand in.
  const readSwell = (page: Page) =>
    page.evaluate(() => {
      const overlay = document
        .querySelector('music-composition')
        ?.shadowRoot?.querySelector('.connectors-overlay');
      const wedges = Array.from(
        overlay?.querySelectorAll('.swell .hairpin') ?? [],
        (wedge) => wedge.getBoundingClientRect()
      );
      const staffSwells = Array.from(
        document.querySelectorAll('music-staff')
      ).flatMap((staff) =>
        Array.from(
          staff.shadowRoot?.querySelectorAll('.dynamics-container .swell') ?? []
        )
      );
      return {
        wedges: wedges.map(({ left, right }) => ({ left, right })),
        rows: new Set(wedges.map(({ top }) => Math.round(top))).size,
        staffSwells: staffSwells.length,
      };
    });

  test('becomes two rows of wedges when its bars wrap, and one again when they fit', async ({
    page,
  }) => {
    await setHost(page, 1000, chain);
    const wide = await readSwell(page);
    expect(wide.wedges).toHaveLength(2);
    expect(wide.rows).toBe(1);

    await setWidth(page, 420);
    const narrow = await readSwell(page);
    expect(narrow.rows).toBeGreaterThan(1);
    expect(narrow.wedges.length).toBeGreaterThan(2);

    await setWidth(page, 1000);
    expect(await readSwell(page)).toEqual(wide);
  });

  test('keeps its gap at the middle beat as the width changes', async ({
    page,
  }) => {
    const twoBars = `<music-composition time="4/4">${
      bar(whole('tie="start" swell')) + bar(whole('id="second" tie="end"'))
    }</music-composition>`;
    const gapAgainstMiddleBeat = async () => {
      const { wedges } = await readSwell(page);
      const second = await page.evaluate(
        () =>
          document.getElementById('second')?.getBoundingClientRect().left ?? 0
      );
      return (wedges[0].right + wedges[1].left) / 2 - second;
    };
    await setHost(page, 1000, twoBars);
    const wide = await gapAgainstMiddleBeat();
    await setWidth(page, 700);
    const narrower = await gapAgainstMiddleBeat();
    expect(Math.abs(narrower - wide)).toBeLessThan(2);
  });

  test('shrinks to its own note when the tie is removed', async ({ page }) => {
    await setHost(page, 1000, chain);
    expect((await readSwell(page)).wedges).toHaveLength(2);

    await page.evaluate(() => {
      document.getElementById('first')?.removeAttribute('tie');
      document.getElementById('middle')?.removeAttribute('tie');
      document.getElementById('last')?.removeAttribute('tie');
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const untied = await readSwell(page);
    expect(untied.wedges).toHaveLength(0);
    expect(untied.staffSwells).toBe(1);
  });
});

test.describe('bend contour', () => {
  const setHost = async (page: Page, width: number, html: string) => {
    await page.evaluate(
      ({ hostWidth, markup }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = `${hostWidth}px`;
        host.innerHTML = markup;
      },
      { hostWidth: width, markup: html }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const setWidth = async (page: Page, width: number) => {
    await page.evaluate((hostWidth) => {
      const host = document.getElementById('host');
      if (host !== null) {
        host.style.width = `${hostWidth}px`;
      }
    }, width);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const markup = `<music-composition time="3/4"><music-measure><music-staff clef="treble">
    <music-note note="A" octave="4" duration="dotted-half" bend-contour="G5,B4,D6,E5"></music-note>
  </music-staff></music-measure></music-composition>`;
  // The contour's knots: where each cubic ends, client px.
  const readKnots = (page: Page) =>
    page.evaluate(() => {
      const path = document
        .querySelector('music-staff')
        ?.shadowRoot?.querySelector<SVGPathElement>('.bend-contour');
      if (!path) {
        return [];
      }
      const matrix = path.getScreenCTM();
      const numbers = (path.getAttribute('d') ?? '')
        .replace(/[MC]/g, ' ')
        .trim()
        .split(/\s+/)
        .map(Number);
      const points: { x: number; y: number }[] = [];
      // M x y, then 6 numbers per cubic, its end last.
      points.push({ x: numbers[0], y: numbers[1] });
      for (let i = 2; i + 5 < numbers.length; i += 6) {
        points.push({ x: numbers[i + 4], y: numbers[i + 5] });
      }
      return points.map(({ x, y }) => ({
        x: (matrix?.a ?? 1) * x + (matrix?.e ?? 0),
        y: (matrix?.d ?? 1) * y + (matrix?.f ?? 0),
      }));
    });

  test('keeps its pitches and spreads as the bar widens', async ({ page }) => {
    await setHost(page, 500, markup);
    const narrow = await readKnots(page);
    expect(narrow).toHaveLength(5);
    await setWidth(page, 900);
    const wide = await readKnots(page);
    expect(wide.map(({ y }) => y)).toEqual(narrow.map(({ y }) => y));
    const spread = (points: { x: number }[]) =>
      points[points.length - 1].x - points[0].x;
    expect(spread(wide)).toBeGreaterThan(spread(narrow) + 100);
  });

  test('moves its points with the clef', async ({ page }) => {
    await setHost(page, 700, markup);
    const treble = await readKnots(page);
    await page.evaluate(() =>
      document.querySelector('music-staff')?.setAttribute('clef', 'bass')
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const bass = await readKnots(page);
    expect(bass).toHaveLength(treble.length);
    // Each pitch stands where the new clef puts it.
    for (let i = 1; i < bass.length; i++) {
      expect(bass[i].y).not.toBeCloseTo(treble[i].y, 0);
    }
  });
});

test.describe('phonemes over a barline', () => {
  const setHost = async (page: Page, width: number, html: string) => {
    await page.evaluate(
      ({ hostWidth, markup }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = `${hostWidth}px`;
        host.innerHTML = markup;
      },
      { hostWidth: width, markup: html }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const setWidth = async (page: Page, width: number) => {
    await page.evaluate((hostWidth) => {
      const host = document.getElementById('host');
      if (host !== null) {
        host.style.width = `${hostWidth}px`;
      }
    }, width);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  const markup = `<music-composition time="4/4">
    <music-measure><music-staff clef="bass">
      <music-note note="E" octave="2" duration="whole" tie="start" phonemes="oo>ah>"></music-note>
    </music-staff></music-measure>
    <music-measure><music-staff clef="bass">
      <music-note note="E" octave="2" duration="whole" tie="end" phonemes="oo"></music-note>
    </music-staff></music-measure>
  </music-composition>`;
  const read = (page: Page) =>
    page.evaluate(() => {
      const staves = Array.from(document.querySelectorAll('music-staff'));
      const phonemes = staves.flatMap((staff) =>
        Array.from(
          staff.shadowRoot?.querySelectorAll('.phonemes-container .phoneme') ??
            [],
          (text) => {
            const rect = text.getBoundingClientRect();
            return (rect.left + rect.right) / 2;
          }
        )
      );
      const overlay = document
        .querySelector('music-composition')
        ?.shadowRoot?.querySelector('.connectors-overlay');
      const arrows = Array.from(
        overlay?.querySelectorAll('.phoneme-arrow') ?? [],
        (arrow) => {
          const rect = arrow.getBoundingClientRect();
          return { left: rect.left, right: rect.right, top: rect.top };
        }
      );
      const barline = staves[0].getBoundingClientRect().right;
      return { phonemes, arrows, barline };
    });

  test('crosses the barline, and splits when the bars wrap', async ({
    page,
  }) => {
    await setHost(page, 900, markup);
    const wide = await read(page);
    expect(wide.arrows).toHaveLength(1);
    expect(wide.arrows[0].left).toBeLessThan(wide.barline);
    expect(wide.arrows[0].right).toBeGreaterThan(wide.barline);

    await setWidth(page, 300);
    const wrapped = await read(page);
    expect(wrapped.arrows).toHaveLength(2);
    expect(wrapped.arrows[1].top).toBeGreaterThan(wrapped.arrows[0].top);

    await setWidth(page, 900);
    expect((await read(page)).arrows).toHaveLength(1);
  });

  test('keeps the middle phoneme halfway as the width changes', async ({
    page,
  }) => {
    const halfway = async () => {
      const [first, middle, last] = (await read(page)).phonemes;
      return (middle - first) / (last - first);
    };
    await setHost(page, 600, markup);
    expect(await halfway()).toBeCloseTo(0.5, 1);
    await setWidth(page, 1000);
    expect(await halfway()).toBeCloseTo(0.5, 1);
  });
});

test.describe(`${MUSIC_COMPOSITION} hand-stopping passage`, () => {
  test('restates its sign where a narrowing breaks the passage onto a new system, and drops it when widened', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.style.width = '1200px';
      const bar = (notes: string) =>
        `<music-measure><music-staff clef="treble" time="2/4">${notes}</music-staff></music-measure>`;
      host.innerHTML = `<music-composition>${[
        bar(
          '<music-note note="G" octave="4" duration="half" sign="plus" sign-line="start"></music-note>'
        ),
        bar('<music-note note="A" octave="4" duration="half"></music-note>'),
        bar('<music-note note="B" octave="4" duration="half"></music-note>'),
        bar(
          '<music-note note="C" octave="5" duration="half" sign-line="end"></music-note>'
        ),
      ].join('')}</music-composition>`;
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const restated = () =>
      page.evaluate(
        () =>
          Array.from(document.querySelectorAll('music-staff')).filter(
            (staff) =>
              staff.shadowRoot?.querySelector(
                '.sign-lines-container .sign-plus'
              ) != null
          ).length
      );
    expect(await restated()).toBe(0);

    await resizeHost(page, 320);
    await waitForRedrawCycle(page);
    expect(await restated()).toBeGreaterThan(0);

    await resizeHost(page, 1200);
    await waitForRedrawCycle(page);
    expect(await restated()).toBe(0);
  });
});

test.describe(`${MUSIC_COMPOSITION} harmonic series`, () => {
  test('restates its label in brackets where a narrowing breaks the passage onto a new system, and drops it when widened', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.style.width = '1200px';
      const bar = (notes: string) =>
        `<music-measure><music-staff clef="treble" time="2/4">${notes}</music-staff></music-measure>`;
      host.innerHTML = `<music-composition>${[
        bar(
          '<music-note note="C" octave="5" duration="half" harmonic-series="F"></music-note>'
        ),
        bar('<music-note note="A" octave="4" duration="half"></music-note>'),
        bar('<music-note note="F" octave="4" duration="half"></music-note>'),
        bar(
          '<music-note note="E" octave="4" duration="half" harmonic-series-stop></music-note>'
        ),
      ].join('')}</music-composition>`;
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const restated = () =>
      page.evaluate(
        () =>
          Array.from(document.querySelectorAll('music-staff')).filter((staff) =>
            Array.from(
              staff.shadowRoot?.querySelectorAll('.harmonic-series-label') ?? []
            ).some((label) => label.textContent === '(F)')
          ).length
      );
    expect(await restated()).toBe(0);

    await resizeHost(page, 320);
    await waitForRedrawCycle(page);
    expect(await restated()).toBeGreaterThan(0);

    await resizeHost(page, 1200);
    await waitForRedrawCycle(page);
    expect(await restated()).toBe(0);
  });
});

test.describe(`${MUSIC_COMPOSITION} jazz slides`, () => {
  test('shortens a slide-out when its bar narrows, and restores it when widened', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host missing');
      }
      host.style.width = '1200px';
      const eighth = (attributes = '') =>
        `<music-note note="E" octave="5" duration="eighth" ${attributes}></music-note>`;
      host.innerHTML = `<music-composition><music-measure><music-staff clef="treble" time="4/4">${
        eighth('slide-out="down" slide-out-style="wavy"') + eighth().repeat(7)
      }</music-staff></music-measure></music-composition>`;
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);

    const fallWidth = () =>
      page.evaluate(() => {
        const slide = document
          .querySelector('music-staff')
          ?.shadowRoot?.querySelector('.slides-container .slide');
        return slide instanceof SVGGraphicsElement
          ? slide.getBBox().width
          : null;
      });
    const full = await fallWidth();
    expect(full).not.toBeNull();

    await resizeHost(page, 260);
    await waitForRedrawCycle(page);
    const narrow = await fallWidth();
    expect(narrow).not.toBeNull();
    expect(narrow as number).toBeLessThan((full as number) - 1);

    await resizeHost(page, 1200);
    await waitForRedrawCycle(page);
    expect(await fallWidth()).toBeCloseTo(full as number, 0);
  });
});

test.describe(`${MUSIC_COMPOSITION} rhythm line`, () => {
  const setUp = async (page: Page, width: number, withLine: boolean) => {
    await page.evaluate(
      ({ width, withLine }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.style.width = `${width}px`;
        const rhythm = withLine
          ? `<music-rhythm-line>${'<music-note duration="quarter" sign="plus"></music-note>'.repeat(
              3
            )}</music-rhythm-line>`
          : '';
        host.innerHTML = `<music-composition><music-measure><music-staff clef="treble" time="3/4">${rhythm}<music-note note="A" octave="4" duration="quarter" technique-text="harmon mute"></music-note><music-note note="B" octave="4" duration="quarter"></music-note><music-note note="C" octave="5" duration="quarter"></music-note></music-staff></music-measure></music-composition>`;
      },
      { width, withLine }
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };
  // How high the text stands over the stave.
  const textTop = (page: Page) =>
    page.evaluate(() => {
      const root = document.querySelector('music-staff')?.shadowRoot;
      const text = root?.querySelector('.technique-text');
      const stave = root?.querySelector('.staff-container');
      return text && stave
        ? text.getBoundingClientRect().top - stave.getBoundingClientRect().top
        : null;
    });

  test('lifts the staff’s technique text over it, and lowers it once removed', async ({
    page,
  }) => {
    await setUp(page, 900, false);
    const alone = (await textTop(page)) as number;
    await page.evaluate(() => {
      const staff = document.querySelector('music-staff');
      const line = document.createElement('music-rhythm-line');
      for (let i = 0; i < 3; i++) {
        const note = document.createElement('music-note');
        note.setAttribute('duration', 'quarter');
        note.setAttribute('sign', 'plus');
        line.appendChild(note);
      }
      staff?.prepend(line);
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const lifted = (await textTop(page)) as number;
    expect(lifted).toBeLessThan(alone - 10);
    await page.evaluate(() =>
      document.querySelector('music-rhythm-line')?.remove()
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    expect(await textTop(page)).toBeCloseTo(alone, 0);
  });

  test('keeps its beats over the stave’s notes as the bar narrows', async ({
    page,
  }) => {
    await setUp(page, 1100, true);
    const offsets = () =>
      page.evaluate(() => {
        const left = (element: Element) => element.getBoundingClientRect().left;
        const rhythm = Array.from(
          document.querySelectorAll('music-rhythm-line music-note')
        );
        const played = Array.from(
          document.querySelectorAll('music-staff > music-note')
        );
        return rhythm.map((note, i) => left(note) - left(played[i]));
      });
    for (const offset of await offsets()) {
      expect(Math.abs(offset)).toBeLessThan(1);
    }
    await resizeHost(page, 420);
    await waitForRedrawCycle(page);
    for (const offset of await offsets()) {
      expect(Math.abs(offset)).toBeLessThan(1);
    }
  });
});
