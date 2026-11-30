import { expect, type Page, test } from '@playwright/test';
import {
  buildStandaloneStaff,
  resizeHost,
  waitForRedrawCycle,
  waitForStaffNotesPositioned,
} from '../../test-fixtures/helpers';
import type { DurationType } from '../types/theory';
import {
  MUSIC_CLEF,
  MUSIC_NOTE,
  MUSIC_REST,
  MUSIC_STAFF,
  MUSIC_TUPLET,
  MUSIC_VOICE,
} from '../utils/consts';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

async function readNoteLefts(page: Page): Promise<number[]> {
  return page.evaluate((noteTag) => {
    const notes = Array.from(document.querySelectorAll(noteTag));
    return notes.map((n) => n.getBoundingClientRect().left);
  }, MUSIC_NOTE);
}

async function readBeamShapes(
  page: Page
): Promise<{ count: number; firstBBox: { x: number; width: number } | null }> {
  return page.evaluate((staffTag) => {
    const staff = document.querySelector(staffTag);
    if (staff === null || staff.shadowRoot === null) {
      throw new Error('staff not ready');
    }
    const beamsContainer = staff.shadowRoot.querySelector('.beams-container');
    if (beamsContainer === null) {
      return { count: 0, firstBBox: null };
    }
    const beams = Array.from(
      beamsContainer.querySelectorAll('.beam')
    ) as SVGGraphicsElement[];
    if (beams.length === 0) {
      return { count: 0, firstBBox: null };
    }
    const bbox = beams[0].getBBox();
    return {
      count: beams.length,
      firstBBox: { x: bbox.x, width: bbox.width },
    };
  }, MUSIC_STAFF);
}

async function readStandaloneConnectors(
  page: Page
): Promise<{ count: number; firstBBox: { x: number; width: number } | null }> {
  return page.evaluate((staffTag) => {
    const staff = document.querySelector(staffTag);
    if (staff === null || staff.shadowRoot === null) {
      throw new Error('staff not ready');
    }
    const connectors = Array.from(
      staff.shadowRoot.querySelectorAll('.connector')
    ) as SVGGraphicsElement[];
    if (connectors.length === 0) {
      return { count: 0, firstBBox: null };
    }
    const bbox = connectors[0].getBBox();
    return {
      count: connectors.length,
      firstBBox: { x: bbox.x, width: bbox.width },
    };
  }, MUSIC_STAFF);
}

async function readSlurGeometry(page: Page): Promise<{
  pathCount: number;
  pathRects: { left: number; right: number; width: number }[];
  noteCenters: number[];
  staffLeft: number;
  staffRight: number;
}> {
  return page.evaluate(
    ({ staffTag, noteTag }) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        throw new Error('staff not ready');
      }
      const overlay = staff.shadowRoot.querySelector(
        '.standalone-connectors-overlay'
      );
      if (overlay === null) {
        throw new Error('standalone connectors overlay missing');
      }
      const paths = Array.from(
        overlay.querySelectorAll('path:not(.connector-ink)')
      ) as SVGPathElement[];
      const staffRect = staff.getBoundingClientRect();
      return {
        pathCount: paths.length,
        pathRects: paths.map((path) => {
          const rect = path.getBoundingClientRect();
          return { left: rect.left, right: rect.right, width: rect.width };
        }),
        noteCenters: (
          Array.from(staff.querySelectorAll(noteTag)) as HTMLElement[]
        ).map((note) => {
          const rect = note.getBoundingClientRect();
          return rect.left + rect.width / 2;
        }),
        staffLeft: staffRect.left,
        staffRight: staffRect.right,
      };
    },
    { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
  );
}

