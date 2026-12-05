import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing, type TemplateResult } from 'lit';
import '../../index';
import {
  BASE_DURATIONS,
  DURATIONS,
  NOTES,
  OCTAVES,
  TIE_STYLES,
  TREMOLO_BEAM_ATTACHES,
  TREMOLO_BEAM_POSITIONS,
  TREMOLO_STROKE_COUNTS,
  TREMOLO_VALUES,
} from '../../utils';

/**
 * Tremolo notation: strokes on a stem (`tremolo` on a note or chord) and
 * two-note tremolos (`<music-tremolo>`).
 *
 * How the attributes interact:
 * - A stroke is a shorthand beam: tails and beams count toward the repeated
 *   value, and a beam breaks where notes change between tremolo and plain.
 * - `tremolo="unmeasured"` takes three strokes whatever the value; `tremolo-label`
 *   adds `trem.` / `non trem.` text.
 * - `<music-tremolo>` beams its notes together; `strokes`, `beam-attach` and
 *   `beam-position` shape the beams, and `tremolo-group` links one across two
 *   staves.
 * - `tie` and `slur` on the notes inside a tremolo behave as on plain notes.
 */
const meta: Meta = {
  title: 'Universal Notations/Tremolos',
  component: 'music-note',
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

/**
 * A single note with controls for strokes, pitch and duration.
 */
export const SingleNote: Story = {
  args: {
    note: 'G',
    octave: 4,
    duration: 'quarter',
    tremolo: 2,
  },
  argTypes: {
    note: { control: 'select', options: NOTES },
    octave: { control: 'select', options: OCTAVES },
    duration: { control: 'select', options: DURATIONS },
    tremolo: { control: 'select', options: TREMOLO_VALUES },
  },
  render: (args) => html`
    <music-staff clef="treble" time="4/4">
      <music-note
        note=${args.note}
        octave=${args.octave}
        duration=${args.duration}
        tremolo=${args.tremolo}
      ></music-note>
    </music-staff>
  `,
};

const gallery = (cells: [string, TemplateResult][]) => html`
  <div
    style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px"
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

const staffOf = (time: string, notes: TemplateResult) => html`
  <music-staff clef="treble" time=${time}>${notes}</music-staff>
`;

/**
 * How strokes sit on and around the stem and head.
 *
 * How the attributes interact:
 * - `tremolo` counts strokes; each doubles the repetitions.
 * - Stem length follows the stroke count, and strokes stay inside the stave
 *   so they are never mistaken for ledger lines.
 * - A semibreve has no stem, so its strokes centre on the head on the side
 *   its stem would be.
 * - Stroke slant is fixed whatever the stem direction or beam angle.
 */
export const StrokePlacement: Story = {
  render: () =>
    gallery([
      [
        'One, two and three strokes; dotted crotchets below',
        html`
          ${staffOf(
            '3/4',
            html`
              <music-note note="G" octave="4" tremolo="1"></music-note>
              <music-note note="G" octave="4" tremolo="2"></music-note>
              <music-note note="G" octave="4" tremolo="3"></music-note>
            `
          )}
          ${staffOf(
            '9/8',
            html`
              <music-note
                note="G"
                octave="4"
                duration="dotted-quarter"
                tremolo="1"
              ></music-note>
              <music-note
                note="G"
                octave="4"
                duration="dotted-quarter"
                tremolo="2"
              ></music-note>
              <music-note
                note="G"
                octave="4"
                duration="dotted-quarter"
                tremolo="3"
              ></music-note>
            `
          )}
        `,
      ],
      [
        'One stroke crosses a stave line; two or more keep a space clear',
        staffOf(
          '4/4',
          html`
            <music-note note="E" octave="4" tremolo="1"></music-note>
            <music-note note="C" octave="5" tremolo="1"></music-note>
            <music-note note="G" octave="5" tremolo="3"></music-note>
            <music-note note="F" octave="5" tremolo="3"></music-note>
          `
        ),
      ],
      [
        'Stem extends past the outermost stroke (three or more are longer)',
        staffOf(
          '3/2',
          html`
            <music-note note="D" octave="4"></music-note>
            <music-note note="D" octave="4" tremolo="3"></music-note>
            <music-note note="D" octave="4" tremolo="4"></music-note>
            <music-note note="D" octave="4"></music-note>
            <music-note note="E" octave="4" tremolo="3"></music-note>
            <music-note note="E" octave="4" tremolo="4"></music-note>
          `
        ),
      ],
      [
        'Strokes stay within the stave at extreme pitches',
        staffOf(
          '4/4',
          html`
            <music-note note="A" octave="3" tremolo="3"></music-note>
            <music-note note="G" octave="6" tremolo="3"></music-note>
            <music-note
              note="C"
              octave="6"
              duration="half"
              tremolo="3"
            ></music-note>
          `
        ),
      ],
      [
        'Semibreves',
        html`
          ${staffOf(
            '4/4',
            html`<music-note
              note="F"
              octave="4"
              duration="whole"
              tremolo="3"
            ></music-note>`
          )}
          ${staffOf(
            '4/4',
            html`<music-note
              note="F"
              octave="5"
              duration="whole"
              tremolo="3"
            ></music-note>`
          )}
        `,
      ],
      [
        'Slant is fixed whatever the stem direction or beam angle',
        staffOf(
          '4/4',
          html`
            <music-note
              note="F"
              octave="5"
              duration="eighth"
              tremolo="2"
            ></music-note>
            <music-note
              note="A"
              octave="5"
              duration="eighth"
              tremolo="2"
            ></music-note>
            <music-note
              note="D"
              octave="4"
              duration="eighth"
              tremolo="2"
            ></music-note>
            <music-note
              note="G"
              octave="4"
              duration="eighth"
              tremolo="2"
            ></music-note>
            <music-note
              note="E"
              octave="4"
              duration="eighth"
              tremolo="1"
            ></music-note>
            <music-note
              note="A"
              octave="4"
              duration="eighth"
              tremolo="1"
            ></music-note>
            <music-note
              note="D"
              octave="5"
              duration="quarter"
              tremolo="2"
            ></music-note>
          `
        ),
      ],
    ]),
};

/**
 * A tuplet numeral above (or below) the stem gives the divisions of the note's
 * value: triplets, quintuplets, sextuplets and septuplets. Each stem carries
 * its own numeral, beyond its tip whichever way it points.
 *
 * How the attributes interact:
 * - `tremolo-tuplet` pairs with `tremolo` and `duration` on the same note.
 */
export const TupletNumerals: Story = {
  render: () =>
    gallery([
      [
        'Triplet, quintuplet and septuplet',
        html`
          ${staffOf(
            '4/4',
            html`
              <music-note
                note="G"
                octave="4"
                tremolo="1"
                tremolo-tuplet="3"
              ></music-note>
              <music-note
                note="G"
                octave="4"
                duration="eighth"
                tremolo="1"
                tremolo-tuplet="3"
              ></music-note>
              <music-note note="G" octave="4" duration="eighth"></music-note>
              <music-note
                note="G"
                octave="4"
                duration="half"
                tremolo="1"
                tremolo-tuplet="5"
              ></music-note>
            `
          )}
          ${staffOf(
            '4/4',
            html`
              <music-note
                note="G"
                octave="4"
                duration="half"
                tremolo="1"
                tremolo-tuplet="7"
              ></music-note>
              <music-note
                note="G"
                octave="4"
                tremolo="2"
                tremolo-tuplet="5"
              ></music-note>
              <music-note
                note="G"
                octave="4"
                tremolo="2"
                tremolo-tuplet="7"
              ></music-note>
            `
          )}
        `,
      ],
      [
        'Numeral beyond the stem tip, either direction',
        staffOf(
          '4/4',
          html`
            <music-note
              note="E"
              octave="4"
              tremolo="1"
              tremolo-tuplet="3"
            ></music-note>
            <music-note
              note="G"
              octave="4"
              tremolo="1"
              tremolo-tuplet="3"
            ></music-note>
            <music-note
              note="C"
              octave="5"
              tremolo="1"
              tremolo-tuplet="3"
            ></music-note>
            <music-note
              note="E"
              octave="5"
              tremolo="1"
              tremolo-tuplet="3"
            ></music-note>
          `
        ),
      ],
    ]),
};

/**
 * Articulations with a tremolo: `articulation-repeat` gives one mark per
 * repetition, centred on the head; without it a single accent applies to the
 * first note of the repetition only.
 *
 * How the attributes interact:
 * - `articulation-repeat` needs `tremolo` and `articulation` on the same note
 *   or chord.
 */
export const RepeatedArticulation: Story = {
  render: () =>
    gallery([
      [
        'One mark per repetition',
        html`
          ${staffOf(
            '4/4',
            html`
              <music-note note="D" octave="4" duration="sixteenth"></music-note>
              <music-note note="D" octave="4" duration="sixteenth"></music-note>
              <music-note note="D" octave="4" duration="sixteenth"></music-note>
              <music-note note="D" octave="4" duration="sixteenth"></music-note>
              <music-note
                note="D"
                octave="4"
                tremolo="2"
                articulation="staccato"
                articulation-repeat
              ></music-note>
              <music-note
                note="C"
                octave="5"
                tremolo="1"
                tremolo-tuplet="3"
                articulation="tenuto"
                articulation-repeat
              ></music-note>
              <music-note
                note="A"
                octave="5"
                tremolo="1"
                articulation="portato"
                articulation-repeat
              ></music-note>
            `
          )}
          ${staffOf(
            '4/4',
            html`
              <music-chord
                duration="half"
                tremolo="1"
                tremolo-tuplet="6"
                articulation="staccato"
                articulation-repeat
              >
                <music-note note="E" octave="4"></music-note>
                <music-note note="G" octave="4"></music-note>
              </music-chord>
              <music-note
                note="G"
                octave="4"
                duration="half"
                tremolo="unmeasured"
                articulation="accent"
              ></music-note>
            `
          )}
        `,
      ],
      [
        'A single accent marks the first note only',
        staffOf(
          '4/4',
          html`
            <music-note
              note="G"
              octave="4"
              duration="half"
              tremolo="1"
              articulation="accent"
            ></music-note>
            <music-note
              note="G"
              octave="4"
              tremolo="2"
              articulation="accent"
            ></music-note>
            <music-note
              note="G"
              octave="4"
              tremolo="2"
              articulation="accent"
            ></music-note>
          `
        ),
      ],
    ]),
};

/**
 * Where two-note tremolo beams go and how stems point. Crotchet tremolos take
 * detached beams only; both stems point one way and enclose every beam;
 * notes an octave or more apart may take the beams between them with
 * `beam-position="between"`, keeping their own stems; semibreves take their
 * beams where their stems would be.
 *
 * How the attributes interact:
 * - `beam-position` and `beam-attach` on `<music-tremolo>` are separate
 *   choices: where the beams sit and which are joined to the stems.
 * - Use the `TwoNoteTremolo` controls to try other durations and stroke counts.
 */
export const TwoNoteStemsAndPositions: Story = {
  render: () =>
    gallery([
      [
        'Stems enclose the beams',
        staffOf(
          '4/4',
          html`
            <music-tremolo>
              <music-note note="A" octave="4" duration="half"></music-note>
              <music-note note="F" octave="5" duration="half"></music-note>
            </music-tremolo>
            <music-tremolo>
              <music-note note="G" octave="4" duration="quarter"></music-note>
              <music-note note="D" octave="5" duration="quarter"></music-note>
            </music-tremolo>
            <music-tremolo>
              <music-note note="D" octave="5" duration="quarter"></music-note>
              <music-note note="G" octave="4" duration="quarter"></music-note>
            </music-tremolo>
          `
        ),
      ],
      [
        'Beams between widely spaced notes',
        staffOf(
          '4/4',
          html`
            <music-tremolo beam-position="between">
              <music-note note="G" octave="4" duration="half"></music-note>
              <music-note note="G" octave="5" duration="half"></music-note>
            </music-tremolo>
            <music-tremolo beam-position="between">
              <music-note note="F" octave="5" duration="quarter"></music-note>
              <music-note note="A" octave="3" duration="quarter"></music-note>
            </music-tremolo>
            <music-rest duration="quarter"></music-rest>
          `
        ),
      ],
      [
        'Semibreves',
        html`
          ${staffOf(
            '4/4',
            html`<music-tremolo>
              <music-note note="C" octave="4" duration="whole"></music-note>
              <music-note note="D" octave="5" duration="whole"></music-note>
            </music-tremolo>`
          )}
          ${staffOf(
            '4/4',
            html`<music-tremolo>
              <music-note note="C" octave="6" duration="whole"></music-note>
              <music-note note="E" octave="5" duration="whole"></music-note>
            </music-tremolo>`
          )}
        `,
      ],
    ]),
};

/**
 * A stroke is a shorthand beam: tails and beams count toward the repeated
 * value, and the stem lengthens so the strokes stay clear of them.
 */
export const WithTailsAndBeams: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-note
        note="E"
        octave="4"
        duration="eighth"
        tremolo="1"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="eighth"
        tremolo="1"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="sixteenth"
        tremolo="1"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="sixteenth"
        tremolo="1"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="eighth"
        tremolo="2"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="eighth"
        tremolo="2"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="eighth"
        tremolo="2"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="sixteenth"
        tremolo="2"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="sixteenth"
        tremolo="2"
      ></music-note>
    </music-staff>
    <music-staff clef="treble" time="3/8">
      <music-note
        note="E"
        octave="4"
        duration="eighth"
        tremolo="2"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="sixteenth"
        tremolo="1"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="sixteenth"
        tremolo="2"
      ></music-note>
      <music-note
        note="E"
        octave="4"
        duration="thirtysecond"
        tremolo="1"
      ></music-note>
    </music-staff>
  `,
};

