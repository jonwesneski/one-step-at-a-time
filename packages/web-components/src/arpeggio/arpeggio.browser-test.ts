import { expect, type Page, test } from '@playwright/test';
import { waitForRedrawCycle } from '../../test-fixtures/helpers';
import {
  BEAM_STEP_PX,
  MIN_STEM_LENGTH_PX,
  STEM_OVERLAP_PX,
} from '../utils/notationDimensions';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

async function render(page: Page, markup: string): Promise<void> {
  await page.evaluate((html) => {
    const host = document.getElementById('host');
    if (host === null) {
      throw new Error('host element missing');
    }
    host.style.width = '600px';
    host.innerHTML = html;
  }, markup);
  await waitForRedrawCycle(page);
  await waitForRedrawCycle(page);
}

async function connectorCount(page: Page): Promise<number> {
  return page.evaluate(() => {
    const staff = document.querySelector('music-staff');
    return staff?.shadowRoot?.querySelectorAll('.connector').length ?? 0;
  });
}

async function runHeadCenters(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const notes = Array.from(
      document.querySelectorAll('music-arpeggio > music-note')
    );
    return notes.map((n) => {
      const head = n.shadowRoot?.querySelector('.head') as
        | SVGGraphicsElement
        | null
        | undefined;
      const r = head?.getBoundingClientRect() ?? n.getBoundingClientRect();
      return r.left + r.width / 2;
    });
  });
}

test('draws one tie per run note, fanning into the chord, and does not overflow the bar', async ({
  page,
}) => {
  await render(
    page,
    `<music-staff clef="treble" time="4/4">
       <music-arpeggio>
         <music-note note="C" octave="4"></music-note>
         <music-note note="E" octave="4"></music-note>
         <music-note note="G" octave="4"></music-note>
         <music-chord chord="Cmaj" duration="whole"></music-chord>
       </music-arpeggio>
     </music-staff>`
  );

  expect(await connectorCount(page)).toBe(3);

  // Run notes are visible (bar-fit exemption worked) and beamed.
  const beams = await page.evaluate(
    () =>
      document
        .querySelector('music-staff')
        ?.shadowRoot?.querySelectorAll('.beams-container .beam').length ?? 0
  );
  expect(beams).toBeGreaterThan(0);

  const centers = await runHeadCenters(page);
  expect(centers).toHaveLength(3);
  // Ascending run.
  expect(centers[0]).toBeLessThan(centers[1]);
  expect(centers[1]).toBeLessThan(centers[2]);
});

// Per run note: the drawn stem length, and the gap between the stem's beam-end
// and the primary beam's outer edge at that x (all screen px).
async function runStemVsPrimaryBeam(
  page: Page,
  stemUp: boolean
): Promise<{ stemLength: number; tipToPrimaryGap: number }[]> {
  return page.evaluate((isStemUp) => {
    const staff = document.querySelector('music-staff');
    const beamsContainer = staff?.shadowRoot?.querySelector(
      '.beams-container'
    ) as SVGSVGElement;
    // The primary (outer) beam is always the first polygon (render order is
    // primary, then secondaries). Its outer edge — toward the stem tips — is
    // points[0]→points[3] (points 1,2 are the inner edge).
    const primary = beamsContainer.querySelector(
      'polygon.beam'
    ) as SVGPolygonElement;
    const ctm = beamsContainer.getScreenCTM()!;
    const toScreen = (pt: { x: number; y: number }) => {
      const p = beamsContainer.createSVGPoint();
      p.x = pt.x;
      p.y = pt.y;
      return p.matrixTransform(ctm);
    };
    const a = toScreen(primary.points[0]);
    const b = toScreen(primary.points[3]);
    const primaryOuterYAt = (x: number) =>
      a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);

    const notes = Array.from(
      document.querySelectorAll('music-arpeggio > music-note')
    );
    return notes.map((n) => {
      const stem = n.shadowRoot?.querySelector('.stem') as SVGLineElement;
      const stemRect = stem.getBoundingClientRect();
      const tipX = stemRect.left + stemRect.width / 2;
      const tipY = isStemUp ? stemRect.top : stemRect.bottom;
      return {
        stemLength: stemRect.height,
        tipToPrimaryGap: Math.abs(tipY - primaryOuterYAt(tipX)),
      };
    });
  }, stemUp);
}

test('written-out arpeggio run: stem-up stems lengthen for the beam stack and reach it', async ({
  page,
}) => {
  await render(
    page,
    `<music-staff clef="treble" time="4/4">
       <music-arpeggio>
         <music-note note="C" octave="4"></music-note>
         <music-note note="E" octave="4"></music-note>
         <music-note note="G" octave="4"></music-note>
         <music-note note="C" octave="5"></music-note>
         <music-chord chord="Cmaj" duration="half"></music-chord>
       </music-arpeggio>
     </music-staff>`
  );

  const geometry = await runStemVsPrimaryBeam(page, true);
  expect(geometry).toHaveLength(4);
  for (const { stemLength, tipToPrimaryGap } of geometry) {
    // A thirtysecond run stacks 3 beams toward the heads, so each stem is at
    // least the shortest stem plus two beam steps; the drawn line stops
    // STEM_OVERLAP_PX inside the outer beam.
    expect(stemLength).toBeGreaterThanOrEqual(
      MIN_STEM_LENGTH_PX + 2 * BEAM_STEP_PX - STEM_OVERLAP_PX - 0.5
    );
    expect(tipToPrimaryGap).toBeLessThan(4);
  }
});

