import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import './index';

/**
 * Notation that spans the two hands of a keyboard part.
 *
 * How the attributes interact:
 * - `group="grand"` on the upper `<music-staff>` pairs it with the staff below
 *   in one `<music-measure>`.
 * - `beam-group`, `tuplet-group` and `dynamic-shared` join notes across the
 *   two staves; `crescendo`/`diminuendo` start and end on either staff.
 * - `octave-shift` on each hand places its sign around the shared beam.
 * - `shared-stem-for=<id>` draws one stem for a note on each staff.
 */
const meta: Meta = {
  title: 'Instruments/Keyboard',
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
 * A slur from the right hand to the left.
 *
 * How the attributes interact:
 * - `slur="start"` and `slur="end"` on notes of different staves in one measure.
 */
export const CrossStaffSlur: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="4/4">
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig="C"
          mode="major"
          time="4/4"
        >
          <music-note
            note="C"
            octave="5"
            duration="quarter"
            slur="start"
          ></music-note>
          <music-note note="D" octave="5" duration="quarter"></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
          <music-note note="F" octave="5" duration="quarter"></music-note>
        </music-staff>
        <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
          <music-note note="C" octave="4" duration="half"></music-note>
          <music-note
            note="G"
            octave="3"
            duration="half"
            slur="end"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

const doubleStemmedBeam = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="C"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="D"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="E"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="F"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note
          note="C"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="D"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="E"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="F"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const doubleStemmedBeamWithSecondaryBeamBothHandsTogether = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="C"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="D"
          octave="5"
          duration="sixteenth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="E"
          octave="5"
          duration="sixteenth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="F"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note
          note="C"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="D"
          octave="3"
          duration="sixteenth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="E"
          octave="3"
          duration="sixteenth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="F"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const doubleStemmedBeamWithSecondaryBeam = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="C"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="A"
          octave="4"
          duration="sixteenth"
          beam-group="g1"
        ></music-note>
        <music-rest duration="sixteenth"></music-rest>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="sixteenth"></music-rest>
        <music-note
          note="E"
          octave="3"
          duration="sixteenth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="C"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const doubleStemmedBeamWithRests = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="C"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-rest duration="eighth" beam-group="g1"></music-rest>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note
          note="D"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note
          note="E"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const doubleStemmedBeamWithCenteredRest = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="C"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-rest
          duration="eighth"
          beam-group="g1"
          rest-staff-side="centered"
        ></music-rest>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-rest duration="eighth"></music-rest>
        <music-note
          note="D"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const doubleStemmedBeamWithInnerVoiceArticulation = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="G"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-note note="A" octave="5" duration="eighth"></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-voice>
          <music-note note="C" octave="4" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note
            note="C"
            octave="3"
            duration="eighth"
            beam-group="g1"
            articulation="staccato"
          ></music-note>
          <music-note note="D" octave="3" duration="eighth"></music-note>
        </music-voice>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const doubleStemmedBeamWithSlur = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="G"
          octave="5"
          duration="eighth"
          beam-group="g1"
          slur="start"
        ></music-note>
        <music-rest duration="eighth"></music-rest>
        <music-note
          note="A"
          octave="5"
          duration="eighth"
          beam-group="g1"
          slur="end"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-rest duration="eighth"></music-rest>
        <music-note
          note="C"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const doubleStemmedBeamWithInnerVoiceSlur = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="G"
          octave="5"
          duration="eighth"
          beam-group="g1"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-voice>
          <music-note note="C" octave="4" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note
            note="C"
            octave="3"
            duration="eighth"
            beam-group="g1"
            slur="start"
          ></music-note>
          <music-note note="D" octave="3" duration="eighth" slur="end">
          </music-note>
        </music-voice>
      </music-staff>
    </music-measure>
  </music-composition>
`;

/**
 * One beam shared by both hands: the stems cross the gap and meet one beam, with a secondary beam, rests, inner voices, slurs and articulations placed around it.
 *
 * How the attributes interact:
 * - `beam-group` on notes in different staves of one `<music-measure>` joins them under one beam.
 * - A `<music-rest beam-group>` joins the beam; `rest-staff-side="centered"` moves it to the middle of the gap.
 */
export const DoubleStemmedBeams: Story = {
  render: () =>
    gallery([
      ['Basic', doubleStemmedBeam],
      [
        'Secondary beam, both hands together',
        doubleStemmedBeamWithSecondaryBeamBothHandsTogether,
      ],
      ['Secondary beam, hands apart', doubleStemmedBeamWithSecondaryBeam],
      ['Rests in the beam', doubleStemmedBeamWithRests],
      ['Centred rest in the beam', doubleStemmedBeamWithCenteredRest],
      ['Inner voice articulation', doubleStemmedBeamWithInnerVoiceArticulation],
      ['Slur', doubleStemmedBeamWithSlur],
      ['Inner voice slur', doubleStemmedBeamWithInnerVoiceSlur],
    ]),
};

/**
 * A note of the left hand drawn on the same stem as one of the right.
 *
 * How the attributes interact:
 * - `shared-stem-for` on the lower note names the `id` of the upper one.
 */
export const SharedStem: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="4/4">
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig="C"
          mode="major"
          time="4/4"
        >
          <music-note note="C" octave="5" duration="quarter"></music-note>
          <music-note note="D" octave="5" duration="quarter"></music-note>
          <music-note
            note="E"
            octave="5"
            duration="quarter"
            id="melody-e5"
          ></music-note>
          <music-note note="F" octave="5" duration="quarter"></music-note>
        </music-staff>
        <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
          <music-rest duration="half"></music-rest>
          <music-note
            note="E"
            octave="3"
            duration="quarter"
            shared-stem-for="melody-e5"
          ></music-note>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

const doubleStemmedBeamWithCrossStaffTuplet = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-tuplet ratio="3">
          <music-note
            note="G"
            octave="5"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="A"
            octave="5"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="B"
            octave="5"
            duration="eighth"
            beam-group="g1"
          ></music-note>
        </music-tuplet>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note
          note="C"
          octave="3"
          duration="eighth"
          beam-group="g1"
        ></music-note>
        <music-rest duration="quarter"></music-rest>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const crossStaffTupletWithoutBeam = html`
  <music-composition key-sig="C" mode="major" time="2/4">
    <music-measure>
      <music-staff clef="treble" group="grand">
        <music-tuplet ratio="3" tuplet-group="t1">
          <music-note note="A" octave="4" duration="quarter"></music-note>
          <music-note note="G" octave="5" duration="quarter"></music-note>
          <music-rest duration="quarter" hidden></music-rest>
        </music-tuplet>
      </music-staff>
      <music-staff clef="bass">
        <music-tuplet ratio="3" tuplet-group="t1">
          <music-rest duration="half" hidden></music-rest>
          <music-note note="F" octave="3" duration="quarter"></music-note>
        </music-tuplet>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble" group="grand">
        <music-tuplet ratio="5" tuplet-group="t2">
          <music-rest duration="half" hidden></music-rest>
          <music-note note="E" octave="5" duration="sixteenth"></music-note>
          <music-note note="B" octave="5" duration="sixteenth"></music-note>
        </music-tuplet>
      </music-staff>
      <music-staff clef="bass">
        <music-tuplet ratio="5" tuplet-group="t2">
          <music-note note="C" octave="3" duration="half"></music-note>
          <music-rest duration="eighth" hidden></music-rest>
        </music-tuplet>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const crossStaffTupletOuterNotesSameStaff = html`
  <music-composition key-sig="C" mode="major" time="2/4">
    <music-measure>
      <music-staff clef="treble" group="grand">
        <music-tuplet ratio="3">
          <music-rest duration="quarter"></music-rest>
          <music-chord duration="quarter">
            <music-note note="B" octave="4" duration="quarter"></music-note>
            <music-note note="F" octave="5" duration="quarter"></music-note>
          </music-chord>
          <music-rest duration="quarter"></music-rest>
        </music-tuplet>
      </music-staff>
      <music-staff clef="bass">
        <music-tuplet ratio="3">
          <music-note note="F" octave="3" duration="quarter"></music-note>
          <music-rest duration="quarter"></music-rest>
          <music-note note="C" octave="3" duration="quarter"></music-note>
        </music-tuplet>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble" group="grand">
        <music-tuplet ratio="3" tuplet-group="t1">
          <music-rest duration="quarter" hidden></music-rest>
          <music-chord duration="quarter">
            <music-note note="B" octave="4" duration="quarter"></music-note>
            <music-note note="F" octave="5" duration="quarter"></music-note>
          </music-chord>
          <music-rest duration="quarter" hidden></music-rest>
        </music-tuplet>
      </music-staff>
      <music-staff clef="bass">
        <music-tuplet ratio="3" tuplet-group="t1">
          <music-note note="F" octave="3" duration="quarter"></music-note>
          <music-rest duration="quarter" hidden></music-rest>
          <music-note note="C" octave="3" duration="quarter"></music-note>
        </music-tuplet>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble" group="grand">
        <music-tuplet ratio="3" tuplet-group="t2" placement="above">
          <music-rest duration="quarter" hidden></music-rest>
          <music-chord duration="quarter">
            <music-note note="B" octave="4" duration="quarter"></music-note>
            <music-note note="F" octave="5" duration="quarter"></music-note>
          </music-chord>
          <music-rest duration="quarter" hidden></music-rest>
        </music-tuplet>
      </music-staff>
      <music-staff clef="bass">
        <music-tuplet ratio="3" tuplet-group="t2">
          <music-note note="F" octave="3" duration="quarter"></music-note>
          <music-rest duration="quarter" hidden></music-rest>
          <music-note note="C" octave="3" duration="quarter"></music-note>
        </music-tuplet>
      </music-staff>
    </music-measure>
  </music-composition>
`;

/**
 * A single line passed between the hands under one tuplet indication.
 *
 * How the attributes interact:
 * - One `<music-tuplet tuplet-group>` per staff holds that staff's share of the tuplet's time, with `<music-rest hidden>` for the beats the other hand plays; outer notes on different staves give one bracket centred between them.
 * - With the outer notes on one staff, separate per-hand tuplets are the clearest option; one `tuplet-group` puts the bracket outside the system on the outer notes' own side, and `placement="above"` flips it.
 */
export const CrossStaffTuplets: Story = {
  render: () =>
    gallery([
      ['Under a shared beam', doubleStemmedBeamWithCrossStaffTuplet],
      [
        'No shared beam: one bracket between the staves',
        crossStaffTupletWithoutBeam,
      ],
      ['Outer notes on one staff', crossStaffTupletOuterNotesSameStaff],
    ]),
};

const handCrossingPassage = html`
  <music-composition key-sig="C" mode="major" time="3/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="3/4"
      >
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-note note="E" octave="4" duration="eighth"></music-note>
        <music-note note="G" octave="4" duration="eighth"></music-note>
        <music-note
          note="B"
          octave="4"
          duration="eighth"
          slur="start"
          id="hand-crossing-passage-leg1-end"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="3/4">
        <music-note
          note="E"
          octave="3"
          duration="eighth"
          slur="end"
          for="hand-crossing-passage-leg1-end"
        ></music-note>
        <music-note note="G" octave="3" duration="eighth"></music-note>
        <music-note note="B" octave="3" duration="eighth"></music-note>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="3/4"
      >
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-note
          note="C"
          octave="5"
          duration="eighth"
          stem-direction="down"
        ></music-note>
        <music-note
          note="E"
          octave="5"
          duration="eighth"
          stem-direction="down"
        ></music-note>
        <music-note
          note="G"
          octave="5"
          duration="eighth"
          stem-direction="down"
          slur="start"
          id="hand-crossing-passage-leg2-end"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="3/4">
        <music-note
          note="C"
          octave="4"
          duration="eighth"
          stem-direction="up"
          slur="end"
          for="hand-crossing-passage-leg2-end"
        ></music-note>
        <music-note
          note="E"
          octave="4"
          duration="eighth"
          stem-direction="up"
        ></music-note>
        <music-note
          note="G"
          octave="4"
          duration="eighth"
          stem-direction="up"
        ></music-note>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const handCrossingPassageChained = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-note note="D" octave="4" duration="eighth"></music-note>
        <music-note note="F" octave="4" duration="eighth"></music-note>
        <music-note note="A" octave="4" duration="eighth"></music-note>
        <music-note
          note="D"
          octave="5"
          duration="eighth"
          slur-group="phrase1"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note
          note="F"
          octave="2"
          duration="eighth"
          slur-group="phrase1"
        ></music-note>
        <music-note note="A" octave="2" duration="eighth"></music-note>
        <music-note note="D" octave="3" duration="eighth"></music-note>
        <music-note note="F" octave="3" duration="eighth"></music-note>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-note note="A" octave="4" duration="eighth"></music-note>
        <music-note note="C" octave="5" duration="eighth"></music-note>
        <music-note note="E" octave="5" duration="eighth"></music-note>
        <music-note
          note="G"
          octave="5"
          duration="eighth"
          slur-group="phrase1"
        ></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note
          note="C"
          octave="3"
          duration="eighth"
          slur-group="phrase1"
        ></music-note>
        <music-note note="E" octave="3" duration="eighth"></music-note>
        <music-note note="A" octave="3" duration="eighth"></music-note>
        <music-note note="C" octave="4" duration="eighth"></music-note>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
    </music-measure>
  </music-composition>
`;

/**
 * Passages where the hands cross, joined by slurs that run between the staves.
 *
 * How the attributes interact:
 * - `slur="start"` / `slur="end"` with `for=<id>` on the end note joins a slur across the two staves.
 */
export const HandCrossing: Story = {
  render: () =>
    gallery([
      ['Hand crossing', handCrossingPassage],
      ['Chained crossings', handCrossingPassageChained],
    ]),
};

const whiteKeyGlissando = html`
  <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
    <music-note
      note="C"
      octave="4"
      duration="half"
      glissando="start"
      glissando-hint="white-key"
    ></music-note>
    <music-note
      note="C"
      octave="6"
      duration="half"
      glissando="end"
    ></music-note>
  </music-staff>
`;

const blackKeyGlissando = html`
  <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
    <music-note
      note="C#"
      octave="4"
      duration="half"
      glissando="start"
      glissando-hint="black-key"
    ></music-note>
    <music-note
      note="C#"
      octave="6"
      duration="half"
      glissando="end"
    ></music-note>
  </music-staff>
`;

const glissandoAcrossARest = html`
  <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
    <music-note
      note="C"
      octave="4"
      duration="quarter"
      glissando="start"
    ></music-note>
    <music-rest duration="quarter"></music-rest>
    <music-note
      note="G"
      octave="5"
      duration="half"
      glissando="end"
    ></music-note>
  </music-staff>
`;

/**
 * Glissando lines between keys of one staff.
 *
 * How the attributes interact:
 * - `glissando="start"` and `glissando="end"` on a pair of notes draw the line; `glissando-hint` selects the white-key or black-key style.
 */
export const Glissandos: Story = {
  render: () =>
    gallery([
      ['White keys', whiteKeyGlissando],
      ['Black keys', blackKeyGlissando],
      ['Across a rest', glissandoAcrossARest],
    ]),
};

const sharedDynamicBetweenStaves = html`
  <music-measure>
    <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
      <music-note
        note="C"
        octave="5"
        duration="whole"
        dynamic="mf"
        dynamic-shared
      ></music-note>
    </music-staff>
    <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
      <music-note note="C" octave="3" duration="whole"></music-note>
    </music-staff>
  </music-measure>
`;

const sharedHairpinBetweenStaves = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note
          note="C"
          octave="5"
          duration="half"
          dynamic="p"
          dynamic-shared
          crescendo="start"
        ></music-note>
        <music-note note="E" octave="5" duration="half"></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note note="C" octave="3" duration="half"></music-note>
        <music-note
          note="G"
          octave="3"
          duration="half"
          dynamic="f"
          crescendo="end"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const perVoiceDynamicsOnOneHand = html`
  <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
    <music-voice>
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        dynamic="f"
      ></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
    </music-voice>
    <music-voice>
      <music-note
        note="C"
        octave="4"
        duration="quarter"
        dynamic="p"
      ></music-note>
      <music-note note="B" octave="3" duration="quarter"></music-note>
      <music-note note="A" octave="3" duration="quarter"></music-note>
      <music-note note="G" octave="3" duration="quarter"></music-note>
    </music-voice>
  </music-staff>
`;

/**
 * A dynamic or hairpin that governs both hands sits between the staves.
 *
 * How the attributes interact:
 * - `dynamic-shared` on a note puts its `dynamic` in the gap between the staves, shared by both hands; `crescendo="start"` and `crescendo="end"` on notes of either staff draw one hairpin there.
 * - Without `dynamic-shared`, a `dynamic` stays with its own voice.
 */
export const DynamicsBetweenStaves: Story = {
  render: () =>
    gallery([
      ['Shared dynamic', sharedDynamicBetweenStaves],
      ['Shared hairpin', sharedHairpinBetweenStaves],
      ['Per-voice dynamics on one hand', perVoiceDynamicsOnOneHand],
    ]),
};

/**
 * A hairpin for both hands stays mid-system under the shared beam, crossing
 * stems but never the beam, rather than moving outside the system.
 */
export const DoubleStemmedBeamWithSharedHairpin: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="2/4">
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig="C"
          mode="major"
          time="2/4"
        >
          <music-note
            note="C"
            octave="5"
            duration="thirtysecond"
            beam-group="g1"
            dynamic="p"
            dynamic-shared
            crescendo="start"
          ></music-note>
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-chord duration="thirtysecond" beam-group="g1"
            ><music-note
              note="B"
              octave="5"
              duration="thirtysecond"
            ></music-note
            ><music-note
              note="C"
              octave="6"
              duration="thirtysecond"
            ></music-note
          ></music-chord>
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-note
            note="E"
            octave="5"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-note
            note="C"
            octave="5"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-chord duration="quarter" dynamic="ff" crescendo="end"
            ><music-note note="F" octave="4" duration="quarter"></music-note
            ><music-note note="G" octave="4" duration="quarter"></music-note
            ><music-note note="C" octave="5" duration="quarter"></music-note
          ></music-chord>
        </music-staff>
        <music-staff clef="treble" key-sig="C" mode="major" time="2/4">
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-note
            note="F"
            octave="4"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-note
            note="G"
            octave="4"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-note
            note="B"
            octave="3"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-rest duration="thirtysecond" hidden></music-rest>
          <music-note
            note="F"
            octave="4"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-rest duration="quarter" hidden></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A one-hand hairpin obstructed by a double-stemmed group angles through
 * its own stave — one end outside it, the other in the gap — rather than
 * moving outside the system, far from the notes. Needs a composition about
 * 850px wide or more: narrower, the beam's high end sits too close to the
 * stave to leave room, and the hairpin keeps its row below the system.
 */
export const DoubleStemmedBeamWithAngledHairpin: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="3/4">
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig="C"
          mode="major"
          time="3/4"
        >
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="B"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="D"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-chord duration="sixteenth" beam-group="g1"
            ><music-note note="E" octave="5" duration="sixteenth"></music-note
            ><music-note note="B" octave="5" duration="sixteenth"></music-note
          ></music-chord>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="eighth" hidden></music-rest>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
        <music-staff clef="bass" key-sig="C" mode="major" time="3/4">
          <music-note
            note="D"
            octave="2"
            duration="sixteenth"
            beam-group="g1"
            crescendo="start"
          ></music-note>
          <music-note
            note="A"
            octave="2"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="E"
            octave="3"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-chord
            duration="sixteenth"
            stem-direction="down"
            dynamic="ff"
            crescendo="end"
            decrescendo="start"
            ><music-note note="C" octave="3" duration="sixteenth"></music-note
            ><music-note note="Eb" octave="3" duration="sixteenth"></music-note
          ></music-chord>
          <music-note
            note="G"
            octave="2"
            duration="sixteenth"
            decrescendo="end"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A swell under a double-stemmed group is placed like a hairpin chain: it
 * angles through its stave when there is room, otherwise it moves outside the
 * system rather than crossing the shared beam.
 */
export const DoubleStemmedBeamWithSwell: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="3/4">
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig="C"
          mode="major"
          time="3/4"
        >
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
            swell
          ></music-note>
          <music-note
            note="B"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="D"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-chord duration="sixteenth" beam-group="g1"
            ><music-note note="E" octave="5" duration="sixteenth"></music-note
            ><music-note note="B" octave="5" duration="sixteenth"></music-note
          ></music-chord>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="eighth" hidden></music-rest>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
        <music-staff clef="bass" key-sig="C" mode="major" time="3/4">
          <music-note
            note="D"
            octave="2"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="A"
            octave="2"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="E"
            octave="3"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-chord duration="sixteenth" stem-direction="down" dynamic="ff"
            ><music-note note="C" octave="3" duration="sixteenth"></music-note
            ><music-note note="Eb" octave="3" duration="sixteenth"></music-note
          ></music-chord>
          <music-note note="G" octave="2" duration="sixteenth"></music-note>
          <music-rest duration="eighth"></music-rest>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * When the group climbs and falls back, its beam lies flat across the gap and
 * leaves no room for an angled hairpin under it, so the hairpin keeps its own
 * row below the system.
 */
export const DoubleStemmedBeamHairpinFallback: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="3/4">
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig="C"
          mode="major"
          time="3/4"
        >
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="B"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="D"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-chord duration="sixteenth" beam-group="g1"
            ><music-note note="E" octave="5" duration="sixteenth"></music-note
            ><music-note note="B" octave="5" duration="sixteenth"></music-note
          ></music-chord>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
        <music-staff clef="bass" key-sig="C" mode="major" time="3/4">
          <music-note
            note="D"
            octave="2"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="A"
            octave="2"
            duration="sixteenth"
            beam-group="g1"
            crescendo="start"
          ></music-note>
          <music-note
            note="E"
            octave="3"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-chord
            duration="sixteenth"
            stem-direction="down"
            dynamic="ff"
            crescendo="end"
            decrescendo="start"
            ><music-note note="C" octave="3" duration="sixteenth"></music-note
            ><music-note note="Eb" octave="3" duration="sixteenth"></music-note
          ></music-chord>
          <music-note
            note="B"
            octave="3"
            duration="sixteenth"
            beam-group="g1"
            decrescendo="end"
          ></music-note>
          <music-note
            note="G"
            octave="3"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A short right-hand hairpin under a beam that crosses the middle of the gap
 * has no room there and is too short to angle, so it moves above the system.
 * A short right-hand hairpin under a beam that crosses the middle of the gap
 * has no room there and is too short to angle, so it moves above the system.
 */
export const DoubleStemmedBeamTrebleHairpinAbove: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="4/4">
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig="C"
          mode="major"
          time="4/4"
        >
          <music-note
            note="A"
            octave="5"
            duration="thirtysecond"
            beam-group="g1"
            dynamic="p"
            crescendo="start"
          ></music-note>
          <music-note
            note="B"
            octave="5"
            duration="thirtysecond"
            beam-group="g1"
            dynamic="f"
            crescendo="end"
          ></music-note>
          <music-note
            note="C"
            octave="6"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-note
            note="D"
            octave="6"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
        </music-staff>
        <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
          <music-note
            note="E"
            octave="2"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-note
            note="F"
            octave="2"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-note
            note="G"
            octave="2"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
          <music-note
            note="A"
            octave="2"
            duration="thirtysecond"
            beam-group="g1"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A shared hairpin crossing a barline stays in the gap between the hands,
 * stepping clear of the next measure's double-stemmed beam.
 */
export const SharedHairpinAcrossMeasures: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="4/4">
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-note
            note="C"
            octave="5"
            duration="half"
            dynamic="p"
            dynamic-shared
            crescendo="start"
          ></music-note>
          <music-note note="D" octave="5" duration="half"></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-note note="C" octave="3" duration="whole"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-note
            note="A"
            octave="5"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="B"
            octave="5"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="C"
            octave="6"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="D"
            octave="6"
            duration="eighth"
            beam-group="g1"
            dynamic="f"
            dynamic-shared
            crescendo="end"
          ></music-note>
          <music-note note="E" octave="5" duration="half"></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-note
            note="E"
            octave="2"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="F"
            octave="2"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="G"
            octave="2"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="A"
            octave="2"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note note="C" octave="3" duration="half"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Split at a system break, each half of a shared hairpin sits in its own
 * row's gap.
 */
export const SharedHairpinAcrossSystemBreak: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="4/4" max-width="320">
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-note note="C" octave="5" duration="half"></music-note>
          <music-note
            note="D"
            octave="5"
            duration="half"
            dynamic="f"
            dynamic-shared
            decrescendo="start"
          ></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-note note="C" octave="3" duration="whole"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-note
            note="E"
            octave="5"
            duration="half"
            dynamic="p"
            dynamic-shared
            decrescendo="end"
          ></music-note>
          <music-note note="F" octave="5" duration="half"></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-note note="E" octave="3" duration="whole"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Three staves with hand labels.
 *
 * How the attributes interact:
 * - `label` on a `<music-staff>` writes short text beside the staff, such as `r.h.`.
 */
export const ThreeStaveHandDistribution: Story = {
  render: () => html`
    <music-measure>
      <music-staff
        clef="treble"
        key-sig="C"
        mode="major"
        time="4/4"
        group="bracket"
        group-id="piano"
        label="r.h."
      >
        <music-note note="C" octave="6" duration="whole"></music-note>
      </music-staff>
      <music-staff
        clef="treble"
        key-sig="C"
        mode="major"
        time="4/4"
        group="bracket"
        group-id="piano"
      >
        <music-note note="C" octave="5" duration="whole"></music-note>
      </music-staff>
      <music-staff
        clef="bass"
        key-sig="C"
        mode="major"
        time="4/4"
        group="bracket"
        group-id="piano"
        label="l.h."
      >
        <music-note note="C" octave="3" duration="whole"></music-note>
      </music-staff>
    </music-measure>
  `,
};

/**
 * Both hands transposed under one common beam: each staff takes its own
 * octave sign, and the left hand's sits in the gap between its staff and the
 * beam, which rises clear of it.
 */
export const DoubleStemmedBeamBothHandsOctave: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="6/8">
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
            octave-shift="8va"
          ></music-note>
          <music-note
            note="B"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="D"
            octave="6"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="B"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="D"
            octave="6"
            duration="sixteenth"
            beam-group="g2"
            octave-stop
          ></music-note>
        </music-staff>
        <music-staff clef="treble">
          <music-note
            note="F"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
            octave-shift="8va"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="F"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
            octave-stop
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * The right hand sits low over ledger lines, leaving no room in the usual
 * gap for the left hand's octave line, the beam and long-enough stems: the
 * gap between the staves widens instead of the line moving toward the right
 * hand. The right hand plays at pitch, so the line also breaks around it.
 */
export const DoubleStemmedBeamOctaveTightGap: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="6/8">
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="C"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="C"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="C"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="C"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="C"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="C"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
        </music-staff>
        <music-staff clef="treble">
          <music-note
            note="F"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
            octave-shift="8va"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="F"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
            octave-stop
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-note note="E" octave="4" duration="quarter"></music-note>
          <music-note note="D" octave="4" duration="quarter"></music-note>
          <music-note note="C" octave="4" duration="quarter"></music-note>
        </music-staff>
        <music-staff clef="treble">
          <music-note note="C" octave="5" duration="quarter"></music-note>
          <music-note note="A" octave="4" duration="quarter"></music-note>
          <music-note note="F" octave="4" duration="quarter"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * One hand transposed under a common beam: the right hand's line is
 * authored as one span, but it breaks around the left hand's notes so they
 * aren't read as transposed too — each run restates the sign.
 */
export const DoubleStemmedBeamOneHandOctave: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="2/4">
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="E"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
            octave-shift="8va"
          ></music-note>
          <music-note
            note="A"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="C"
            octave="6"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="A"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="C"
            octave="6"
            duration="sixteenth"
            beam-group="g2"
            octave-stop
          ></music-note>
        </music-staff>
        <music-staff clef="treble">
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Both hands play every beat, so the right hand's line can't avoid the left
 * hand's notes: the left hand is marked loco instead, placed before its first
 * note rather than under the beam.
 */
export const DoubleStemmedBeamOctaveWithLoco: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="3/8">
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-note
            note="E"
            octave="6"
            duration="eighth"
            beam-group="g1"
            octave-shift="8va"
          ></music-note>
          <music-note
            note="E"
            octave="6"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="E"
            octave="6"
            duration="eighth"
            beam-group="g1"
            octave-stop
          ></music-note>
        </music-staff>
        <music-staff clef="treble">
          <music-note
            note="F"
            octave="5"
            duration="eighth"
            beam-group="g1"
            loco
          ></music-note>
          <music-note
            note="F"
            octave="5"
            duration="eighth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="F"
            octave="5"
            duration="eighth"
            beam-group="g1"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * The left hand's line continues from the previous bar over a common beam:
 * the beam clears it there too, and it breaks around the right hand's
 * untransposed notes like a line that starts in the bar.
 */
export const DoubleStemmedBeamOctaveAcrossMeasures: Story = {
  render: () => html`
    <music-composition key-sig="C" mode="major" time="6/8">
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-note note="G" octave="5" duration="quarter"></music-note>
          <music-note note="B" octave="5" duration="quarter"></music-note>
          <music-note note="D" octave="6" duration="quarter"></music-note>
        </music-staff>
        <music-staff clef="treble">
          <music-note
            note="F"
            octave="4"
            duration="quarter"
            octave-shift="8va"
          ></music-note>
          <music-note note="A" octave="4" duration="quarter"></music-note>
          <music-note note="C" octave="5" duration="quarter"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" group="grand">
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="B"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="D"
            octave="6"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="G"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="B"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="D"
            octave="6"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
        </music-staff>
        <music-staff clef="treble">
          <music-note
            note="F"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="sixteenth"
            beam-group="g1"
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-note
            note="F"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            beam-group="g2"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="sixteenth"
            beam-group="g2"
            octave-stop
          ></music-note>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
          <music-rest duration="sixteenth" hidden></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};