/**
 * Chords with a second keep the same stroke width; a semibreve second centres
 * them on the head on the stem's normal side.
 */
export const Chords: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-chord duration="half" tremolo="3">
        <music-note note="C" octave="4"></music-note>
        <music-note note="E" octave="4"></music-note>
        <music-note note="F" octave="4"></music-note>
      </music-chord>
      <music-chord duration="eighth" tremolo="2">
        <music-note note="F" octave="5"></music-note>
        <music-note note="G" octave="5"></music-note>
      </music-chord>
      <music-chord duration="eighth" tremolo="2">
        <music-note note="A" octave="5"></music-note>
        <music-note note="B" octave="5"></music-note>
      </music-chord>
    </music-staff>
    <music-staff clef="treble" time="4/4">
      <music-chord duration="whole" tremolo="3">
        <music-note note="G" octave="4"></music-note>
        <music-note note="B" octave="4"></music-note>
        <music-note note="C" octave="5"></music-note>
      </music-chord>
    </music-staff>
  `,
};

/**
 * Three beams' worth whatever the value: three strokes on a crotchet or
 * longer, two on a quaver, one on a semiquaver.
 */
export const Unmeasured: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-note note="C" octave="5" duration="half" tremolo="unmeasured">
      </music-note>
      <music-note
        note="C"
        octave="5"
        duration="eighth"
        tremolo="unmeasured"
      ></music-note>
      <music-note note="D" octave="5" duration="eighth"></music-note>
      <music-note
        note="E"
        octave="5"
        duration="sixteenth"
        tremolo="unmeasured"
      ></music-note>
      <music-note
        note="E"
        octave="5"
        duration="sixteenth"
        tremolo="unmeasured"
      ></music-note>
      <music-note note="F" octave="5" duration="eighth"></music-note>
    </music-staff>
  `,
};