test.describe(`${MUSIC_STAFF} responsive layout`, () => {
  test('note left-edges remain strictly monotonic across a resize', async ({
    page,
  }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await buildStandaloneStaff(page, {
      notes: 8,
      duration: 'eighth',
      hostWidth: 800,
    });
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wide = await readNoteLefts(page);
    expect(wide.length).toBe(8);
    for (let i = 1; i < wide.length; i++) {
      expect(wide[i]).toBeGreaterThan(wide[i - 1]);
    }

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);

    const narrow = await readNoteLefts(page);
    expect(narrow.length).toBe(8);
    for (let i = 1; i < narrow.length; i++) {
      expect(narrow[i]).toBeGreaterThan(narrow[i - 1]);
    }
  });

  test('note spacing scales down proportionally on 800 to 400px', async ({
    page,
  }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await buildStandaloneStaff(page, {
      notes: 8,
      duration: 'eighth',
      hostWidth: 800,
    });
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wide = await readNoteLefts(page);
    const wideDeltas: number[] = [];
    for (let i = 1; i < wide.length; i++) {
      wideDeltas.push(wide[i] - wide[i - 1]);
    }

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);

    const narrow = await readNoteLefts(page);
    const narrowDeltas: number[] = [];
    for (let i = 1; i < narrow.length; i++) {
      narrowDeltas.push(narrow[i] - narrow[i - 1]);
    }

    // 8 eighth notes exactly fill a 4/4 measure, so resizing the staff
    // reflows every entry together by the same proportional ratio (this is
    // what makes a full measure fill the staff at any width)
    expect(wideDeltas.length).toBe(narrowDeltas.length);
    for (let i = 0; i < wideDeltas.length; i++) {
      expect(narrowDeltas[i]).toBeLessThan(wideDeltas[i]);
    }

    const ratios = narrowDeltas.map((d, i) => d / wideDeltas[i]);
    const meanRatio = ratios.reduce((a, b) => a + b, 0) / ratios.length;
    for (const r of ratios) {
      expect(Math.abs(r - meanRatio)).toBeLessThan(0.15);
    }
  });

  test('beams persist across a resize for eighth notes', async ({ page }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await buildStandaloneStaff(page, {
      notes: 4,
      duration: 'eighth',
      hostWidth: 800,
    });
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wideBeams = await readBeamShapes(page);
    expect(wideBeams.count).toBeGreaterThanOrEqual(1);
    expect(wideBeams.firstBBox).not.toBeNull();
    if (wideBeams.firstBBox === null) {
      throw new Error('unreachable');
    }
    expect(wideBeams.firstBBox.width).toBeGreaterThan(10);

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);

    const narrowBeams = await readBeamShapes(page);
    expect(narrowBeams.count).toBeGreaterThanOrEqual(1);
    expect(narrowBeams.firstBBox).not.toBeNull();
    if (narrowBeams.firstBBox === null) {
      throw new Error('unreachable');
    }
    expect(narrowBeams.firstBBox.width).toBeGreaterThan(10);
  });

  // Max px any beamed note's stem beam-end misses the primary beam's edge at
  // that note's x (screen space, via getScreenCTM). Non-uniform durations give
  // the group non-uniform x-spacing, which is where index-fraction stem
  // extension diverges from the true-X drawn beam.
  async function worstStemToBeamGap(page: Page): Promise<number> {
    return page.evaluate(() => {
      const staff = document.querySelector('music-staff')!;
      const container = staff.shadowRoot!.querySelector(
        '.beams-container'
      ) as SVGSVGElement;
      const primary = container.querySelector(
        'polygon.beam'
      ) as SVGPolygonElement;
      const ctm = container.getScreenCTM()!;
      const toScreen = (p: { x: number; y: number }) => {
        const q = container.createSVGPoint();
        q.x = p.x;
        q.y = p.y;
        return q.matrixTransform(ctm);
      };
      // points[0]→points[3] is the outer edge (toward the stem tips).
      const a = toScreen(primary.points[0]);
      const b = toScreen(primary.points[3]);
      const edgeYAt = (x: number) =>
        a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);

      let worst = 0;
      for (const note of Array.from(staff.querySelectorAll('music-note'))) {
        const stem = note.shadowRoot?.querySelector('.stem') as SVGLineElement;
        if (!stem) {
          continue;
        }
        const r = stem.getBoundingClientRect();
        const tipX = r.left + r.width / 2;
        const stemUp = note.shadowRoot!.querySelector('svg')!.dataset.stemUp;
        const tipY = stemUp === 'true' ? r.top : r.bottom;
        worst = Math.max(worst, Math.abs(tipY - edgeYAt(tipX)));
      }
      return worst;
    });
  }

  test('interior stems track the beam through a resize (non-uniform spacing)', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host')!;
        host.innerHTML = '';
        host.style.width = '900px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        staff.setAttribute('time', '4/4');
        // Steep slant + mixed durations → the interior notes sit well off the
        // even x-grid, so index-fraction stem extension diverges visibly from
        // the true-X drawn beam.
        const spec: [string, string][] = [
          ['C4', 'eighth'],
          ['E5', 'thirtysecond'],
          ['G5', 'thirtysecond'],
          ['B5', 'eighth'],
        ];
        for (const [value, duration] of spec) {
          const n = document.createElement(noteTag);
          n.setAttribute('note', value);
          n.setAttribute('duration', duration);
          staff.appendChild(n);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);

    // 2px tolerance plus a hair of floating-point slop from the
    // beat-proportional division (x = beatOffset/measureCapacity*width)
    expect(await worstStemToBeamGap(page)).toBeLessThan(2.001);

    const repositioned = waitForStaffNotesPositioned(page);
    await resizeHost(page, 480);
    await repositioned.catch(() => undefined);
    await waitForRedrawCycle(page);

    expect(await worstStemToBeamGap(page)).toBeLessThan(2.001);
  });

  test('no beams for quarter notes, before or after resize', async ({
    page,
  }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await buildStandaloneStaff(page, {
      notes: 4,
      duration: 'quarter',
      hostWidth: 800,
    });
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wide = await readBeamShapes(page);
    expect(wide.count).toBe(0);

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);

    const narrow = await readBeamShapes(page);
    expect(narrow.count).toBe(0);
  });

  test('beams reposition and rescale on resize', async ({ page }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await buildStandaloneStaff(page, {
      notes: 4,
      duration: 'eighth',
      hostWidth: 800,
    });
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wide = await readBeamShapes(page);
    expect(wide.firstBBox).not.toBeNull();
    if (wide.firstBBox === null) {
      throw new Error('unreachable');
    }

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);

    const narrow = await readBeamShapes(page);
    expect(narrow.firstBBox).not.toBeNull();
    if (narrow.firstBBox === null) {
      throw new Error('unreachable');
    }

    expect(narrow.firstBBox.width).toBeLessThan(wide.firstBBox.width);
    const widthRatio = narrow.firstBBox.width / wide.firstBBox.width;
    expect(Math.abs(widthRatio - 0.5)).toBeLessThan(0.2);
  });

  test('a beam flattens when a resize crowds its notes closer than three spaces', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host element missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        staff.setAttribute('time', '2/4');
        for (const pitch of ['C', 'A', 'C', 'A']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', pitch);
          note.setAttribute('octave', '4');
          note.setAttribute('duration', 'eighth');
          staff.appendChild(note);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const firstBeamRise = () =>
      page.evaluate((staffTag) => {
        const staff = document.querySelector(staffTag);
        const beam = staff?.shadowRoot?.querySelector('.beam-group .beam');
        if (!beam) {
          throw new Error('beam missing');
        }
        const points = (beam.getAttribute('points') ?? '')
          .trim()
          .split(/\s+/)
          .map((point) => point.split(',').map(Number));
        return Math.abs(points[3][1] - points[0][1]);
      }, MUSIC_STAFF);

    const wideRise = await firstBeamRise();

    const repositioned = waitForStaffNotesPositioned(page);
    await resizeHost(page, 160);
    await repositioned.catch(() => undefined);
    await waitForRedrawCycle(page);

    const narrowRise = await firstBeamRise();
    expect(narrowRise).toBeLessThan(wideRise);
    // At most half a space once the notes are crowded.
    expect(narrowRise).toBeLessThanOrEqual(5.001);
  });

  test('valid tie connector appears and repositions across a resize', async ({
    page,
  }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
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
        staff.appendChild(noteA);
        staff.appendChild(noteB);
        staff.appendChild(noteC);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wide = await readStandaloneConnectors(page);
    expect(wide.count).toBeGreaterThanOrEqual(1);
    expect(wide.firstBBox).not.toBeNull();
    if (wide.firstBBox === null) {
      throw new Error('unreachable');
    }
    expect(wide.firstBBox.width).toBeGreaterThan(0);

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);
    await waitForRedrawCycle(page);

    const narrow = await readStandaloneConnectors(page);
    expect(narrow.count).toBeGreaterThanOrEqual(1);
    expect(narrow.firstBBox).not.toBeNull();
    if (narrow.firstBBox === null) {
      throw new Error('unreachable');
    }
    expect(narrow.firstBBox.width).toBeGreaterThan(0);
    expect(narrow.firstBBox.width).toBeLessThan(wide.firstBBox.width);
  });

  test('tie start only — no connector appears before or after resize', async ({
    page,
  }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const noteA = document.createElement(noteTag);
        noteA.setAttribute('note', 'C4');
        noteA.setAttribute('duration', 'quarter');
        noteA.setAttribute('tie', 'start');
        const noteB = document.createElement(noteTag);
        noteB.setAttribute('note', 'D4');
        noteB.setAttribute('duration', 'quarter');
        staff.appendChild(noteA);
        staff.appendChild(noteB);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wide = await readStandaloneConnectors(page);
    expect(wide.count).toBe(0);

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);
    await waitForRedrawCycle(page);

    const narrow = await readStandaloneConnectors(page);
    expect(narrow.count).toBe(0);
  });

  test('tie end only — no connector appears before or after resize', async ({
    page,
  }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const noteA = document.createElement(noteTag);
        noteA.setAttribute('note', 'C4');
        noteA.setAttribute('duration', 'quarter');
        const noteB = document.createElement(noteTag);
        noteB.setAttribute('note', 'D4');
        noteB.setAttribute('duration', 'quarter');
        noteB.setAttribute('tie', 'end');
        staff.appendChild(noteA);
        staff.appendChild(noteB);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const wide = await readStandaloneConnectors(page);
    expect(wide.count).toBe(0);

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);
    await waitForRedrawCycle(page);

    const narrow = await readStandaloneConnectors(page);
    expect(narrow.count).toBe(0);
  });

  test('slur across a pitch interval connects the two notes, not the staff edges', async ({
    page,
  }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const pitches = ['C5', 'D5', 'E5', 'F5'];
        pitches.forEach((pitch, index) => {
          const note = document.createElement(noteTag);
          note.setAttribute('note', pitch);
          note.setAttribute('duration', 'eighth');
          if (index === 0) {
            note.setAttribute('slur', 'start');
          }
          if (index === pitches.length - 1) {
            note.setAttribute('slur', 'end');
          }
          staff.appendChild(note);
        });
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const geometry = await readSlurGeometry(page);

    expect(geometry.pathCount).toBe(1);
    const [slur] = geometry.pathRects;
    const firstNoteCenter = geometry.noteCenters[0];
    const lastNoteCenter =
      geometry.noteCenters[geometry.noteCenters.length - 1];

    expect(Math.abs(slur.left - firstNoteCenter)).toBeLessThan(20);
    expect(Math.abs(slur.right - lastNoteCenter)).toBeLessThan(20);
    // A slur split across rows would run one half to the staff's right edge.
    expect(geometry.staffRight - slur.right).toBeGreaterThan(40);
  });

  test('nested slurs each render as a single curve', async ({ page }) => {
    const positionedAtStart = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const pitches = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'];
        const slurRoles: Record<number, string> = {
          0: 'start',
          1: 'start',
          3: 'end',
          7: 'end',
        };
        pitches.forEach((pitch, index) => {
          const note = document.createElement(noteTag);
          note.setAttribute('note', pitch);
          note.setAttribute('duration', 'eighth');
          if (slurRoles[index] !== undefined) {
            note.setAttribute('slur', slurRoles[index]);
          }
          staff.appendChild(note);
        });
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positionedAtStart;
    await waitForRedrawCycle(page);

    const geometry = await readSlurGeometry(page);

    expect(geometry.pathCount).toBe(2);
    for (const slur of geometry.pathRects) {
      expect(geometry.staffRight - slur.right).toBeGreaterThan(40);
      expect(slur.left - geometry.staffLeft).toBeGreaterThan(40);
    }
    const widths = geometry.pathRects
      .map((rect) => rect.width)
      .sort((a, b) => a - b);
    expect(widths[1]).toBeGreaterThan(widths[0]);
  });
});

test.describe(`${MUSIC_STAFF} slurs and articulation`, () => {
  async function readSlurAndMarks(
    page: Page
  ): Promise<{ slurStartY: number; marksBottom: number | null }> {
    return page.evaluate(
      ({ staffTag, noteTag }) => {
        const staff = document.querySelector(staffTag);
        const path = staff?.shadowRoot
          ?.querySelector('.standalone-connectors-overlay')
          ?.querySelector('path');
        if (!path) {
          throw new Error('slur missing');
        }
        const marks = document
          .querySelector(noteTag)
          ?.shadowRoot?.querySelector('.articulations');
        // The curve's first point, in client space.
        const start = path.getPointAtLength(0);
        const matrix = path.getScreenCTM();
        if (matrix === null) {
          throw new Error('slur not laid out');
        }
        return {
          slurStartY: new DOMPoint(start.x, start.y).matrixTransform(matrix).y,
          marksBottom: marks ? marks.getBoundingClientRect().bottom : null,
        };
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
  }

  test('a slur moves outside marks added to its first note', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const staff = document.createElement(staffTag);
        // E4 stems up, so the marks and the slur sit below.
        for (let index = 0; index < 4; index++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'E4');
          note.setAttribute('duration', 'eighth');
          if (index === 0) {
            note.setAttribute('slur', 'start');
          }
          if (index === 3) {
            note.setAttribute('slur', 'end');
          }
          staff.appendChild(note);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);
    const before = await readSlurAndMarks(page);
    expect(before.marksBottom).toBeNull();

    await page.evaluate((noteTag) => {
      document
        .querySelector(noteTag)
        ?.setAttribute('articulation', 'accent-portato');
    }, MUSIC_NOTE);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const after = await readSlurAndMarks(page);

    expect(after.marksBottom).not.toBeNull();
    expect(after.slurStartY).toBeGreaterThan(before.slurStartY);
    expect(after.slurStartY).toBeGreaterThan(after.marksBottom as number);
  });
});

