import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../index';
import { type VocalType } from '../index';
import { MODES, VOICES } from '../utils';

const notesByVoice: Record<VocalType, string[]> = {
  soprano: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'A5'],
  mezzo: ['B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'G5'],
  alto: ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'F5'],
  tenor: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'A4'],
  baritone: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'F4'],
  bass: ['E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'C4'],
};

/**
 * A vocal staff with lyrics.
 *
 * How the attributes interact:
 * - `voice` picks the vocal type, which sets the clef and note range.
 * - `<music-lyrics>` with a `verse` attaches syllables to the notes.
 */
const meta: Meta = {
  title: 'Instruments/Voice',
  component: 'music-staff-vocal',
  tags: ['autodocs'],
  argTypes: {
    voice: {
      control: 'select',
      options: VOICES,
      description: 'Vocal type determines the clef and note range',
    },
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
      options: MODES,
    },
    time: {
      control: 'text',
    },
  },
  args: {
    voice: 'soprano',
    keySig: 'C',
    mode: 'major',
    time: '4/4',
  },
};
export default meta;

type Story = StoryObj;

/**
 * A melody with syllables under the notes; the controls change the voice type and key.
 */
export const VoiceWithLyrics: Story = {
  args: { voice: 'soprano', keySig: 'C', mode: 'major', time: '4/4' },
  render: (args) => {
    const notes = notesByVoice[args.voice as VocalType] || notesByVoice.soprano;
    return html`
      <music-staff-vocal
        voice=${args.voice}
        key-sig=${args.keySig}
        mode=${args.mode}
        time=${args.time}
      >
        ${notes.map((note, i) => {
          const duration = i === notes.length - 1 ? 'quarter' : 'eighth';
          return html`<music-note
            value=${note}
            duration=${duration}
          ></music-note>`;
        })}
        <music-lyrics verse="1">Hap-py birth-day to_ you</music-lyrics>
        <music-lyrics verse="2">Hap-py birth-day dear_ friend</music-lyrics>
      </music-staff-vocal>
    `;
  },
};