/**
 * A beam breaks where notes change between tremolo and plain, so the change
 * of technique reads from the beaming.
 */
export const SeparateBeaming: Story = {
  render: () => html`
    <music-staff clef="treble" time="2/4">
      <music-note note="A" octave="4" duration="sixteenth"></music-note>
      <music-note
        note="A"
        octave="4"
        duration="sixteenth"
        tremolo="1"
      ></music-note>
      <music-note
        note="B"
        octave="4"
        duration="sixteenth"
        tremolo="1"
      ></music-note>
      <music-note
        note="C"
        octave="4"
        duration="sixteenth"
        tremolo="1"
      ></music-note>
      <music-note
        note="G"
        octave="4"
        duration="sixteenth"
        tremolo="1"
      ></music-note>
      <music-note note="A" octave="4" duration="sixteenth"></music-note>
      <music-note note="B" octave="4" duration="sixteenth"></music-note>
      <music-note note="G" octave="4" duration="sixteenth"></music-note>
    </music-staff>
  `,
};

/**
 * `trem.` starts an unmeasured passage; `non trem.` marks the first note
 * after it, or the first measured abbreviation.
 */
export const TechniqueLabels: Story = {
  render: () => html`
    <music-composition>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="C"
            octave="5"
            duration="whole"
            tremolo="unmeasured"
            tremolo-label="trem"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="D"
            octave="5"
            duration="sixteenth"
            tremolo="2"
          ></music-note>
          <music-note
            note="G"
            octave="5"
            duration="sixteenth"
            tremolo="2"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="eighth"
            tremolo-label="non-trem"
            tie="start"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="dotted-half"
            tie="end"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Ties join unmeasured tremolo notes; a dotted tie repeats its accidental
 * over the barline, which a solid tie doesn't need.
 */
export const Ties: Story = {
  args: {
    tieStyle: 'solid',
  },
  argTypes: {
    tieStyle: { control: 'select', options: TIE_STYLES },
  },
  render: (args) => html`
    <music-composition>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="A"
            octave="4"
            duration="half"
            tremolo="unmeasured"
            tie="start"
            tie-style=${args.tieStyle}
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="eighth"
            tie="end"
            tremolo="unmeasured"
          ></music-note>
          <music-note
            note="C#"
            octave="5"
            duration="eighth"
            tremolo="unmeasured"
          ></music-note>
          <music-note
            note="C#"
            octave="5"
            duration="quarter"
            tremolo="unmeasured"
            tie="start"
            tie-style=${args.tieStyle}
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="C#"
            octave="5"
            duration="quarter"
            tremolo="unmeasured"
            tie="end"
          ></music-note>
          <music-note
            note="C#"
            octave="5"
            duration="dotted-quarter"
            tremolo="unmeasured"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Two-note tremolos: each note is written with the tremolo's whole value, and
 * together they fill it once.
 */
export const TwoNoteTremolo: Story = {
  args: {
    duration: 'half',
    strokes: 3,
    beamAttach: '',
    beamPosition: '',
    first: 'F',
    second: 'A',
  },
  argTypes: {
    duration: { control: 'select', options: BASE_DURATIONS },
    strokes: { control: 'select', options: TREMOLO_STROKE_COUNTS },
    beamAttach: { control: 'select', options: ['', ...TREMOLO_BEAM_ATTACHES] },
    beamPosition: {
      control: 'select',
      options: ['', ...TREMOLO_BEAM_POSITIONS],
    },
    first: { control: 'select', options: NOTES },
    second: { control: 'select', options: NOTES },
  },
  render: (args) => html`
    <music-staff clef="treble" time="4/4">
      <music-tremolo
        strokes=${args.strokes}
        beam-attach=${args.beamAttach || nothing}
        beam-position=${args.beamPosition || nothing}
      >
        <music-note
          note=${args.first}
          octave="4"
          duration=${args.duration}
        ></music-note>
        <music-note
          note=${args.second}
          octave=${args.beamPosition ? 5 : 4}
          duration=${args.duration}
        ></music-note>
      </music-tremolo>
    </music-staff>
  `,
};

/**
 * Unmeasured semibreves and dotted minim chords, then measured notes.
 */
export const WrittenNoteValues: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-tremolo>
        <music-note note="F" octave="4" duration="whole"></music-note>
        <music-note note="A" octave="4" duration="whole"></music-note>
      </music-tremolo>
    </music-staff>
    <music-staff clef="treble" time="4/4">
      <music-tremolo>
        <music-chord duration="dotted-half">
          <music-note note="C" octave="4"></music-note>
          <music-note note="E" octave="4"></music-note>
        </music-chord>
        <music-chord duration="dotted-half">
          <music-note note="G" octave="4"></music-note>
          <music-note note="B" octave="4"></music-note>
        </music-chord>
      </music-tremolo>
      <music-tremolo>
        <music-note note="C" octave="5" duration="quarter"></music-note>
        <music-note note="G" octave="5" duration="quarter"></music-note>
      </music-tremolo>
    </music-staff>
    <music-staff clef="treble" time="4/4">
      <music-tremolo strokes="2">
        <music-note note="B" octave="4" duration="eighth"></music-note>
        <music-note note="G" octave="4" duration="eighth"></music-note>
      </music-tremolo>
      <music-tremolo strokes="2">
        <music-note note="B" octave="4" duration="eighth"></music-note>
        <music-note note="G" octave="4" duration="eighth"></music-note>
      </music-tremolo>
      <music-note note="B" octave="4" duration="dotted-half"></music-note>
    </music-staff>
  `,
};

/**
 * The second note sits halfway through the tremolo's value, so it lines up
 * with the other parts in a score.
 */
export const SecondNoteAlignment: Story = {
  render: () => html`
    <music-measure>
      <music-staff clef="treble" time="4/4">
        <music-tremolo>
          <music-note note="G" octave="5" duration="whole"></music-note>
          <music-note note="B" octave="5" duration="whole"></music-note>
        </music-tremolo>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        ${Array.from(
          { length: 8 },
          () =>
            html`<music-note
              note="E"
              octave="4"
              duration="eighth"
            ></music-note>`
        )}
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble" time="4/4">
        <music-tremolo>
          <music-note
            note="G"
            octave="4"
            duration="double-dotted-half"
          ></music-note>
          <music-note
            note="G"
            octave="4"
            duration="double-dotted-half"
          ></music-note>
        </music-tremolo>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        ${Array.from(
          { length: 16 },
          () =>
            html`<music-note
              note="E"
              octave="4"
              duration="sixteenth"
            ></music-note>`
        )}
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble" time="9/8">
        <music-tremolo>
          <music-note note="G" octave="4" duration="dotted-half"></music-note>
          <music-note note="G" octave="4" duration="dotted-half"></music-note>
        </music-tremolo>
        <music-tremolo>
          <music-note
            note="G"
            octave="4"
            duration="dotted-quarter"
          ></music-note>
          <music-note
            note="E"
            octave="5"
            duration="dotted-quarter"
          ></music-note>
        </music-tremolo>
      </music-staff>
      <music-staff clef="treble" time="9/8">
        ${Array.from(
          { length: 9 },
          () =>
            html`<music-note
              note="E"
              octave="4"
              duration="eighth"
            ></music-note>`
        )}
      </music-staff>
    </music-measure>
  `,
};

/**
 * Beams stop short of each part's own stems, so two parts' beams don't line
 * up; widely spaced notes take shorter, centred beams.
 */
export const BeamLength: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-voice>
        <music-tremolo>
          <music-note note="D" octave="5" duration="quarter"></music-note>
          <music-note note="F" octave="5" duration="quarter"></music-note>
        </music-tremolo>
        <music-tremolo>
          <music-note note="C" octave="5" duration="half"></music-note>
          <music-note note="E" octave="5" duration="half"></music-note>
        </music-tremolo>
        <music-note note="E" octave="5" duration="quarter"></music-note>
      </music-voice>
      <music-voice>
        <music-tremolo>
          <music-note note="F" octave="4" duration="quarter"></music-note>
          <music-note note="A" octave="4" duration="quarter"></music-note>
        </music-tremolo>
        <music-tremolo>
          <music-note note="F" octave="4" duration="half"></music-note>
          <music-note note="G" octave="4" duration="half"></music-note>
        </music-tremolo>
        <music-note note="G" octave="4" duration="quarter"></music-note>
      </music-voice>
    </music-staff>
    <music-composition>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-tremolo>
            <music-note note="B" octave="4" duration="whole"></music-note>
            <music-note note="E" octave="5" duration="whole"></music-note>
          </music-tremolo>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Each two-note tremolo is beamed on its own, never with its neighbours.
 */
export const SeparateTremolos: Story = {
  render: () => html`
    <music-staff clef="treble" time="2/4">
      ${[
        ['B', 'E'],
        ['F', 'A'],
        ['D', 'E'],
        ['A', 'F'],
      ].map(
        ([first, second]) => html`
          <music-tremolo strokes="2">
            <music-note
              note=${first}
              octave=${first === 'D' ? 5 : 4}
              duration="eighth"
            ></music-note>
            <music-note
              note=${second}
              octave=${second === 'E' ? 5 : 4}
              duration="eighth"
            ></music-note>
          </music-tremolo>
        `
      )}
    </music-staff>
  `,
};

/**
 * A slur only when that is the articulation; a slur over the whole figure
 * stands in for a tie between tremolos.
 */
export const Slurs: Story = {
  render: () => html`
    <music-staff clef="treble" time="2/4">
      <music-tremolo strokes="2">
        <music-note
          note="A"
          octave="4"
          duration="eighth"
          slur="start"
        ></music-note>
        <music-note
          note="F"
          octave="4"
          duration="eighth"
          slur="end"
        ></music-note>
      </music-tremolo>
      <music-tremolo strokes="2">
        <music-note
          note="E"
          octave="4"
          duration="eighth"
          slur="start"
        ></music-note>
        <music-note
          note="B"
          octave="4"
          duration="eighth"
          slur="end"
        ></music-note>
      </music-tremolo>
      <music-note note="G" octave="4" duration="quarter"></music-note>
    </music-staff>
    <music-staff clef="treble" time="4/4">
      <music-tremolo>
        <music-note
          note="E"
          octave="4"
          duration="whole"
          slur="start"
        ></music-note>
        <music-note note="G" octave="4" duration="whole"></music-note>
      </music-tremolo>
    </music-staff>
    <music-staff clef="treble" time="4/4">
      <music-tremolo>
        <music-note note="E" octave="4" duration="dotted-half"></music-note>
        <music-note
          note="G"
          octave="4"
          duration="dotted-half"
          slur="end"
        ></music-note>
      </music-tremolo>
      <music-tremolo>
        <music-note note="C" octave="5" duration="quarter"></music-note>
        <music-note note="F" octave="4" duration="quarter"></music-note>
      </music-tremolo>
    </music-staff>
  `,
};

/**
 * Three or more pitches repeat in turn, each placed its share of the way
 * through; minims may beam together.
 */
export const ThreeOrMorePitches: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-tremolo>
        <music-note note="A" octave="4" duration="whole"></music-note>
        <music-note note="B" octave="4" duration="whole"></music-note>
        <music-note note="C" octave="5" duration="whole"></music-note>
      </music-tremolo>
    </music-staff>
    <music-staff clef="treble" time="3/4">
      <music-tremolo>
        <music-note note="B" octave="4" duration="dotted-half"></music-note>
        <music-note note="A" octave="4" duration="dotted-half"></music-note>
        <music-note note="G" octave="4" duration="dotted-half"></music-note>
        <music-note note="F" octave="4" duration="dotted-half"></music-note>
      </music-tremolo>
    </music-staff>
    <music-staff clef="treble" time="2/4">
      <music-tremolo beam-attach="all">
        <music-note note="G" octave="4" duration="half"></music-note>
        <music-note note="A" octave="4" duration="half"></music-note>
        <music-note note="D" octave="4" duration="half"></music-note>
      </music-tremolo>
    </music-staff>
  `,
};