test.describe(`${MUSIC_STAFF} slurs over the notes they span`, () => {
  test('lowering an inner note deepens the slur past its head, and raising it restores the slur', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const staff = document.createElement(staffTag);
        for (let index = 0; index < 4; index++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'A');
          note.setAttribute('octave', '4');
          note.setAttribute('duration', 'quarter');
          if (index === 0) {
            note.setAttribute('slur', 'start');
          }
          if (index === 3) {
            note.setAttribute('slur', 'end');
          }
          staff.appendChild(note);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const read = () =>
      page.evaluate(
        ({ staffTag, noteTag }) => {
          const path = document
            .querySelector(staffTag)
            ?.shadowRoot?.querySelector(
              '.standalone-connectors-overlay path'
            ) as SVGPathElement | null;
          const head = document
            .querySelectorAll(noteTag)[1]
            .shadowRoot?.querySelector('.head');
          const matrix = path?.getScreenCTM();
          if (!path || !head || !matrix) {
            throw new Error('slur or head missing');
          }
          const headRect = head.getBoundingClientRect();
          const total = path.getTotalLength();
          const points = Array.from({ length: 201 }, (_, i) => {
            const { x, y } = path.getPointAtLength((total * i) / 200);
            return new DOMPoint(x, y).matrixTransform(matrix);
          });
          const underHead = points.filter(
            ({ x }) => x >= headRect.left && x <= headRect.right
          );
          return {
            d: path.getAttribute('d'),
            gap: Math.min(...underHead.map(({ y }) => y)) - headRect.bottom,
          };
        },
        { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
      );
    const setInnerNote = async (note: string): Promise<void> => {
      await page.evaluate(
        ({ noteTag, value }) =>
          document.querySelectorAll(noteTag)[1].setAttribute('note', value),
        { noteTag: MUSIC_NOTE, value: note }
      );
      await waitForRedrawCycle(page);
      await waitForRedrawCycle(page);
    };

    const before = await read();
    await setInnerNote('C');
    const lowered = await read();
    expect(lowered.d).not.toBe(before.d);
    expect(lowered.gap).toBeGreaterThan(0);

    await setInnerNote('A');
    expect((await read()).d).toBe(before.d);
  });
});

test.describe(`${MUSIC_STAFF} slurs over mixed stems`, () => {
  test('a slur moves above when one note inside turns its stem down, and back when it turns up', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const staff = document.createElement(staffTag);
        for (let index = 0; index < 4; index++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'F');
          note.setAttribute('octave', '4');
          note.setAttribute('duration', 'quarter');
          if (index === 0) {
            note.setAttribute('slur', 'start');
          }
          if (index === 3) {
            note.setAttribute('slur', 'end');
          }
          staff.appendChild(note);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);

    // The slur's middle against the first note's head.
    const isAbove = () =>
      page.evaluate(
        ({ staffTag, noteTag }) => {
          const path = document
            .querySelector(staffTag)
            ?.shadowRoot?.querySelector(
              '.standalone-connectors-overlay path'
            ) as SVGPathElement | null;
          const head = document
            .querySelector(noteTag)
            ?.shadowRoot?.querySelector('.head');
          const matrix = path?.getScreenCTM();
          if (!path || !head || !matrix) {
            throw new Error('slur or head missing');
          }
          const { x, y } = path.getPointAtLength(path.getTotalLength() / 2);
          return (
            new DOMPoint(x, y).matrixTransform(matrix).y <
            head.getBoundingClientRect().top
          );
        },
        { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
      );
    const setInnerNote = async (
      note: string,
      octave: string
    ): Promise<void> => {
      await page.evaluate(
        ({ noteTag, value }) => {
          const inner = document.querySelectorAll(noteTag)[1];
          inner.setAttribute('note', value.note);
          inner.setAttribute('octave', value.octave);
        },
        { noteTag: MUSIC_NOTE, value: { note, octave } }
      );
      await waitForRedrawCycle(page);
      await waitForRedrawCycle(page);
    };

    expect(await isAbove()).toBe(false);
    await setInnerNote('D', '5');
    expect(await isAbove()).toBe(true);
    await setInnerNote('F', '4');
    expect(await isAbove()).toBe(false);
  });
});

test.describe(`${MUSIC_STAFF} breath marks`, () => {
  async function readGap(
    page: Page
  ): Promise<{ markCenter: number; leftRight: number; rightLeft: number }> {
    return page.evaluate(
      ({ staffTag, noteTag }) => {
        const mark = document
          .querySelector(staffTag)
          ?.shadowRoot?.querySelector('.breath-marks-container .breath-mark');
        if (!mark) {
          throw new Error('breath mark missing');
        }
        const markRect = mark.getBoundingClientRect();
        const notes = Array.from(document.querySelectorAll(noteTag));
        return {
          markCenter: markRect.left + markRect.width / 2,
          leftRight: notes[1].getBoundingClientRect().right,
          rightLeft: notes[2].getBoundingClientRect().left,
        };
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
  }

  test('a breath mark stays centred in the gap after its note as the staff resizes', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '700px';
        const staff = document.createElement(staffTag);
        ['E4', 'F4', 'G4', 'A4'].forEach((pitch, index) => {
          const note = document.createElement(noteTag);
          note.setAttribute('note', pitch);
          note.setAttribute('duration', 'quarter');
          if (index === 1) {
            note.setAttribute('breath-mark', 'tick');
          }
          staff.appendChild(note);
        });
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);
    const wide = await readGap(page);

    await resizeHost(page, 400);
    await waitForRedrawCycle(page);
    const narrow = await readGap(page);

    for (const gap of [wide, narrow]) {
      expect(gap.markCenter).toBeGreaterThan(gap.leftRight);
      expect(gap.markCenter).toBeLessThan(gap.rightLeft);
      expect(
        Math.abs(gap.markCenter - (gap.leftRight + gap.rightLeft) / 2)
      ).toBeLessThan(1);
    }
    expect(narrow.markCenter).toBeLessThan(wide.markCenter);
  });
});

test.describe(`${MUSIC_STAFF} swells`, () => {
  async function readSwells(
    page: Page
  ): Promise<
    { wedges: number; left: number; right: number; gapCenter: number }[]
  > {
    return page.evaluate((staffTag) => {
      const swells = Array.from(
        document
          .querySelector(staffTag)
          ?.shadowRoot?.querySelectorAll('.dynamics-container .swell') ?? []
      );
      return swells.map((swell) => {
        const rect = swell.getBoundingClientRect();
        const wedges = Array.from(swell.querySelectorAll('.hairpin')).map(
          (wedge) => wedge.getBoundingClientRect()
        );
        return {
          wedges: wedges.length,
          left: rect.left,
          right: rect.right,
          gapCenter: (wedges[0].right + wedges[wedges.length - 1].left) / 2,
        };
      });
    }, MUSIC_STAFF);
  }

  test('toggling swell adds and removes its two wedges, which span the note and keep their gap centred as the staff resizes', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const staff = document.createElement(staffTag);
        for (const pitch of ['E4', 'G4']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', pitch);
          note.setAttribute('duration', 'half');
          staff.appendChild(note);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);
    expect(await readSwells(page)).toHaveLength(0);

    await page.evaluate((noteTag) => {
      document.querySelector(noteTag)?.setAttribute('swell', '');
    }, MUSIC_NOTE);
    await waitForRedrawCycle(page);
    const [swell] = await readSwells(page);
    const notes = await readNoteLefts(page);
    expect(swell.wedges).toBe(2);
    expect(swell.left).toBeGreaterThanOrEqual(notes[0] - 1);
    expect(swell.right).toBeLessThan(notes[1]);
    expect(swell.gapCenter).toBeCloseTo((swell.left + swell.right) / 2, 0);

    await resizeHost(page, 400);
    await waitForRedrawCycle(page);
    const [narrow] = await readSwells(page);
    const narrowNotes = await readNoteLefts(page);
    expect(narrow.right - narrow.left).toBeLessThan(swell.right - swell.left);
    expect(narrow.right).toBeLessThan(narrowNotes[1]);
    expect(narrow.gapCenter).toBeCloseTo((narrow.left + narrow.right) / 2, 0);

    await page.evaluate((noteTag) => {
      document.querySelector(noteTag)?.removeAttribute('swell');
    }, MUSIC_NOTE);
    await waitForRedrawCycle(page);
    expect(await readSwells(page)).toHaveLength(0);
  });
});

test.describe(`${MUSIC_STAFF} rests`, () => {
  test('rest elements position left-to-right among pitched notes', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const noteA = document.createElement(noteTag);
        noteA.setAttribute('note', 'C4');
        noteA.setAttribute('duration', 'quarter');
        const rest = document.createElement(restTag);
        rest.setAttribute('duration', 'quarter');
        const noteB = document.createElement(noteTag);
        noteB.setAttribute('note', 'E4');
        noteB.setAttribute('duration', 'quarter');
        staff.appendChild(noteA);
        staff.appendChild(rest);
        staff.appendChild(noteB);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE, restTag: MUSIC_REST }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const lefts = await page.evaluate(
      ({ noteTag, restTag }) => {
        const notes = Array.from(
          document.querySelectorAll(`${noteTag}, ${restTag}`)
        );
        return notes.map((n) => n.getBoundingClientRect().left);
      },
      { noteTag: MUSIC_NOTE, restTag: MUSIC_REST }
    );
    expect(lefts.length).toBe(3);
    for (let i = 1; i < lefts.length; i++) {
      expect(lefts[i]).toBeGreaterThan(lefts[i - 1]);
    }
  });

  test('rest element renders a rest SVG in the shadow DOM', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const rest = document.createElement(restTag);
        rest.setAttribute('duration', 'whole');
        staff.appendChild(rest);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, restTag: MUSIC_REST }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const hasRestSvg = await page.evaluate((restTag) => {
      const restEl = document.querySelector(restTag);
      if (restEl === null || restEl.shadowRoot === null) {
        return false;
      }
      return restEl.shadowRoot.querySelector('svg.rest') !== null;
    }, MUSIC_REST);
    expect(hasRestSvg).toBe(true);
  });

  test('eighth rest alongside eighth notes produces no beams for the rest', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const noteA = document.createElement(noteTag);
        noteA.setAttribute('note', 'C4');
        noteA.setAttribute('duration', 'eighth');
        const noteB = document.createElement(noteTag);
        noteB.setAttribute('note', 'D4');
        noteB.setAttribute('duration', 'eighth');
        const rest = document.createElement(restTag);
        rest.setAttribute('duration', 'eighth');
        const noteC = document.createElement(noteTag);
        noteC.setAttribute('note', 'E4');
        noteC.setAttribute('duration', 'eighth');
        staff.appendChild(noteA);
        staff.appendChild(noteB);
        staff.appendChild(rest);
        staff.appendChild(noteC);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE, restTag: MUSIC_REST }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const beams = await readBeamShapes(page);
    // The rest breaks the beam run — each pair of eighths before/after the rest
    // may form their own beam, but the rest itself must not be beamed.
    // We simply verify that no beam spans across all 4 elements (width < full staff).
    const staffWidth = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      return staff?.getBoundingClientRect().width ?? 0;
    }, MUSIC_STAFF);
    if (beams.firstBBox !== null) {
      expect(beams.firstBBox.width).toBeLessThan(staffWidth * 0.8);
    }
  });

  test('standalone treble staff with rest children renders without error', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, restTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const staff = document.createElement(staffTag);
        const rest = document.createElement(restTag);
        rest.setAttribute('duration', 'half');
        staff.appendChild(rest);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, restTag: MUSIC_REST }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const staffExists = await page.evaluate(
      (staffTag) => document.querySelector(staffTag) !== null,
      MUSIC_STAFF
    );
    expect(staffExists).toBe(true);
  });
});

