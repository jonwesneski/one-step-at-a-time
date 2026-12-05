import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import '../index';
import type { DurationType, Note } from '../types/theory';
import { DURATIONS, PITCH_NOTES } from '../utils';

/**
 * Parts of one staff that land on the same pitch share a notehead only when
 * their stems and noteheads allow it; otherwise each keeps its own head and the
 * staff offsets them.
 *
 * How the attributes interact:
 * - `duration` on each `<music-note>` decides sharing: black durations share
 *   a head, open and black stay apart, stemless (`whole`) never share.
 * - `note` accidentals on the lower part sit between the two heads.
 * - `notehead` and `stem-direction` on a note force its own head.
 * - A `<music-chord>` in a voice moves as one unit with its stem.
 */
const meta: Meta = {
  title: 'Universal Notations/Unisons',
  component: 'music-voice',
  tags: ['autodocs'],
  args: {
    upperNote: 'G',
    upperDuration: 'quarter',
    lowerNote: 'G',
    lowerDuration: 'quarter',
  },
  argTypes: {
    upperNote: { control: 'select', options: PITCH_NOTES },
    upperDuration: { control: 'select', options: DURATIONS },
    lowerNote: { control: 'select', options: PITCH_NOTES },
    lowerDuration: { control: 'select', options: DURATIONS },
  },
};
export default meta;

type Story = StoryObj;

const note = (pitch: Note, duration: DurationType) =>
  html`<music-note note=${pitch} octave="4" duration=${duration}></music-note>`;

const chordOf = (duration: DurationType, ...tones: Note[]) =>
  html`<music-chord duration=${duration}>
    ${tones.map(
      (tone) => html`<music-note note=${tone} octave="4"></music-note>`
    )}
  </music-chord>`;

const staff = (voices: TemplateResult[], time = '4/4') => html`
  <music-staff clef="treble" time=${time}>
    ${voices.map((voice) => html`<music-voice>${voice}</music-voice>`)}
  </music-staff>
`;

const gallery = (cells: [string, TemplateResult][]) => html`
  <div
    style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 24px"
  >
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
 * Two parts on one pitch, driven by controls. Equal black durations share one
 * head with an up-stem and a down-stem; open and black stay separate with the
 * upper part on the beat; a semibreve never shares; a lower accidental sits
 * between the heads; a dot after only the upper part sits after both heads.
 *
 * How the attributes interact:
 * - `upperDuration`/`lowerDuration` are the `duration` of each voice's note.
 * - `lowerNote` with an accidental (`G#`) turns the unison into an altered one.
 */
export const TwoStemmedParts: Story = {
  render: (args) =>
    staff([
      note(args.upperNote as Note, args.upperDuration as DurationType),
      note(args.lowerNote as Note, args.lowerDuration as DurationType),
    ]),
};

/**
 * One stemmed part against stemless ones: the stemmed part keeps its own stem
 * and each stemless head sits flat to sharp beside it, never joined to it, so a
 * semibreve never reads as a minim.
 *
 * How the attributes interact:
 * - The stemmed part's stem points down when it is the lower voice.
 * - A dot follows its own head; heads never pair horizontally.
 */
export const SingleStem: Story = {
  render: () =>
    gallery([
      ['Perfect unison', staff([note('G', 'quarter'), note('G', 'whole')])],
      ['Altered unison', staff([note('G', 'quarter'), note('G#', 'whole')])],
      [
        'Flat to sharp',
        staff([note('G#', 'quarter'), note('Gb', 'whole'), note('G', 'whole')]),
      ],
      [
        'Stemmed part is the lower voice',
        staff([note('G#', 'whole'), note('G', 'quarter')]),
      ],
      [
        'Dotted, altered',
        staff([note('G', 'dotted-half'), note('G#', 'dotted-whole')], '6/4'),
      ],
    ]),
};

