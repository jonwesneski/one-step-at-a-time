import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../index';

/**
 * One measure holding one or more staves.
 *
 * How the attributes interact:
 * - `key-sig`, `mode` and `time` on `<music-measure>` apply to its staves.
 * - `number` is the measure's own bar number; whether it renders is set by `measure-numbers` on `<music-composition>`.
 */
const meta: Meta = {
  title: 'Measure',
  component: 'music-measure',
  tags: ['autodocs'],
  render: (args) => html`
    <music-measure
      number=${args.number}
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
    >
      <music-staff
        clef="treble"
        key-sig=${args.keySig}
        mode=${args.mode}
        time=${args.time}
      >
        <music-note note="C" duration="quarter"></music-note>
        <music-note note="E" duration="quarter"></music-note>
        <music-note note="G" duration="quarter"></music-note>
        <music-note note="C" duration="quarter"></music-note>
      </music-staff>
      <music-staff
        clef="bass"
        key-sig=${args.keySig}
        mode=${args.mode}
        time=${args.time}
      >
        <music-note note="G" octave="2" duration="quarter"></music-note>
        <music-note note="E" octave="2" duration="quarter"></music-note>
        <music-note note="C" octave="2" duration="quarter"></music-note>
        <music-note note="G" octave="2" duration="quarter"></music-note>
      </music-staff>
    </music-measure>
  `,
  argTypes: {
    number: { control: 'number' },
    keySig: {
      control: 'select',
      options: [
        'C',
        'G',
        'D',
        'A',
        'E',
        'B',
        'F#',
        'C#',
        'F',
        'Bb',
        'Eb',
        'Ab',
        'Db',
        'Gb',
        'Cb',
      ],
    },
    mode: {
      control: 'radio',
      options: ['major', 'minor'],
    },
    time: { control: 'text' },
  },
  args: {
    number: 1,
    keySig: 'C',
    mode: 'major',
    time: '4/4',
  },
};
export default meta;

type Story = StoryObj;

/**
 * A single measure with controls for number, key, mode and time.
 */
export const Basic: Story = {
  args: { number: 1, keySig: 'C', mode: 'major', time: '4/4' },
};