test.describe(`${MUSIC_STAFF} tuplets`, () => {
  test('triplet renders a numeral "3" in the tuplets container', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, tupletTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const tuplet = document.createElement(tupletTag);
        tuplet.setAttribute('ratio', '3');
        for (let i = 0; i < 3; i++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'E4');
          note.setAttribute('duration', 'eighth');
          tuplet.appendChild(note);
        }
        staff.appendChild(tuplet);
        host.appendChild(staff);
      },
      {
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const numeralText = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        return null;
      }
      return (
        staff.shadowRoot.querySelector('.tuplet-numeral')?.textContent ?? null
      );
    }, MUSIC_STAFF);
    expect(numeralText).toBe('3');
  });

  test('quintuplet renders numeral "5:4"', async ({ page }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, tupletTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const tuplet = document.createElement(tupletTag);
        tuplet.setAttribute('ratio', '5:4');
        for (let i = 0; i < 5; i++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'C5');
          note.setAttribute('duration', 'sixteenth');
          tuplet.appendChild(note);
        }
        staff.appendChild(tuplet);
        host.appendChild(staff);
      },
      {
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const numeralText = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        return null;
      }
      return (
        staff.shadowRoot.querySelector('.tuplet-numeral')?.textContent ?? null
      );
    }, MUSIC_STAFF);
    expect(numeralText).toBe('5:4');
  });

  test('tuplet bracket repositions on resize', async ({ page }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, tupletTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        const tuplet = document.createElement(tupletTag);
        tuplet.setAttribute('ratio', '3');
        for (let i = 0; i < 3; i++) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'E4');
          note.setAttribute('duration', 'quarter');
          tuplet.appendChild(note);
        }
        staff.appendChild(tuplet);
        host.appendChild(staff);
      },
      {
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const wideBBox = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        return null;
      }
      const group = staff.shadowRoot.querySelector(
        '.tuplet-group'
      ) as SVGGraphicsElement | null;
      if (group === null) {
        return null;
      }
      const bbox = group.getBBox();
      return { x: bbox.x, width: bbox.width };
    }, MUSIC_STAFF);
    expect(wideBBox).not.toBeNull();
    if (wideBBox === null) {
      throw new Error('unreachable');
    }
    expect(wideBBox.width).toBeGreaterThan(0);

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);
    await waitForRedrawCycle(page);

    const narrowBBox = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        return null;
      }
      const group = staff.shadowRoot.querySelector(
        '.tuplet-group'
      ) as SVGGraphicsElement | null;
      if (group === null) {
        return null;
      }
      const bbox = group.getBBox();
      return { x: bbox.x, width: bbox.width };
    }, MUSIC_STAFF);
    expect(narrowBBox).not.toBeNull();
    if (narrowBBox === null) {
      throw new Error('unreachable');
    }
    expect(narrowBBox.width).toBeLessThan(wideBBox.width);
  });

  test('nested tuplet renders two .tuplet-group elements at different Y positions', async ({
    page,
  }) => {
    // Listener and DOM construction must be in the same page.evaluate so the
    // listener is attached before host.appendChild(staff) triggers connectedCallback.
    await page.evaluate(
      ({ staffTag, noteTag, tupletTag }) =>
        new Promise<void>((resolve, reject) => {
          const host = document.getElementById('host');
          if (host === null) {
            throw new Error('host missing');
          }
          const timeoutId = window.setTimeout(
            () => reject(new Error('staff-notes-positioned timeout')),
            2000
          );
          host.addEventListener(
            'staff-notes-positioned',
            () => {
              window.clearTimeout(timeoutId);
              resolve();
            },
            { once: true }
          );
          host.innerHTML = '';
          host.style.width = '800px';
          const staff = document.createElement(staffTag);
          const outer = document.createElement(tupletTag);
          outer.setAttribute('ratio', '5:4');
          const noteA = document.createElement(noteTag);
          noteA.setAttribute('note', 'C5');
          noteA.setAttribute('duration', 'sixteenth');
          const noteB = document.createElement(noteTag);
          noteB.setAttribute('note', 'D5');
          noteB.setAttribute('duration', 'sixteenth');
          const inner = document.createElement(tupletTag);
          inner.setAttribute('ratio', '3');
          for (let i = 0; i < 3; i++) {
            const note = document.createElement(noteTag);
            note.setAttribute('note', 'E5');
            note.setAttribute('duration', 'thirtysecond');
            inner.appendChild(note);
          }
          const noteC = document.createElement(noteTag);
          noteC.setAttribute('note', 'F5');
          noteC.setAttribute('duration', 'sixteenth');
          const noteD = document.createElement(noteTag);
          noteD.setAttribute('note', 'G5');
          noteD.setAttribute('duration', 'sixteenth');
          outer.appendChild(noteA);
          outer.appendChild(noteB);
          outer.appendChild(inner);
          outer.appendChild(noteC);
          outer.appendChild(noteD);
          staff.appendChild(outer);
          host.appendChild(staff);
        }),
      {
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        tupletTag: MUSIC_TUPLET,
      }
    );
    await waitForRedrawCycle(page);

    const groupYPositions = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        return [];
      }
      const groups = Array.from(
        staff.shadowRoot.querySelectorAll('.tuplet-group')
      ) as SVGGraphicsElement[];
      return groups.map((g) => g.getBBox().y);
    }, MUSIC_STAFF);

    expect(groupYPositions.length).toBe(2);
    expect(groupYPositions[0]).not.toBe(groupYPositions[1]);
  });
});

test.describe(`${MUSIC_STAFF} mid-stream clef changes`, () => {
  async function buildStaffWithClefChange(page: Page): Promise<void> {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, clefTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');

        const noteA = document.createElement(noteTag);
        noteA.setAttribute('note', 'C');
        noteA.setAttribute('octave', '5');
        noteA.setAttribute('duration', 'quarter');
        const noteB = document.createElement(noteTag);
        noteB.setAttribute('note', 'E');
        noteB.setAttribute('octave', '5');
        noteB.setAttribute('duration', 'quarter');
        const clef = document.createElement(clefTag);
        clef.setAttribute('clef', 'bass');
        const noteC = document.createElement(noteTag);
        noteC.setAttribute('note', 'C');
        noteC.setAttribute('octave', '3');
        noteC.setAttribute('duration', 'quarter');
        const noteD = document.createElement(noteTag);
        noteD.setAttribute('note', 'E');
        noteD.setAttribute('octave', '3');
        noteD.setAttribute('duration', 'quarter');

        staff.appendChild(noteA);
        staff.appendChild(noteB);
        staff.appendChild(clef);
        staff.appendChild(noteC);
        staff.appendChild(noteD);
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE, clefTag: MUSIC_CLEF }
    );
    await positioned;
    await waitForRedrawCycle(page);
  }

  test('mid-stream clef marker renders and reserves horizontal space between notes', async ({
    page,
  }) => {
    await buildStaffWithClefChange(page);

    const lefts = await page.evaluate(
      ({ noteTag, clefTag }) => {
        const elements = Array.from(
          document.querySelectorAll(`${noteTag}, ${clefTag}`)
        );
        return elements.map((el) => ({
          tag: el.tagName,
          left: el.getBoundingClientRect().left,
        }));
      },
      { noteTag: MUSIC_NOTE, clefTag: MUSIC_CLEF }
    );

    // note, note, clef, note, note — strictly left-to-right, clef included
    expect(lefts.length).toBe(5);
    expect(lefts[2].tag).toBe(MUSIC_CLEF.toUpperCase());
    for (let i = 1; i < lefts.length; i++) {
      expect(lefts[i].left).toBeGreaterThan(lefts[i - 1].left);
    }
  });

  test('notes before and after a mid-stream clef change use different clef Y positions', async ({
    page,
  }) => {
    await buildStaffWithClefChange(page);

    const tops = await page.evaluate((noteTag) => {
      const notes = Array.from(document.querySelectorAll(noteTag));
      return notes.map((n) => (n as HTMLElement).style.top);
    }, MUSIC_NOTE);

    expect(tops.length).toBe(4);
    // C5/E5 (treble) sit well above C3/E3 (bass) in the shared staff
    // coordinate space, so their computed top offsets must differ.
    expect(tops[0]).not.toBe(tops[2]);
    expect(tops[1]).not.toBe(tops[3]);
  });

  test('mid-stream clef change respaces correctly on resize', async ({
    page,
  }) => {
    await buildStaffWithClefChange(page);

    const wideLefts = await page.evaluate(
      ({ noteTag, clefTag }) =>
        Array.from(document.querySelectorAll(`${noteTag}, ${clefTag}`)).map(
          (el) => el.getBoundingClientRect().left
        ),
      { noteTag: MUSIC_NOTE, clefTag: MUSIC_CLEF }
    );

    const positionedAfter = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await positionedAfter.catch(() => undefined);
    await waitForRedrawCycle(page);

    const narrowLefts = await page.evaluate(
      ({ noteTag, clefTag }) =>
        Array.from(document.querySelectorAll(`${noteTag}, ${clefTag}`)).map(
          (el) => el.getBoundingClientRect().left
        ),
      { noteTag: MUSIC_NOTE, clefTag: MUSIC_CLEF }
    );

    expect(narrowLefts.length).toBe(wideLefts.length);
    for (let i = 1; i < narrowLefts.length; i++) {
      expect(narrowLefts[i]).toBeGreaterThan(narrowLefts[i - 1]);
    }
  });
});