/**
 * Stemless parts that differ by an accidental get a square bracket, and a
 * cluster takes its place in the flat-to-sharp order. `C` is the natural, drawn
 * because the flat precedes it.
 */
export const StemlessParts: Story = {
  render: () =>
    gallery([
      ['Bracket', staff([note('G', 'whole'), note('G#', 'whole')])],
      [
        'Cluster on C',
        staff([note('Cb', 'whole'), note('C', 'whole'), note('C#', 'whole')]),
      ],
    ]),
};

/**
 * A chord in a unison moves as a unit, every tone and its stem together, and a
 * note on one tone of the chord shares that tone's head.
 *
 * How the attributes interact:
 * - A stemmed chord keeps its own stem; a stemless chord takes its place in the
 *   flat-to-sharp order while the note keeps its own stem.
 * - `chord` on `<music-chord>` counts its tones at the staff positions drawn.
 */
export const ChordsInUnison: Story = {
  render: () =>
    gallery([
      [
        'Note shares a chord tone',
        staff([chordOf('quarter', 'G', 'B'), note('G', 'quarter')]),
      ],
      [
        'Stemmed chord, unjoined semibreve',
        staff([chordOf('quarter', 'G', 'B'), note('G#', 'whole')]),
      ],
      [
        'Stemless chord in the order',
        staff([chordOf('whole', 'G', 'B'), note('G#', 'quarter')]),
      ],
      [
        'Chord moves as a unit',
        staff([note('G', 'half'), chordOf('quarter', 'G', 'B')]),
      ],
      [
        'Stemless chord moves as a unit',
        staff([note('C', 'half'), chordOf('whole', 'C', 'E')]),
      ],
      [
        'Chord symbol',
        staff([
          html`<music-chord chord="C" duration="quarter"></music-chord>`,
          note('G', 'quarter'),
        ]),
      ],
    ]),
};

/**
 * Cases where parts keep separate heads or share more than two.
 *
 * How the attributes interact:
 * - `notehead` on a note: different noteheads never share.
 * - `stem-direction` on a note: two stems the same way never share a head,
 *   whatever the voice's default.
 */
export const SharedAndSeparateHeads: Story = {
  render: () =>
    gallery([
      [
        'Three parts: two share, third keeps its own',
        staff([
          note('G', 'quarter'),
          note('G', 'quarter'),
          note('G', 'quarter'),
        ]),
      ],
      [
        'Different noteheads',
        staff([
          note('G', 'quarter'),
          html`<music-note
            note="G"
            octave="4"
            duration="quarter"
            notehead="x"
          ></music-note>`,
        ]),
      ],
      [
        'Forced same stem direction',
        staff([
          note('G', 'quarter'),
          html`<music-note
            note="G"
            octave="4"
            duration="quarter"
            stem-direction="up"
          ></music-note>`,
        ]),
      ],
      [
        'Shared head after an accidental',
        staff([note('G#', 'quarter'), note('G#', 'quarter')]),
      ],
    ]),
};

/**
 * Crossed parts: the down-stem part (higher pitch) stays left and the up-stem
 * part moves right. Crossed semibreves stay separate heads; the staff warns
 * that tied stemmed notes read better.
 */
export const CrossedParts: Story = {
  render: () =>
    gallery([
      ['Adjacent', staff([note('G', 'quarter'), note('A', 'quarter')])],
      [
        'Semibreves',
        staff([
          note('G', 'whole'),
          html`${note('A', 'half')}${note('A', 'half')}`,
        ]),
      ],
    ]),
};

/**
 * The lower part of a unison moves right; the entry after it in that voice
 * makes room for it at any width. Narrow the canvas to see it hold.
 */
export const FollowingEntryMakesRoom: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-voice>
        ${note('G', 'eighth')}
        <music-note note="C" octave="5" duration="quarter"></music-note>
      </music-voice>
      <music-voice>${note('G#', 'eighth')}${note('G#', 'eighth')}</music-voice>
    </music-staff>
  `,
};
