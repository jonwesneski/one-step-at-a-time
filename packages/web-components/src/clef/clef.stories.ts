import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../index';
import { CLEFS } from '../utils';

/**
 * A clef glyph on its own, or as a mid-stream marker in a staff.
 *
 * How the attributes interact:
 * - `<music-clef>` inside a `<music-staff>` changes the clef from that point on; the staff's own `clef` sets the starting one.
 */
const meta: Meta = {
  title: 'Clef',
  component: 'music-clef',
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

/**
 * A bare clef with a control for which clef to draw.
 */
export const Standalone: Story = {
  args: {
    clef: 'treble',
  },
  argTypes: {
    clef: {
      control: 'radio',
      options: CLEFS,
    },
  },
  render: (args) => html`<music-clef clef=${args.clef}></music-clef>`,
};

/**
 * The C clefs mark middle C: the alto clef on the middle line, the tenor
 * clef on the fourth line from the bottom. Each with a key signature, then
 * a change mid-stream: alto to tenor, tenor to bass.
 */
export const CClefs: Story = {
  render: () => html`
    <music-staff clef="alto" time="4/4" key-sig="D">
      <music-note note="C#" octave="4" duration="quarter"></music-note>
      <music-note note="F#" octave="4" duration="quarter"></music-note>
      <music-clef clef="tenor"></music-clef>
      <music-note note="C#" octave="4" duration="quarter"></music-note>
      <music-note note="F#" octave="4" duration="quarter"></music-note>
    </music-staff>
    <music-staff clef="tenor" time="4/4" key-sig="Eb">
      <music-note note="C" octave="4" duration="quarter"></music-note>
      <music-note note="Eb" octave="4" duration="quarter"></music-note>
      <music-clef clef="bass"></music-clef>
      <music-note note="C" octave="3" duration="quarter"></music-note>
      <music-note note="Eb" octave="3" duration="quarter"></music-note>
    </music-staff>
  `,
};