test.describe('staves authored as parsed HTML markup', () => {
  test('render without console or page errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });

    await page.goto('./parsed-markup.html');

    // The initial render is driven by a deferred (microtask) slotchange, so it
    // may already have fired by the time this listener could attach — poll the
    // rendered output instead of racing the staff-notes-positioned event.
    await page.waitForFunction(() => {
      const notes = Array.from(document.querySelectorAll('music-note'));
      return (
        notes.length > 0 &&
        notes.every((note) => note.shadowRoot?.querySelector('svg') != null)
      );
    });
    await waitForRedrawCycle(page);

    const rendered = await page.evaluate(() => {
      const svgCount = (selector: string) =>
        Array.from(document.querySelectorAll(selector)).filter(
          (element) => element.shadowRoot?.querySelector('svg') != null
        ).length;
      return {
        notesRendered: svgCount('music-note'),
        totalNotes: document.querySelectorAll('music-note').length,
        guitarTabRendered:
          document
            .querySelector('music-staff-guitar-tab')
            ?.shadowRoot?.querySelector('svg') != null,
        vocalRendered:
          document.querySelector('music-staff-vocal')?.shadowRoot != null,
      };
    });

    expect(errors).toEqual([]);
    expect(rendered.notesRendered).toBe(rendered.totalNotes);
    expect(rendered.guitarTabRendered).toBe(true);
    expect(rendered.vocalRendered).toBe(true);
  });
});

test.describe(`${MUSIC_STAFF} mid-stream clef changes with two voices`, () => {
  test('every voice keeps clear of the clef and stays aligned past it across a resize', async ({
    page,
  }) => {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, clefTag, voiceTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '900px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        staff.setAttribute('time', '4/4');
        const note = (pitch: string, duration: string, accent = false) => {
          const element = document.createElement(noteTag);
          element.setAttribute('note', pitch[0]);
          element.setAttribute('octave', pitch.slice(1));
          element.setAttribute('duration', duration);
          // Keeps same-rhythm notes in the two voices from merging onto
          // one stem.
          if (accent) {
            element.setAttribute('articulation', 'accent');
          }
          return element;
        };
        const voice1 = document.createElement(voiceTag);
        const clef = document.createElement(clefTag);
        clef.setAttribute('clef', 'bass');
        voice1.append(
          note('C5', 'quarter', true),
          clef,
          note('C4', 'quarter', true),
          note('B3', 'quarter', true),
          note('A3', 'quarter', true)
        );
        const voice2 = document.createElement(voiceTag);
        voice2.append(
          note('F4', 'eighth'),
          note('G4', 'eighth'),
          note('E2', 'quarter'),
          note('F2', 'quarter'),
          note('G2', 'quarter')
        );
        staff.append(voice1, voice2);
        host.appendChild(staff);
      },
      {
        staffTag: MUSIC_STAFF,
        noteTag: MUSIC_NOTE,
        clefTag: MUSIC_CLEF,
        voiceTag: MUSIC_VOICE,
      }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const readLayout = () =>
      page.evaluate(
        ({ voiceTag, noteTag, clefTag }) => {
          const voices = Array.from(document.querySelectorAll(voiceTag));
          const notesOf = (voice: Element) =>
            Array.from(voice.querySelectorAll(noteTag)).map((note) =>
              note.getBoundingClientRect()
            );
          const clef = document.querySelector(clefTag);
          if (clef === null || voices.length !== 2) {
            throw new Error('staff not ready');
          }
          const clefRect = clef.getBoundingClientRect();
          return {
            clef: { left: clefRect.left, right: clefRect.right },
            voice1: notesOf(voices[0]).map((rect) => rect.left),
            voice2: notesOf(voices[1]).map((rect) => ({
              left: rect.left,
              right: rect.right,
            })),
          };
        },
        { voiceTag: MUSIC_VOICE, noteTag: MUSIC_NOTE, clefTag: MUSIC_CLEF }
      );

    const expectClearAndAligned = (
      layout: Awaited<ReturnType<typeof readLayout>>
    ) => {
      const [f4, g4, ...afterChange] = layout.voice2;
      for (const before of [f4, g4]) {
        expect(before.right).toBeLessThanOrEqual(layout.clef.left + 0.5);
      }
      afterChange.forEach((after, i) => {
        expect(after.left).toBeGreaterThanOrEqual(layout.clef.right - 0.5);
        expect(Math.abs(after.left - layout.voice1[i + 1])).toBeLessThan(0.5);
      });
    };

    expectClearAndAligned(await readLayout());

    const repositioned = waitForStaffNotesPositioned(page);
    await resizeHost(page, 500);
    await repositioned.catch(() => undefined);
    await waitForRedrawCycle(page);

    expectClearAndAligned(await readLayout());
  });
});

test.describe(`${MUSIC_STAFF} beat-proportional spacing`, () => {
  async function buildStaffWithDurations(
    page: Page,
    durations: DurationType[]
  ): Promise<void> {
    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ staffTag, noteTag, durations }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '800px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');
        const pitches = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        durations.forEach((duration, i) => {
          const note = document.createElement(noteTag);
          note.setAttribute('note', pitches[i % pitches.length]);
          note.setAttribute('octave', '4');
          note.setAttribute('duration', duration);
          staff.appendChild(note);
        });
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE, durations }
    );
    await positioned;
    await waitForRedrawCycle(page);
  }

  async function readNotesAreaBounds(
    page: Page
  ): Promise<{ left: number; right: number }> {
    return page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag) as
        | (Element & { describeEndX: number })
        | null;
      if (staff === null) {
        throw new Error('staff not found');
      }
      const rect = staff.getBoundingClientRect();
      return { left: rect.left + staff.describeEndX, right: rect.right };
    }, MUSIC_STAFF);
  }

  test('an underfull bar leaves trailing space rather than spreading its notes', async ({
    page,
  }) => {
    // two quarter notes in a nominal 4/4 bar — rhythmically half-full.
    // Position is the entry's beat-offset as a fraction of the measure's
    // FIXED capacity (4 beats), not a fraction of "however many entries
    // exist" — note 2 starts at beat 1 of 4, i.e. 25% of the notes area,
    // not 50%.
    await buildStaffWithDurations(page, ['quarter', 'quarter']);

    const lefts = await readNoteLefts(page);
    const { left, right } = await readNotesAreaBounds(page);
    const notesAreaWidth = right - left;

    expect((lefts[1] - left) / notesAreaWidth).toBeCloseTo(0.25, 1);
    // genuine blank staff after the last note, not stretched to fill 100%
    expect(right - lefts[1]).toBeGreaterThan(notesAreaWidth * 0.5);
  });

  test('a full measure spreads its entries across the entire available width', async ({
    page,
  }) => {
    // 4 quarter notes exactly fill a 4/4 measure: beats 0, 1, 2, 3 of 4 ->
    // 0%, 25%, 50%, 75% of the notes area.
    await buildStaffWithDurations(page, [
      'quarter',
      'quarter',
      'quarter',
      'quarter',
    ]);

    const lefts = await readNoteLefts(page);
    const { left, right } = await readNotesAreaBounds(page);
    const notesAreaWidth = right - left;
    const fractions = lefts.map((x) => (x - left) / notesAreaWidth);

    expect(fractions[0]).toBeCloseTo(0, 1);
    expect(fractions[1]).toBeCloseTo(0.25, 1);
    expect(fractions[2]).toBeCloseTo(0.5, 1);
    expect(fractions[3]).toBeCloseTo(0.75, 1);
  });

  test("the last entry's own duration does not affect its position — only the entries before it do", async ({
    page,
  }) => {
    // Beat-proportional, append-only spacing means an entry's x depends only
    // on what comes before it, never on its own duration or what (if
    // anything) follows — the last note's x here should be identical whether
    // it is a half note or an eighth note.
    await buildStaffWithDurations(page, ['quarter', 'quarter', 'half']);
    let lefts = await readNoteLefts(page);
    const lastXWithHalf = lefts[lefts.length - 1];

    await buildStaffWithDurations(page, ['quarter', 'quarter', 'eighth']);
    lefts = await readNoteLefts(page);
    const lastXWithEighth = lefts[lefts.length - 1];

    expect(lastXWithEighth).toBeCloseTo(lastXWithHalf, 0);
  });

  test('resizing reflows an underfull measure proportionally too', async ({
    page,
  }) => {
    await buildStaffWithDurations(page, ['quarter', 'quarter', 'eighth']);
    const wideLefts = await readNoteLefts(page);
    const { left: wideLeft } = await readNotesAreaBounds(page);
    const wideFractions = wideLefts.map((x) => x - wideLeft);

    const repositioned = waitForStaffNotesPositioned(page);
    await resizeHost(page, 400);
    await repositioned;
    await waitForRedrawCycle(page);

    const narrowLefts = await readNoteLefts(page);
    const { left: narrowLeft } = await readNotesAreaBounds(page);
    const narrowFractions = narrowLefts.map((x) => x - narrowLeft);

    // same beat-offsets, same fixed 4/4 capacity, smaller available width ->
    // every entry (after the first, which is always 0) scales down together
    for (let i = 1; i < wideFractions.length; i++) {
      expect(narrowFractions[i]).toBeLessThan(wideFractions[i]);
    }
  });

  test('appending a new entry never moves an already-positioned entry', async ({
    page,
  }) => {
    await buildStaffWithDurations(page, ['quarter']);
    const firstNoteLeftBefore = (await readNoteLefts(page))[0];

    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ noteTag }) => {
        const staff = document.querySelector('music-staff');
        if (staff === null) {
          throw new Error('staff not found');
        }
        const note = document.createElement(noteTag);
        note.setAttribute('note', 'D');
        note.setAttribute('octave', '4');
        note.setAttribute('duration', 'quarter');
        staff.appendChild(note);
      },
      { noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const [firstNoteLeftAfter] = await readNoteLefts(page);
    expect(firstNoteLeftAfter).toBe(firstNoteLeftBefore);
  });

  test('appending notes one at a time never moves earlier ones (direct regression for the reported bug)', async ({
    page,
  }) => {
    await buildStaffWithDurations(page, ['quarter', 'quarter']);
    const lefts1And2 = await readNoteLefts(page);

    const positioned = waitForStaffNotesPositioned(page);
    await page.evaluate(
      ({ noteTag }) => {
        const staff = document.querySelector('music-staff');
        if (staff === null) {
          throw new Error('staff not found');
        }
        const note = document.createElement(noteTag);
        note.setAttribute('note', 'E');
        note.setAttribute('octave', '4');
        note.setAttribute('duration', 'quarter');
        staff.appendChild(note);
      },
      { noteTag: MUSIC_NOTE }
    );
    await positioned;
    await waitForRedrawCycle(page);

    const leftsAfterThird = await readNoteLefts(page);
    expect(leftsAfterThird[0]).toBe(lefts1And2[0]);
    expect(leftsAfterThird[1]).toBe(lefts1And2[1]);
  });
});