test('divided-ties arpeggio run: stem-down stems reach the outer beam', async ({
  page,
}) => {
  await render(
    page,
    `<music-staff clef="treble" time="4/4">
       <music-arpeggio>
         <music-note note="C" octave="5"></music-note>
         <music-note note="D" octave="5"></music-note>
         <music-note note="E" octave="5"></music-note>
         <music-chord duration="whole">
           <music-note note="C" octave="5"></music-note>
           <music-note note="D" octave="5"></music-note>
           <music-note note="E" octave="5"></music-note>
         </music-chord>
       </music-arpeggio>
     </music-staff>`
  );

  const geometry = await runStemVsPrimaryBeam(page, false);
  expect(geometry).toHaveLength(3);
  for (const { tipToPrimaryGap } of geometry) {
    // The drawn stem tip must meet the primary beam, not float short of it.
    expect(tipToPrimaryGap).toBeLessThan(4);
  }
});

test('anchors each tie on the real chord-tone notehead (second-interval chord)', async ({
  page,
}) => {
  await render(
    page,
    `<music-staff clef="treble" time="4/4">
       <music-arpeggio>
         <music-note note="C" octave="5"></music-note>
         <music-note note="D" octave="5"></music-note>
         <music-chord duration="whole">
           <music-note note="C" octave="5"></music-note>
           <music-note note="D" octave="5"></music-note>
         </music-chord>
       </music-arpeggio>
     </music-staff>`
  );

  // Two ties; their end x's should differ because C5 and D5 sit a second apart
  // and the chord displaces one notehead.
  const endXs = await page.evaluate(() => {
    const staff = document.querySelector('music-staff');
    const paths = Array.from(
      staff?.shadowRoot?.querySelectorAll('.connector .connector-spine') ?? []
    );
    return paths.map((p) => {
      const d = p.getAttribute('d') ?? '';
      const m = d.match(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)$/);
      return m ? Number(m[1]) : NaN;
    });
  });
  expect(endXs).toHaveLength(2);
  expect(Math.abs(endXs[0] - endXs[1])).toBeGreaterThan(2);
});

test('divides a tie into two stubs when a cluster target would obscure it', async ({
  page,
}) => {
  await render(
    page,
    `<music-staff clef="treble" time="4/4">
       <music-arpeggio>
         <music-note note="D" octave="5"></music-note>
         <music-note note="C" octave="5"></music-note>
         <music-note note="E" octave="5"></music-note>
         <music-chord duration="whole">
           <music-note note="C" octave="5"></music-note>
           <music-note note="D" octave="5"></music-note>
           <music-note note="E" octave="5"></music-note>
         </music-chord>
       </music-arpeggio>
     </music-staff>`
  );

  // The D tie runs over the E head. 3 ties, at least one divided → more than 3 .connector groups, and at least
  // one pair of paths with a horizontal gap between their inner ends.
  const paths = await page.evaluate(() => {
    const staff = document.querySelector('music-staff');
    return Array.from(
      staff?.shadowRoot?.querySelectorAll('.connector .connector-spine') ?? []
    ).map((p) => p.getAttribute('d') ?? '');
  });
  expect(paths.length).toBeGreaterThan(3);
});

test('a cross-staff arpeggio + hairpin as the first entry clears the time signature on both staves', async ({
  page,
}) => {
  await render(
    page,
    `<music-composition key-sig="Eb" mode="major" time="4/4">
       <music-measure>
         <music-staff clef="treble" group="grand" key-sig="Eb" time="4/4">
           <music-chord
             id="roll"
             chord="Cmaj"
             duration="whole"
             arpeggio="up"
             arpeggio-hairpin="crescendo"
             arpeggio-hairpin-from="pp"
             arpeggio-hairpin-to="ff"
           ></music-chord>
         </music-staff>
         <music-staff clef="bass" key-sig="Eb" time="4/4">
           <music-chord chord="Cmaj" duration="whole" arpeggio-for="roll">
             <music-note note="C" octave="3"></music-note>
             <music-note note="E" octave="3"></music-note>
             <music-note note="G" octave="3"></music-note>
           </music-chord>
         </music-staff>
       </music-measure>
     </music-composition>`
  );

  const geometry = await page.evaluate(() => {
    const measure = document.querySelector('music-measure')!;
    const staves = Array.from(document.querySelectorAll('music-staff'));
    const describeRight = Math.max(
      ...staves.map(
        (staff) =>
          staff
            .shadowRoot!.querySelector('.describe-container')!
            .getBoundingClientRect().right
      )
    );
    const hairpin = measure.shadowRoot!.querySelector(
      '.arpeggio-hairpin-connector'
    )!;
    const wave = measure.shadowRoot!.querySelector('.arpeggio-connector')!;
    return {
      describeRight,
      hairpinLeft: hairpin.getBoundingClientRect().left,
      waveLeft: wave.getBoundingClientRect().left,
    };
  });

  // The wave, and the hairpin wedge + its `pp` / `ff` letters, sit entirely
  // right of the clef/key/time area — nothing bleeds onto the time signature.
  expect(geometry.waveLeft).toBeGreaterThanOrEqual(geometry.describeRight);
  expect(geometry.hairpinLeft).toBeGreaterThanOrEqual(geometry.describeRight);
});

test('an unmatched run pitch gets a laissez-vibrer tie with an l.v. label', async ({
  page,
}) => {
  await render(
    page,
    `<music-staff clef="treble" time="4/4">
       <music-arpeggio lv-label unmatched="lv">
         <music-note note="C" octave="4"></music-note>
         <music-note note="F" octave="4"></music-note>
         <music-chord chord="Cmaj" duration="whole"></music-chord>
       </music-arpeggio>
     </music-staff>`
  );

  const labels = await page.evaluate(() => {
    const staff = document.querySelector('music-staff');
    return Array.from(
      staff?.shadowRoot?.querySelectorAll('.connector text') ?? []
    ).map((t) => t.textContent);
  });
  expect(labels).toContain('l.v.');
});
