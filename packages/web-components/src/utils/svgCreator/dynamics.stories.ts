import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import '../../index';
import { DYNAMICS } from '../../utils';

const HAIRPIN_ROLES = ['start', 'end'] as const;

/**
 * Dynamics, hairpins and swells.
 *
 * How the attributes interact:
 * - `dynamic` puts a marking under a note; `dynamic-end` at the end of its span.
 * - `crescendo` and `decrescendo` start and end on notes.
 * - `swell` draws a `< >` over a single note's span.
 */
const meta: Meta = {
  title: 'Universal Notations/Dynamics & Hairpins',
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

const gallery = (cells: [string, TemplateResult][]) => html`
  <div style="display: flex; flex-direction: column; gap: 32px">
    ${cells.map(
      ([caption, content]) => html`
        <figure style="margin: 0">
          <figcaption style="font: 12px sans-serif; margin-bottom: 4px">
            ${caption}
          </figcaption>
          ${content}
        </figure>
      `
    )}
  </div>
`;

/**
 * Dynamic markings on notes.
 */
export const DynamicMarkings: Story = {
  args: {
    dynamic1: 'pp',
    dynamic2: 'mf',
    dynamic3: 'f',
    dynamic4: 'sfz',
  },
  argTypes: {
    dynamic1: { control: 'select', options: DYNAMICS },
    dynamic2: { control: 'select', options: DYNAMICS },
    dynamic3: { control: 'select', options: DYNAMICS },
    dynamic4: { control: 'select', options: DYNAMICS },
  },
  render: (args) => html`
    <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
      <music-note
        duration="quarter"
        note="C"
        octave="5"
        dynamic=${args.dynamic1}
      ></music-note>
      <music-note
        duration="quarter"
        note="E"
        octave="5"
        dynamic=${args.dynamic2}
      ></music-note>
      <music-note
        duration="quarter"
        note="G"
        octave="5"
        dynamic=${args.dynamic3}
      ></music-note>
      <music-note
        duration="quarter"
        note="B"
        octave="4"
        dynamic=${args.dynamic4}
      ></music-note>
    </music-staff>
  `,
};

/**
 * Crescendo and decrescendo hairpins between marked notes.
 */
export const WithHairpins: Story = {
  args: {
    dynamic1: 'p',
    crescendo1: 'start',
    dynamic2: 'f',
    crescendo2: 'end',
    dynamic3: 'ff',
    decrescendo3: 'start',
    dynamic4: 'p',
    decrescendo4: 'end',
  },
  argTypes: {
    dynamic1: {
      control: { type: 'select', labels: { '': 'None' } },
      options: ['', ...DYNAMICS],
    },
    crescendo1: { control: 'select', options: HAIRPIN_ROLES },
    dynamic2: {
      control: { type: 'select', labels: { '': 'None' } },
      options: ['', ...DYNAMICS],
    },
    crescendo2: { control: 'select', options: HAIRPIN_ROLES },
    dynamic3: {
      control: { type: 'select', labels: { '': 'None' } },
      options: ['', ...DYNAMICS],
    },
    decrescendo3: { control: 'select', options: HAIRPIN_ROLES },
    dynamic4: {
      control: { type: 'select', labels: { '': 'None' } },
      options: ['', ...DYNAMICS],
    },
    decrescendo4: { control: 'select', options: HAIRPIN_ROLES },
  },
  render: (args) => html`
    <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
      <music-note
        duration="quarter"
        note="C"
        octave="5"
        dynamic=${args.dynamic1}
        crescendo=${args.crescendo1}
      ></music-note>
      <music-note duration="quarter" note="D" octave="5"></music-note>
      <music-note duration="quarter" note="E" octave="5"></music-note>
      <music-note
        duration="quarter"
        note="F"
        octave="5"
        dynamic=${args.dynamic2}
        crescendo=${args.crescendo2}
      ></music-note>
    </music-staff>
    <music-staff
      clef="treble"
      key-sig="C"
      mode="major"
      time="4/4"
      style="margin-top: 1rem"
    >
      <music-note
        duration="quarter"
        note="G"
        octave="5"
        dynamic=${args.dynamic3}
        decrescendo=${args.decrescendo3}
      ></music-note>
      <music-note duration="quarter" note="F" octave="5"></music-note>
      <music-note duration="quarter" note="E" octave="5"></music-note>
      <music-note
        duration="quarter"
        note="D"
        octave="5"
        dynamic=${args.dynamic4}
        decrescendo=${args.decrescendo4}
      ></music-note>
    </music-staff>
  `,
};

/**
 *  A crescendo into a diminuendo: the two part at the note they share.
 */
export const CrescendoIntoDiminuendo: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-note note="E" octave="4" duration="quarter"></music-note>
      <music-note
        note="E"
        octave="4"
        duration="quarter"
        crescendo="start"
      ></music-note>
      <music-note
        note="A"
        octave="4"
        duration="quarter"
        crescendo="end"
        decrescendo="start"
      ></music-note>
      <music-note
        note="A"
        octave="4"
        duration="quarter"
        decrescendo="end"
      ></music-note>
    </music-staff>
  `,
};

const swellOnOneNote = html`
  <music-staff clef="treble" time="4/4">
    <music-note
      note="E"
      octave="4"
      duration="whole"
      articulation="fermata"
      swell
    ></music-note>
  </music-staff>
`;

const swellOnATiedNote = html`
  <music-composition>
    <music-measure>
      <music-staff clef="treble" time="4/4">
        <music-note note="A" octave="4" duration="half"></music-note>
        <music-note
          note="A"
          octave="4"
          duration="half"
          tie="start"
        ></music-note>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble" time="4/4">
        <music-note
          note="A"
          octave="4"
          duration="whole"
          tie="end"
          swell
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const swellWithDynamics = html`
  <music-staff clef="treble" time="4/4">
    <music-note
      note="G"
      octave="4"
      duration="half"
      dynamic="p"
      swell
    ></music-note>
    <music-note note="G" octave="4" duration="half" dynamic="mf"></music-note>
  </music-staff>
`;

const sharedSwell = html`
  <music-measure>
    <music-staff clef="treble" time="4/4">
      <music-chord
        chord="Cmaj"
        duration="whole"
        dynamic="p"
        dynamic-shared
        swell
      ></music-chord>
    </music-staff>
    <music-staff clef="bass" time="4/4">
      <music-note note="C" octave="3" duration="whole"></music-note>
    </music-staff>
  </music-measure>
`;

const swellChain = html`
  <music-measure>
    <music-staff clef="bass" time="4/4">
      <music-voice>
        <music-rest duration="half"></music-rest>
        <music-note
          note="B"
          octave="3"
          duration="half"
          technique-text="hum"
        ></music-note>
      </music-voice>
      <music-voice>
        <music-note
          note="B"
          octave="2"
          duration="whole"
          tie="start"
          swell
        ></music-note>
      </music-voice>
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="bass" time="4/4">
      <music-voice>
        <music-note note="A#" octave="3" duration="whole"></music-note>
      </music-voice>
      <music-voice>
        <music-note
          note="B"
          octave="2"
          duration="whole"
          tie="continue"
        ></music-note>
      </music-voice>
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="bass" time="4/4">
      <music-voice>
        <music-note note="B" octave="3" duration="whole"></music-note>
      </music-voice>
      <music-voice>
        <music-note note="B" octave="2" duration="whole" tie="end"></music-note>
      </music-voice>
    </music-staff>
  </music-measure>
`;

const swellOverATie = html`
  <music-composition>${swellChain}</music-composition>
  <div style="max-width: 300px; margin-top: 24px;">
    <music-composition>${swellChain}</music-composition>
  </div>
`;

/**
 * The `< >` swell on a held note.
 *
 * How the attributes interact:
 * - `swell` on a note; with `dynamic` the swell starts after the dynamic and stops before the next; with `dynamic-shared` it sits between the two hands.
 * - On a tied note the swell follows the tie chain.
 *
 * - **One held note**: A `< >` swell under one held note: louder to the
 *   middle, then softer.
 * - **Tied-into note**: A swell on a tied-into note covers the rest of its
 *   chain only.
 * - **With dynamics**: A swell starts after its note's dynamic and stops
 *   before the next one.
 * - **Shared between hands**: With dynamic-shared, the swell sits in the gap
 *   between the two hands.
 * - **Over a tie**: A swell follows its note's tie chain over barlines, its
 *   gap at the chain's middle beat. Narrower, it becomes two rows of wedges,
 *   the one holding the break open there.
 */
export const Swells: Story = {
  render: () =>
    gallery([
      ['One held note', swellOnOneNote],
      ['Tied-into note', swellOnATiedNote],
      ['With dynamics', swellWithDynamics],
      ['Shared between hands', sharedSwell],
      ['Over a tie', swellOverATie],
    ]),
};

/**
 * `dynamic-end` stands at the end of the note's span; the crescendo ends
 * before it.
 *
 */
export const DynamicAtTheEnd: Story = {
  render: () => html`
    <music-staff clef="treble" time="2/4">
      <music-chord
        duration="quarter"
        stem-direction="down"
        dynamic="p"
        swell="crescendo"
        dynamic-end="f"
      >
        <music-note note="A" octave="4" notehead="diamond-white"></music-note>
        <music-note note="C" octave="6" notehead="x" unpitched></music-note>
      </music-chord>
      <music-rest duration="quarter"></music-rest>
    </music-staff>
  `,
};