test.describe(`${MUSIC_STAFF} stem-direction override`, () => {
  test('forces a same-staff beamed run onto the opposite side from its pitch-driven default, sharing one correctly-positioned beam', async ({
    page,
  }) => {
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'bass');
        // A3/B3/C4 sit above the bass staff's own middle line (D3) — pitch
        // alone would stem these down. stem-direction="up" on all three
        // forces the whole run's stems (and its shared beam) up instead.
        const pitches: [string, string][] = [
          ['A', '3'],
          ['B', '3'],
          ['C', '4'],
        ];
        for (const [note, octave] of pitches) {
          const el = document.createElement(noteTag);
          el.setAttribute('note', note);
          el.setAttribute('octave', octave);
          el.setAttribute('duration', 'eighth');
          el.setAttribute('stem-direction', 'up');
          staff.appendChild(el);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);

    const result = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        throw new Error('staff not ready');
      }
      const notes = Array.from(
        document.querySelectorAll('music-note')
      ) as (HTMLElement & { stemUp: boolean })[];
      const beams = Array.from(
        staff.shadowRoot.querySelectorAll('.beams-container .beam')
      ) as SVGGraphicsElement[];
      const stemRects = notes.map((note) => {
        const stem = note.shadowRoot?.querySelector('.stem');
        return stem?.getBoundingClientRect() ?? null;
      });
      const headRects = notes.map((note) => {
        const head = note.shadowRoot?.querySelector('.head');
        return head?.getBoundingClientRect() ?? null;
      });
      const beamRect = beams[0]?.getBoundingClientRect() ?? null;
      return {
        stemUps: notes.map((n) => n.stemUp),
        beamCount: beams.length,
        beamTop: beamRect?.top ?? null,
        stemTops: stemRects.map((r) => r?.top ?? null),
        headTops: headRects.map((r) => r?.top ?? null),
      };
    }, MUSIC_STAFF);

    expect(result.stemUps).toEqual([true, true, true]);
    // One shared beam for all three notes, not three independent flags.
    expect(result.beamCount).toBe(1);
    expect(result.beamTop).not.toBeNull();
    // A stem-up note's stem extends upward from its notehead (stem top is
    // above — smaller y than — the notehead top), and the shared beam sits
    // above every notehead.
    for (let i = 0; i < 3; i++) {
      expect(result.stemTops[i]).not.toBeNull();
      expect(result.headTops[i]).not.toBeNull();
      expect(result.stemTops[i]).toBeLessThan(result.headTops[i] as number);
      expect(result.beamTop).toBeLessThanOrEqual(
        (result.stemTops[i] as number) + 1
      );
    }
  });
});

test.describe(`${MUSIC_STAFF} glissando`, () => {
  test('renders a straight diagonal line between the two notes, with the hint text near it', async ({
    page,
  }) => {
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');

        const start = document.createElement(noteTag);
        start.setAttribute('note', 'C');
        start.setAttribute('octave', '4');
        start.setAttribute('duration', 'half');
        start.setAttribute('glissando', 'start');
        start.setAttribute('glissando-hint', 'white-key');
        staff.appendChild(start);

        const end = document.createElement(noteTag);
        end.setAttribute('note', 'C');
        end.setAttribute('octave', '6');
        end.setAttribute('duration', 'half');
        end.setAttribute('glissando', 'end');
        staff.appendChild(end);

        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);

    const result = await page.evaluate(
      ({ staffTag, noteTag }) => {
        const staff = document.querySelector(staffTag);
        if (staff === null || staff.shadowRoot === null) {
          throw new Error('staff not ready');
        }
        const overlay = staff.shadowRoot.querySelector(
          '.standalone-connectors-overlay'
        );
        const path = overlay?.querySelector('path') ?? null;
        const text = overlay?.querySelector('text') ?? null;
        const notes = Array.from(staff.querySelectorAll(noteTag));
        return {
          d: path?.getAttribute('d') ?? null,
          textContent: text?.textContent ?? null,
          startRect: notes[0]?.getBoundingClientRect() ?? null,
          endRect: notes[1]?.getBoundingClientRect() ?? null,
        };
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );

    expect(result.d).not.toBeNull();
    // A glissando is a straight line ("M x y L x y"), never a curve ("Q").
    expect(result.d).not.toContain('Q');
    expect(result.d).toMatch(/^M \S+ \S+ L \S+ \S+$/);
    expect(result.textContent).toBe('white-note gliss.');
    expect(result.startRect).not.toBeNull();
    expect(result.endRect).not.toBeNull();
    if (result.startRect === null || result.endRect === null) {
      throw new Error('unreachable');
    }
    // The end note is a 6th above the start note — the line must slope
    // upward (end notehead's top is well above the start's).
    expect(result.endRect.top).toBeLessThan(result.startRect.top - 10);
  });

  test('the hint label clears the line across its own width, not just at its center', async ({
    page,
  }) => {
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host missing');
        }
        host.innerHTML = '';
        host.style.width = '400px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'treble');

        const start = document.createElement(noteTag);
        start.setAttribute('note', 'C');
        start.setAttribute('octave', '4');
        start.setAttribute('duration', 'half');
        start.setAttribute('glissando', 'start');
        start.setAttribute('glissando-hint', 'black-key');
        staff.appendChild(start);

        const end = document.createElement(noteTag);
        end.setAttribute('note', 'C');
        end.setAttribute('octave', '6');
        end.setAttribute('duration', 'half');
        end.setAttribute('glissando', 'end');
        staff.appendChild(end);

        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);

    const result = await page.evaluate((staffTag) => {
      const staff = document.querySelector(staffTag);
      if (staff === null || staff.shadowRoot === null) {
        throw new Error('staff not ready');
      }
      const overlay = staff.shadowRoot.querySelector(
        '.standalone-connectors-overlay'
      );
      const path = overlay?.querySelector('path');
      const text = overlay?.querySelector('text');
      if (!path || !text) {
        throw new Error('connector not rendered');
      }
      const match = /^M (\S+) (\S+) L (\S+) (\S+)$/.exec(
        path.getAttribute('d') ?? ''
      );
      if (!match) {
        throw new Error('unexpected path shape');
      }
      const [, x1, y1, x2, y2] = match.map(Number);
      const textBBox = (text as unknown as SVGGraphicsElement).getBBox();
      const lineYAt = (x: number) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
      return {
        textBottom: textBBox.y + textBBox.height,
        lineYAtTextLeft: lineYAt(textBBox.x),
        lineYAtTextRight: lineYAt(textBBox.x + textBBox.width),
      };
    }, MUSIC_STAFF);

    // Label sits above the line ("above" = smaller y) — its bottom edge
    // must clear the line's y at BOTH ends of its own horizontal span, not
    // just at the line's overall midpoint.
    expect(result.textBottom).toBeLessThan(result.lineYAtTextLeft);
    expect(result.textBottom).toBeLessThan(result.lineYAtTextRight);
  });
});

