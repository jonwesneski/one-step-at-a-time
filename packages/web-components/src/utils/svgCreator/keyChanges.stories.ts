import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../../index';
import type { Mode, Note } from '../../types/theory';
import { MODES, NOTES } from '../../utils';

/**
 * Key changes between measures.
 *
 * How the attributes interact:
 * - `key-sig` and `mode` on `<music-measure>` set each measure's key.
 * - At a row wrap the new key goes at the start of the next row.
 */
const meta: Meta = {
  title: 'Universal Notations/Key Changes',
  component: 'music-measure',
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

type KeyChangeArgs = {
  fromKey: Note;
  fromMode: Mode;
  toKey: Note;
  toMode: Mode;
};

const quarters = (note: Note, octave: number) => html`
  ${[0, 1, 2, 3].map(
    () => html`<music-note
      note=${note}
      octave=${octave}
      duration="quarter"
    ></music-note>`
  )}
`;

const keyChange = ({ fromKey, fromMode, toKey, toMode }: KeyChangeArgs) => html`
  <music-composition time="4/4">
    <music-measure key-sig=${fromKey} mode=${fromMode}>
      <music-staff clef="treble">${quarters('A', 4)}</music-staff>
    </music-measure>
    <music-measure key-sig=${fromKey} mode=${fromMode}>
      <music-staff clef="treble">${quarters('B', 4)}</music-staff>
    </music-measure>
    <music-measure key-sig=${toKey} mode=${toMode}>
      <music-staff clef="treble">${quarters('C', 5)}</music-staff>
    </music-measure>
    <music-measure key-sig=${toKey} mode=${toMode}>
      <music-staff clef="treble">${quarters('D', 5)}</music-staff>
    </music-measure>
  </music-composition>
`;

/**
 * A key change between measures, with controls for both keys. The old
 * signature's accidentals are cancelled by naturals before the new one is drawn.
 *
 * How the attributes interact:
 * - `key-sig` and `mode` on `<music-measure>` set each measure's key.
 * - A change to C major cancels every accidental of the old key; flats to
 *   sharps cancels the flats first, then draws the sharps.
 * - C major and A minor share a signature, so nothing is drawn between them.
 */
export const KeyChange: StoryObj<KeyChangeArgs> = {
  args: { fromKey: 'D', fromMode: 'major', toKey: 'C', toMode: 'major' },
  argTypes: {
    fromKey: { control: 'select', options: NOTES },
    fromMode: { control: 'radio', options: MODES },
    toKey: { control: 'select', options: NOTES },
    toMode: { control: 'radio', options: MODES },
  },
  render: keyChange,
};

/**
 * The change lands on a row start: the previous row ends with the naturals
 * and the new key, and the new row shows only the new key.
 */
export const AtRowStart: Story = {
  render: () => html`
    <music-composition time="4/4" max-width="420">
      ${[0, 1].map(
        () => html`
          <music-measure key-sig="D">
            <music-staff clef="treble">${quarters('A', 4)}</music-staff>
          </music-measure>
        `
      )}
      ${[0, 1].map(
        () => html`
          <music-measure key-sig="C">
            <music-staff clef="treble">${quarters('C', 5)}</music-staff>
          </music-measure>
        `
      )}
    </music-composition>
  `,
};

/**
 * A clef change at a row wrap: the courtesy clef sits before the barline
 * that ends the row.
 */
export const CourtesyClefAtRowEnd: Story = {
  render: () => html`
    <music-composition time="4/4" max-width="420">
      ${[0, 1].map(
        () => html`
          <music-measure>
            <music-staff clef="treble">${quarters('G', 4)}</music-staff>
          </music-measure>
        `
      )}
      ${[0, 1].map(
        () => html`
          <music-measure>
            <music-staff clef="bass">${quarters('D', 3)}</music-staff>
          </music-measure>
        `
      )}
    </music-composition>
  `,
};