/**
 * Between two staves: one `<music-tremolo tremolo-group>` per hand, each
 * holding a hidden rest for the other hand's share. The beams sit mid-system;
 * with a beam joining the stems, the tremolo beams hang below it.
 */
export const BetweenTwoStaves: Story = {
  render: () => html`
    <music-composition>
      <music-measure>
        <music-staff clef="treble" time="4/4" group="grand">
          <music-tremolo tremolo-group="bar-1">
            <music-rest duration="whole" hidden></music-rest>
            <music-note note="E" octave="5" duration="whole"></music-note>
          </music-tremolo>
        </music-staff>
        <music-staff clef="bass" time="4/4">
          <music-tremolo tremolo-group="bar-1">
            <music-note note="A" octave="2" duration="whole"></music-note>
            <music-rest duration="whole" hidden></music-rest>
          </music-tremolo>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="4/4" group="grand">
          <music-tremolo tremolo-group="bar-2">
            <music-note note="C" octave="6" duration="whole"></music-note>
            <music-rest duration="whole" hidden></music-rest>
          </music-tremolo>
        </music-staff>
        <music-staff clef="bass" time="4/4">
          <music-tremolo tremolo-group="bar-2">
            <music-rest duration="whole" hidden></music-rest>
            <music-note note="C" octave="4" duration="whole"></music-note>
          </music-tremolo>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="4/4" group="grand">
          <music-tremolo tremolo-group="bar-3" strokes="2">
            <music-rest duration="half" hidden></music-rest>
            <music-note note="F" octave="5" duration="half"></music-note>
          </music-tremolo>
          <music-rest duration="half"></music-rest>
        </music-staff>
        <music-staff clef="bass" time="4/4">
          <music-tremolo tremolo-group="bar-3" strokes="2" beam-attach="outer">
            <music-note note="A" octave="2" duration="half"></music-note>
            <music-rest duration="half" hidden></music-rest>
          </music-tremolo>
          <music-rest duration="half"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};
