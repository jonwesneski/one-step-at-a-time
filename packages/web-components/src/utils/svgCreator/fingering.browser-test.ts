import { expect, type Page, test } from '@playwright/test';
import { waitForRedrawCycle } from '../../../test-fixtures/helpers';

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

const setOnEveryNote = (page: Page, name: string, value: string) =>
  page.evaluate(
    ([attribute, v]) => {
      for (const note of Array.from(document.querySelectorAll('music-note'))) {
        note.setAttribute(attribute, v);
      }
    },
    [name, value]
  );

const strutWidth = (page: Page): Promise<number> =>
  page.evaluate(() =>
    parseFloat(
      (
        document.querySelector('music-staff') as HTMLElement
      ).style.getPropertyValue('--staff-strut-width')
    )
  );

test('switching fingering-direction to horizontal asks for more width, and back', async ({
  page,
}) => {
  const note = (pitch: string) =>
    `<music-note note="${pitch}" octave="4" duration="quarter" fingering="o,x,x|x,o,o"></music-note>`;
  await render(
    page,
    `<music-staff clef="treble" time="4/4">${['F', 'G', 'A', 'B']
      .map(note)
      .join('')}</music-staff>`
  );
  const vertical = await strutWidth(page);

  await setOnEveryNote(page, 'fingering-direction', 'horizontal');
  await waitForRedrawCycle(page);
  expect(await strutWidth(page)).toBeGreaterThan(vertical);

  await setOnEveryNote(page, 'fingering-direction', 'vertical');
  await waitForRedrawCycle(page);
  expect(await strutWidth(page)).toBeCloseTo(vertical, 0);
});

test('fingering-placement="below" moves the dynamic under the diagram, and back', async ({
  page,
}) => {
  await render(
    page,
    `<music-staff clef="treble" time="4/4">
       <music-note note="E" octave="4" duration="whole" dynamic="mf" fingering="x,x,o|x,h,o"></music-note>
     </music-staff>`
  );
  const dynamicTop = () =>
    page.evaluate(
      () =>
        document
          .querySelector('music-staff')
          ?.shadowRoot?.querySelector('.dynamics-container text')
          ?.getBoundingClientRect().top ?? NaN
    );
  const above = await dynamicTop();

  await setOnEveryNote(page, 'fingering-placement', 'below');
  await waitForRedrawCycle(page);
  const below = await dynamicTop();
  expect(below).toBeGreaterThan(above);
  const diagramBottom = await page.evaluate(
    () =>
      document
        .querySelector('music-note')
        ?.shadowRoot?.querySelector('.fingering')
        ?.getBoundingClientRect().bottom ?? NaN
  );
  expect(below).toBeGreaterThan(diagramBottom);

  await setOnEveryNote(page, 'fingering-placement', 'above');
  await waitForRedrawCycle(page);
  expect(await dynamicTop()).toBeCloseTo(above, 0);
});