test.describe('glissando room', () => {
  const build = async (page: Page, notes: string): Promise<void> => {
    await page.evaluate((html) => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host element missing');
      }
      host.style.width = '320px';
      host.innerHTML = `<music-staff clef="treble">${html}</music-staff>`;
    }, notes);
    await waitForRedrawCycle(page);
  };
  const setOnNotes = async (
    page: Page,
    changes: { index: number; name: string; value: string }[]
  ): Promise<void> => {
    await page.evaluate((all) => {
      const notes = document.querySelectorAll('music-note');
      for (const { index, name, value } of all) {
        notes[index].setAttribute(name, value);
      }
    }, changes);
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
  };

  test('an accidental on the end note shortens the line', async ({ page }) => {
    await build(
      page,
      `<music-note note="F" octave="4" duration="half" glissando="start"></music-note>
       <music-note note="A" octave="4" duration="half" glissando="end"></music-note>`
    );
    const lineWidth = () =>
      page.evaluate(
        () =>
          document
            .querySelector('music-staff')
            ?.shadowRoot?.querySelector('.glissando path')
            ?.getBoundingClientRect().width ?? 0
      );
    const plain = await lineWidth();
    expect(plain).toBeGreaterThan(0);
    await setOnNotes(page, [{ index: 1, name: 'note', value: 'A#' }]);
    expect(await lineWidth()).toBeLessThan(plain);
  });

  test('a glissando into an accidental widens a tight gap', async ({
    page,
  }) => {
    // Every second note shows an accidental.
    await build(
      page,
      `<music-note note="F" octave="4" duration="sixteenth"></music-note>
       <music-note note="F#" octave="4" duration="sixteenth"></music-note>`.repeat(
        8
      )
    );
    const gap = () =>
      page.evaluate(() => {
        const [first, second] = Array.from(
          document.querySelectorAll('music-note')
        ).map((note) => note.getBoundingClientRect().left);
        return second - first;
      });
    const plain = await gap();
    await setOnNotes(page, [
      { index: 0, name: 'glissando', value: 'start' },
      { index: 1, name: 'glissando', value: 'end' },
    ]);
    expect(await gap()).toBeGreaterThan(plain);
  });
});

test.describe('pitch bends', () => {
  const build = async (
    page: Page,
    notes: string,
    width: number
  ): Promise<void> => {
    await page.evaluate(
      ({ html, hostWidth }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host element missing');
        }
        host.style.width = `${hostWidth}px`;
        host.innerHTML = `<music-staff clef="treble">${html}</music-staff>`;
      },
      { html: notes, hostWidth: width }
    );
    await waitForRedrawCycle(page);
  };
  const measure = (page: Page) =>
    page.evaluate(() => {
      const lines = Array.from(
        document
          .querySelector('music-staff')
          ?.shadowRoot?.querySelectorAll('.bend-line') ?? []
      );
      const notes = Array.from(document.querySelectorAll('music-note'));
      return {
        lineRights: lines.map((line) => line.getBoundingClientRect().right),
        noteLefts: notes.map((note) => note.getBoundingClientRect().left),
        headLefts: notes.map(
          (note) =>
            note.shadowRoot?.querySelector('.head')?.getBoundingClientRect()
              .left ?? 0
        ),
      };
    });

  test('setting bend draws its line and makes room for it, and unsetting undoes both', async ({
    page,
  }) => {
    await build(
      page,
      `<music-note note="F" octave="4" duration="sixteenth"></music-note>`.repeat(
        16
      ),
      320
    );
    const setBend = async (value: string | null) => {
      await page.evaluate((bend) => {
        const note = document.querySelector('music-note') as Element & {
          bend: string | null;
        };
        note.bend = bend;
      }, value);
      await waitForRedrawCycle(page);
      return measure(page);
    };
    const plain = await setBend(null);
    expect(plain.lineRights).toHaveLength(0);

    const bent = await setBend('down');
    expect(bent.lineRights).toHaveLength(1);
    expect(bent.noteLefts[1] - bent.noteLefts[0]).toBeGreaterThan(
      plain.noteLefts[1] - plain.noteLefts[0]
    );

    expect(await setBend(null)).toEqual(plain);
  });

  test('its line follows the next note as the staff resizes', async ({
    page,
  }) => {
    await build(
      page,
      `<music-note note="A" octave="4" duration="half" bend="up"></music-note>
       <music-note note="A" octave="4" duration="half"></music-note>`,
      800
    );
    const rightAt = async (width: number) => {
      await page.evaluate((value) => {
        (
          document.getElementById('host') as HTMLElement
        ).style.width = `${value}px`;
      }, width);
      await waitForRedrawCycle(page);
      const { lineRights, headLefts } = await measure(page);
      expect(lineRights[0]).toBeLessThan(headLefts[1]);
      return lineRights[0];
    };
    const wide = await rightAt(800);
    expect(await rightAt(400)).toBeLessThan(wide);
    expect(await rightAt(800)).toBe(wide);
  });
});

test.describe('a crowded bar', () => {
  const layOut = (page: Page, html: string, width: number) =>
    page.evaluate(
      ({ markup, hostWidth }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host element missing');
        }
        host.style.width = `${hostWidth}px`;
        host.innerHTML = markup;
      },
      { markup: html, hostWidth: width }
    );
  const headsAndEnds = (page: Page) =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll('music-staff')).map((staff) => ({
        right: staff.getBoundingClientRect().right,
        heads: Array.from(staff.querySelectorAll('music-note')).map((note) => {
          const rect = note.shadowRoot
            ?.querySelector('.head')
            ?.getBoundingClientRect();
          return { left: rect?.left ?? NaN, right: rect?.right ?? NaN };
        }),
      }))
    );
  const note = (duration: string, attributes = '') =>
    `<music-note note="A" octave="4" duration="${duration}" ${attributes}></music-note>`;
  const busyEnd =
    note('half') + note('quarter') + note('sixteenth', '').repeat(4);

  test('keeps its last notes before the barline, and spreads out again when it widens', async ({
    page,
  }) => {
    await layOut(
      page,
      `<music-staff clef="treble" time="4/4">${busyEnd}</music-staff>`,
      240
    );
    await waitForRedrawCycle(page);
    const [narrow] = await headsAndEnds(page);
    expect(Math.max(...narrow.heads.map(({ right }) => right))).toBeLessThan(
      narrow.right
    );
    const halfToQuarter = (heads: { left: number }[]) =>
      (heads[1].left - heads[0].left) / (heads[2].left - heads[1].left);
    expect(halfToQuarter(narrow.heads)).toBeGreaterThan(1.5);

    await page.evaluate(() => {
      (document.getElementById('host') as HTMLElement).style.width = '900px';
    });
    await waitForRedrawCycle(page);
    const [wide] = await headsAndEnds(page);
    expect(halfToQuarter(wide.heads)).toBeCloseTo(2, 1);
  });

  test('keeps every staff of the measure aligned with the crowded one', async ({
    page,
  }) => {
    await layOut(
      page,
      `<music-measure><music-staff clef="treble" time="4/4">${busyEnd}</music-staff>
       <music-staff clef="treble" time="4/4">${note('half')}${note(
        'quarter'
      )}${note('quarter')}</music-staff></music-measure>`,
      240
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const aligned = async () => {
      const [busy, sparse] = await headsAndEnds(page);
      [0, 1, 2].forEach((i) =>
        expect(sparse.heads[i].left).toBeCloseTo(busy.heads[i].left, 0)
      );
      return busy;
    };
    const crowded = await aligned();
    expect(Math.max(...crowded.heads.map(({ right }) => right))).toBeLessThan(
      crowded.right
    );

    await page.evaluate(() => {
      const [staff] = Array.from(document.querySelectorAll('music-staff'));
      Array.from(staff.querySelectorAll('[duration="sixteenth"]'))
        .slice(1)
        .forEach((extra) => extra.remove());
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const relaxed = await aligned();
    expect(relaxed.heads[2].left).toBeGreaterThan(crowded.heads[2].left);
  });

  test('a staff with no measure stops shrinking where its notes would overrun, until some are removed', async ({
    page,
  }) => {
    await layOut(
      page,
      `<music-staff clef="treble" time="4/4">${busyEnd}</music-staff>`,
      900
    );
    await waitForRedrawCycle(page);
    await resizeHost(page, 100);
    await waitForRedrawCycle(page);
    const [full] = await headsAndEnds(page);
    expect(Math.max(...full.heads.map(({ right }) => right))).toBeLessThan(
      full.right
    );

    await page.evaluate(() => {
      Array.from(document.querySelectorAll('[duration="sixteenth"]')).forEach(
        (extra) => extra.remove()
      );
    });
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const [fewer] = await headsAndEnds(page);
    expect(fewer.right).toBeLessThan(full.right);
    expect(Math.max(...fewer.heads.map(({ right }) => right))).toBeLessThan(
      fewer.right
    );
  });

  test('a bar with short last notes takes more of its row instead of squeezing the earlier ones', async ({
    page,
  }) => {
    const shortEnd = note('half') + note('eighth').repeat(4);
    await layOut(
      page,
      `<music-composition time="4/4" clef="treble"><music-measure><music-staff>${shortEnd}</music-staff></music-measure>
       <music-measure><music-staff>${note(
         'whole'
       )}</music-staff></music-measure>
       <music-measure><music-staff>${note(
         'whole'
       )}</music-staff></music-measure></music-composition>`,
      620
    );
    await waitForRedrawCycle(page);
    await waitForRedrawCycle(page);
    const [busy] = await headsAndEnds(page);
    expect(
      (busy.heads[1].left - busy.heads[0].left) /
        (busy.heads[2].left - busy.heads[1].left)
    ).toBeCloseTo(4, 0);
  });

  test('short notes early on one staff push the same beat on the others, until there is room', async ({
    page,
  }) => {
    const four = note('sixteenth').repeat(4);
    await layOut(
      page,
      `<music-measure><music-staff clef="treble" time="2/4">${four}${note(
        'quarter'
      )}</music-staff>
       <music-staff clef="treble" time="2/4">${note(
         'quarter'
       )}${four}</music-staff></music-measure>`,
      150
    );
    const secondBeats = async () => {
      await waitForRedrawCycle(page);
      await waitForRedrawCycle(page);
      const [early, late] = await headsAndEnds(page);
      expect(late.heads[1].left).toBeCloseTo(early.heads[4].left, 0);
      expect(late.heads[4].right).toBeLessThan(late.right);
      return (
        (late.heads[1].left - late.heads[0].left) /
        (late.right - late.heads[0].left)
      );
    };
    const narrow = await secondBeats();
    await resizeHost(page, 700);
    expect(await secondBeats()).toBeCloseTo(0.5, 1);
    await resizeHost(page, 150);
    expect(await secondBeats()).toBeCloseTo(narrow, 2);
  });

  test('a staff with a width of its own outgrows it, up to its container, before moving notes', async ({
    page,
  }) => {
    await layOut(
      page,
      `<music-staff clef="treble" time="4/4" style="width: 250px">${busyEnd}</music-staff>`,
      900
    );
    await waitForRedrawCycle(page);
    const [roomy] = await headsAndEnds(page);
    expect(
      (roomy.heads[1].left - roomy.heads[0].left) /
        (roomy.heads[2].left - roomy.heads[1].left)
    ).toBeCloseTo(2, 1);

    await resizeHost(page, 300);
    const [tight] = await headsAndEnds(page);
    const hostRight = await page.evaluate(
      () => document.getElementById('host')?.getBoundingClientRect().right ?? 0
    );
    expect(tight.right).toBeLessThanOrEqual(hostRight + 1);
    expect(Math.max(...tight.heads.map(({ right }) => right))).toBeLessThan(
      tight.right
    );
  });

  test('a bend on a short last note finds room', async ({ page }) => {
    await layOut(
      page,
      `<music-measure><music-staff clef="treble" time="4/4">${note(
        'half'
      )}${note('quarter')}${note('sixteenth').repeat(3)}${note(
        'sixteenth',
        'bend="down"'
      )}</music-staff></music-measure>`,
      320
    );
    await waitForRedrawCycle(page);
    const line = await page.evaluate(() => {
      const staff = document.querySelector('music-staff');
      return {
        right:
          staff?.shadowRoot
            ?.querySelector('.bend-line')
            ?.getBoundingClientRect().right ?? NaN,
        staffRight: staff?.getBoundingClientRect().right ?? NaN,
      };
    });
    expect(line.right).toBeLessThan(line.staffRight);
  });
});

test.describe('glissando labels', () => {
  test('a label near the end of the bar shifts left as the staff narrows and returns as it widens', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host element missing');
      }
      host.innerHTML = `<music-staff clef="treble">
        <music-note note="C" octave="5" duration="dotted-half"></music-note>
        <music-note note="C" octave="5" duration="quarter" glissando-label="bend pitch by a ¼-tone"></music-note>
      </music-staff>`;
    });
    const at = async (width: number) => {
      await page.evaluate((value) => {
        (
          document.getElementById('host') as HTMLElement
        ).style.width = `${value}px`;
      }, width);
      await waitForRedrawCycle(page);
      return page.evaluate(() => {
        const staff = document.querySelector('music-staff');
        const label = staff?.shadowRoot
          ?.querySelector('.glissando-label')
          ?.getBoundingClientRect();
        const head = document
          .querySelectorAll('music-note')[1]
          .shadowRoot?.querySelector('.head')
          ?.getBoundingClientRect();
        return {
          fromHead: (label?.left ?? NaN) - (head?.left ?? NaN),
          overrun:
            (label?.right ?? NaN) -
            (staff?.getBoundingClientRect().right ?? NaN),
        };
      });
    };
    const wide = await at(900);
    const narrow = await at(300);
    expect(narrow.fromHead).toBeLessThan(wide.fromHead);
    expect(narrow.overrun).toBeLessThanOrEqual(0);
    expect(await at(900)).toEqual(wide);
  });
});

