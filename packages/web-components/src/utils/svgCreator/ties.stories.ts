import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../../index';
import { CLEFS, MODES, NOTES, TIMES } from '../../utils';

/**
 * Ties between notes of the same pitch.
 *
 * How the attributes interact:
 * - `tie="start"` on the first note and `tie="end"` on the matching note.
 * - In a chord each tone ties on its own.
 */
const meta: Meta = {
  title: 'Universal Notations/Ties',
  tags: ['autodocs'],
  argTypes: {
    clef: { control: 'radio', options: CLEFS },
    keySig: { control: 'select', options: NOTES },
    mode: { control: 'radio', options: MODES },
    time: { control: 'select', options: TIMES },
  },
  args: { clef: 'treble', keySig: 'C', mode: 'major', time: '4/4' },
};
export default meta;

type Story = StoryObj;

/**
 * A tie between two notes of one pitch.
 */
export const NoteToNote: Story = {
  render: (args) => html`
    <music-staff
      clef=${args.clef}
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
    >
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        tie="start"
      ></music-note>
      <music-note note="C" octave="5" duration="quarter" tie="end"></music-note>
      <music-note
        note="C"
        octave="4"
        duration="quarter"
        tie="start"
      ></music-note>
      <music-note note="C" octave="4" duration="quarter" tie="end"></music-note>
    </music-staff>
  `,
};

/**
 * A chord where only some tones are tied into the next chord.
 */
export const ChordWithPartialTie: Story = {
  render: (args) => html`
    <music-staff
      clef=${args.clef}
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
    >
      <music-chord duration="half">
        <music-note
          note="G"
          octave="5"
          duration="half"
          tie="start"
        ></music-note>
        <music-note note="E" octave="5" duration="half"></music-note>
        <music-note note="C" octave="5" duration="half"></music-note>
      </music-chord>
      <music-chord duration="half">
        <music-note note="G" octave="5" duration="half" tie="end"></music-note>
        <music-note note="E" octave="5" duration="half"></music-note>
        <music-note note="C" octave="5" duration="half"></music-note>
      </music-chord>
    </music-staff>
  `,
};

/**
 * A chord whose tones are all tied into the next chord.
 */
export const ChordWithTie: Story = {
  render: (args) => html`
    <music-staff
      clef=${args.clef}
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
    >
      <music-chord duration="half" tie="start">
        <music-note note="C" octave="5" duration="half"></music-note>
        <music-note note="E" octave="5" duration="half"></music-note>
        <music-note note="G" octave="5" duration="half"></music-note>
      </music-chord>
      <music-chord duration="half" tie="end">
        <music-note note="C" octave="5" duration="half"></music-note>
        <music-note note="E" octave="5" duration="half"></music-note>
        <music-note note="G" octave="5" duration="half"></music-note>
      </music-chord>
    </music-staff>
  `,
};