test.describe('quarter-tone arrows under a beam', () => {
  test('the beam rises to clear an arrow and returns without it', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host element missing');
      }
      host.style.width = '600px';
      host.innerHTML = `<music-staff clef="treble">
        <music-note note="F" octave="4" duration="sixteenth"></music-note>
        <music-note note="G" octave="4" duration="sixteenth"></music-note>
        <music-note note="Ab" octave="4" duration="sixteenth"></music-note>
        <music-note note="B" octave="4" duration="sixteenth"></music-note>
      </music-staff>`;
    });
    await waitForRedrawCycle(page);

    const overlapAfter = async (quarterTone: 'up' | null) => {
      await page.evaluate((value) => {
        const note = document.querySelectorAll('music-note')[2] as Element & {
          quarterTone: 'up' | null;
        };
        note.quarterTone = value;
      }, quarterTone);
      await waitForRedrawCycle(page);
      return page.evaluate(() => {
        const staff = document.querySelector('music-staff');
        const beams = Array.from(
          staff?.shadowRoot?.querySelectorAll('.beams-container .beam') ?? []
        ).map((beam) => beam.getBoundingClientRect());
        const arrow = document
          .querySelectorAll('music-note')[2]
          .shadowRoot?.querySelector('.accidental-arrow path')
          ?.getBoundingClientRect();
        return {
          beamTop: Math.min(...beams.map((beam) => beam.top)),
          beamBottom: Math.max(...beams.map((beam) => beam.bottom)),
          arrowTop: arrow?.top ?? null,
        };
      });
    };

    const plain = await overlapAfter(null);
    expect(plain.arrowTop).toBeNull();

    const arrowed = await overlapAfter('up');
    expect(arrowed.beamTop).toBeLessThan(plain.beamTop);
    expect(arrowed.beamBottom).toBeLessThanOrEqual(arrowed.arrowTop ?? 0);

    const restored = await overlapAfter(null);
    expect(restored).toEqual(plain);
  });
});

test.describe('unpitched notes', () => {
  test('marking a note unpitched moves it above the stave and drops its accidental, and back', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.getElementById('host');
      if (host === null) {
        throw new Error('host element missing');
      }
      host.style.width = '600px';
      host.innerHTML = `<music-staff clef="treble">
        <music-note note="F#" octave="4" duration="quarter"></music-note>
        <music-note note="F" octave="4" duration="quarter"></music-note>
      </music-staff>`;
    });
    await waitForRedrawCycle(page);

    const read = async (unpitched: string | null) => {
      await page.evaluate((value) => {
        const note = document.querySelector('music-note');
        if (value === null) {
          note?.removeAttribute('unpitched');
        } else {
          note?.setAttribute('unpitched', value);
        }
      }, unpitched);
      await waitForRedrawCycle(page);
      return page.evaluate(() => {
        const [first, second] = Array.from(
          document.querySelectorAll('music-note')
        );
        const topLine =
          document
            .querySelector('music-staff')
            ?.shadowRoot?.querySelector('.staff-container')
            ?.getBoundingClientRect().top ?? 0;
        return {
          headCenter: (() => {
            const head = first.shadowRoot
              ?.querySelector('.head')
              ?.getBoundingClientRect();
            return (
              (head === undefined ? 0 : (head.top + head.bottom) / 2) - topLine
            );
          })(),
          ownAccidental:
            first.shadowRoot?.querySelector('.accidental') !== null,
          nextAccidental:
            second.shadowRoot?.querySelector('.accidental') !== null,
        };
      });
    };

    const pitched = await read(null);
    expect(pitched.ownAccidental).toBe(true);
    expect(pitched.nextAccidental).toBe(true);

    const unpitched = await read('top');
    expect(unpitched.headCenter).toBeLessThan(0);
    expect(pitched.headCenter).toBeGreaterThan(0);
    expect(unpitched.ownAccidental).toBe(false);
    expect(unpitched.nextAccidental).toBe(false);

    const back = await read(null);
    expect(back).toEqual(pitched);
  });
});

test.describe(`${MUSIC_STAFF} C clefs`, () => {
  test('changing the clef from bass to tenor re-lays its notes and key signature', async ({
    page,
  }) => {
    await page.evaluate(
      ({ staffTag, noteTag }) => {
        const host = document.getElementById('host');
        if (host === null) {
          throw new Error('host element missing');
        }
        host.innerHTML = '';
        host.style.width = '600px';
        const staff = document.createElement(staffTag);
        staff.setAttribute('clef', 'bass');
        staff.setAttribute('key-sig', 'A');
        staff.setAttribute('time', '2/4');
        for (const octave of ['4', '3']) {
          const note = document.createElement(noteTag);
          note.setAttribute('note', 'A');
          note.setAttribute('octave', octave);
          note.setAttribute('duration', 'quarter');
          staff.appendChild(note);
        }
        host.appendChild(staff);
      },
      { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
    );
    await waitForRedrawCycle(page);

    const read = () =>
      page.evaluate(
        ({ staffTag, noteTag }) => {
          const staff = document.querySelector(staffTag);
          if (staff === null || staff.shadowRoot === null) {
            throw new Error('staff not ready');
          }
          return {
            tops: Array.from(document.querySelectorAll(noteTag)).map(
              (note) => (note as HTMLElement).style.top
            ),
            keys: Array.from(
              staff.shadowRoot.querySelectorAll('.key-signature > svg')
            ).map((glyph) => glyph.getAttribute('transform')),
            cClef: staff.shadowRoot.querySelector('.c-clef') !== null,
          };
        },
        { staffTag: MUSIC_STAFF, noteTag: MUSIC_NOTE }
      );

    const bass = await read();
    expect(bass.cClef).toBe(false);
    expect(bass.keys).toHaveLength(3);

    await page.evaluate((staffTag) => {
      document.querySelector(staffTag)?.setAttribute('clef', 'tenor');
    }, MUSIC_STAFF);
    await waitForRedrawCycle(page);

    const tenor = await read();
    expect(tenor.cClef).toBe(true);
    expect(tenor.keys).toHaveLength(3);
    expect(tenor.keys).not.toEqual(bass.keys);
    expect(tenor.tops).not.toEqual(bass.tops);

    await page.evaluate((staffTag) => {
      document.querySelector(staffTag)?.setAttribute('clef', 'bass');
    }, MUSIC_STAFF);
    await waitForRedrawCycle(page);
    expect(await read()).toEqual(bass);
  });
});
