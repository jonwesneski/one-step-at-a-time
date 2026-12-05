import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import '../index';

/**
 * Several voices on one staff.
 *
 * How the attributes interact:
 * - Each `<music-voice>` is its own timeline within the staff.
 * - `size="cue"` on a voice draws its notes at three quarters size.
 * - A `<music-clef>` change applies to every voice from where it is written.
 */
const meta: Meta = {
  title: 'Universal Notations/Voices',
  component: 'music-voice',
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

const twoVoicesBasic = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note note="C" octave="5" duration="quarter"></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
    </music-voice>
    <music-voice>
      <music-note note="B" octave="3" duration="quarter"></music-note>
      <music-note note="A" octave="3" duration="quarter"></music-note>
      <music-note note="G" octave="3" duration="quarter"></music-note>
      <music-note note="F" octave="3" duration="quarter"></music-note>
    </music-voice>
  </music-staff>
`;

const twoVoicesIndependentRhythm = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note note="E" octave="5" duration="eighth"></music-note>
      <music-note note="D" octave="5" duration="eighth"></music-note>
      <music-note note="C" octave="5" duration="eighth"></music-note>
      <music-note note="D" octave="5" duration="eighth"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
    </music-voice>
    <music-voice>
      <music-note note="B" octave="3" duration="half"></music-note>
      <music-note note="F" octave="3" duration="half"></music-note>
    </music-voice>
  </music-staff>
`;

const twoVoicesUnisonNote = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        articulation="staccato"
      ></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
    </music-voice>
    <music-voice>
      <music-note note="C" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="G" octave="5" duration="quarter"></music-note>
      <music-note note="B" octave="5" duration="quarter"></music-note>
    </music-voice>
  </music-staff>
`;

const twoVoicesCombinedStem = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note note="C" octave="5" duration="quarter"></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="half"></music-note>
    </music-voice>
    <music-voice>
      <music-note note="E" octave="4" duration="quarter"></music-note>
      <music-note note="F" octave="4" duration="quarter"></music-note>
      <music-note note="G" octave="4" duration="half"></music-note>
    </music-voice>
  </music-staff>
`;

const twoVoicesSharedRest = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note note="C" octave="5" duration="quarter"></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-rest duration="half"></music-rest>
    </music-voice>
    <music-voice>
      <music-note note="B" octave="3" duration="quarter"></music-note>
      <music-note note="G" octave="3" duration="quarter"></music-note>
      <music-rest duration="half"></music-rest>
    </music-voice>
  </music-staff>
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-rest duration="whole"></music-rest>
    </music-voice>
    <music-voice>
      <music-rest duration="whole"></music-rest>
    </music-voice>
  </music-staff>
`;

/**
 * Two `<music-voice>` elements on one staff.
 *
 *
 */
export const TwoVoices: Story = {
  render: () =>
    gallery([
      ['Basic', twoVoicesBasic],
      ['Independent rhythm', twoVoicesIndependentRhythm],
      ['Unison note', twoVoicesUnisonNote],
      ['Combined stem', twoVoicesCombinedStem],
      ['Shared rest', twoVoicesSharedRest],
    ]),
};

const twoVoicesTieAcrossBarline = html`
  <music-composition key-sig="C" mode="major" time="4/4">
    <music-measure>
      <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
        <music-voice>
          <music-note note="C" octave="5" duration="quarter"></music-note>
          <music-note note="D" octave="5" duration="quarter"></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
          <music-note
            note="F"
            octave="5"
            duration="quarter"
            tie="start"
          ></music-note>
        </music-voice>
        <music-voice>
          <music-note note="C" octave="4" duration="whole"></music-note>
        </music-voice>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
        <music-voice>
          <music-note
            note="F"
            octave="5"
            duration="half"
            tie="end"
          ></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
          <music-note note="D" octave="5" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note note="C" octave="4" duration="whole"></music-note>
        </music-voice>
      </music-staff>
    </music-measure>
  </music-composition>
`;

const twoVoicesWithTupletInLowerVoice = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note note="E" octave="5" duration="half"></music-note>
      <music-note
        note="D"
        octave="5"
        duration="half"
        articulation="staccato"
      ></music-note>
    </music-voice>
    <music-voice>
      <music-tuplet ratio="3">
        <music-note note="B" octave="3" duration="quarter"></music-note>
        <music-note note="A" octave="3" duration="quarter"></music-note>
        <music-note note="G" octave="3" duration="quarter"></music-note>
      </music-tuplet>
      <music-note note="F" octave="3" duration="half"></music-note>
    </music-voice>
  </music-staff>
`;

const twoVoicesWithDynamicsInBothVoices = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        dynamic="f"
        articulation="staccato"
      ></music-note>
      <music-note
        note="D"
        octave="5"
        duration="quarter"
        articulation="staccato"
      ></music-note>
      <music-note
        note="E"
        octave="5"
        duration="quarter"
        articulation="staccato"
      ></music-note>
      <music-note
        note="F"
        octave="5"
        duration="quarter"
        articulation="staccato"
      ></music-note>
    </music-voice>
    <music-voice>
      <music-note
        note="B"
        octave="3"
        duration="quarter"
        dynamic="pp"
      ></music-note>
      <music-note note="A" octave="3" duration="quarter"></music-note>
      <music-note note="G" octave="3" duration="quarter"></music-note>
      <music-note note="F" octave="3" duration="quarter"></music-note>
    </music-voice>
  </music-staff>
`;

const twoVoicesWithTrillInLowerVoice = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note note="E" octave="5" duration="half"></music-note>
      <music-note
        note="D"
        octave="5"
        duration="half"
        articulation="staccato"
      ></music-note>
    </music-voice>
    <music-voice>
      <music-note note="B" octave="3" duration="half" trill></music-note>
      <music-note note="F" octave="3" duration="half"></music-note>
    </music-voice>
  </music-staff>
`;

/**
 * Ties, tuplets, dynamics and trills used inside two voices.
 *
 *
 */
export const TwoVoicesWithOtherNotation: Story = {
  render: () =>
    gallery([
      ['Tie across a barline', twoVoicesTieAcrossBarline],
      ['Tuplet in the lower voice', twoVoicesWithTupletInLowerVoice],
      ['Dynamics in both voices', twoVoicesWithDynamicsInBothVoices],
      ['Trill in the lower voice', twoVoicesWithTrillInLowerVoice],
    ]),
};

const threeVoicesContextualMiddle = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note
        note="G"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
      <music-note
        note="F"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
      <music-note
        note="E"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
      <music-note
        note="D"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
    </music-voice>
    <music-voice>
      <music-note note="C" octave="3" duration="quarter"></music-note>
      <music-note note="D" octave="3" duration="quarter"></music-note>
      <music-note note="E" octave="3" duration="quarter"></music-note>
      <music-note note="F" octave="3" duration="quarter"></music-note>
    </music-voice>
    <music-voice>
      <music-note
        note="E"
        octave="3"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
      <music-note
        note="F"
        octave="3"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
      <music-note
        note="G"
        octave="3"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
      <music-note
        note="A"
        octave="3"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
    </music-voice>
  </music-staff>
`;

const threeVoicesCollision = html`
  <music-staff clef="treble" time="4/4">
    <music-voice>
      <music-note
        note="G"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
      <music-note
        note="F"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
      <music-note
        note="E"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
      <music-note
        note="D"
        octave="5"
        duration="quarter"
        articulation="accent"
      ></music-note>
    </music-voice>
    <music-voice>
      <music-note note="C" octave="3" duration="quarter"></music-note>
      <music-note note="D" octave="3" duration="quarter"></music-note>
      <music-note note="E" octave="3" duration="quarter"></music-note>
      <music-note note="F" octave="3" duration="quarter"></music-note>
    </music-voice>
    <music-voice>
      <music-note
        note="E"
        octave="5"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
      <music-note
        note="D"
        octave="5"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
      <music-note
        note="G"
        octave="3"
        duration="quarter"
        articulation="tenuto"
      ></music-note>
    </music-voice>
  </music-staff>
`;

/**
 * Three `<music-voice>` elements on one staff.
 *
 *
 */
export const ThreeVoices: Story = {
  render: () =>
    gallery([
      ['Contextual middle voice', threeVoicesContextualMiddle],
      ['Collision', threeVoicesCollision],
    ]),
};

/**
 * A clef change inside one voice applies to both.
 */
export const TwoVoicesMidStreamClefChange: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-voice>
        <music-note
          note="C"
          octave="5"
          duration="quarter"
          articulation="accent"
        ></music-note>
        <music-note
          note="D"
          octave="5"
          duration="quarter"
          articulation="accent"
        ></music-note>
        <music-clef clef="bass"></music-clef>
        <music-note
          note="C"
          octave="4"
          duration="quarter"
          articulation="accent"
        ></music-note>
        <music-note
          note="B"
          octave="3"
          duration="quarter"
          articulation="accent"
        ></music-note>
      </music-voice>
      <music-voice>
        <music-note note="C" octave="4" duration="half"></music-note>
        <music-note note="C" octave="3" duration="half"></music-note>
      </music-voice>
    </music-staff>
  `,
};

/**
 * Up/down parts a second apart share one stem line, with the up-stem part
 * left. A lone dot on the left part separates the parts unless its space
 * clears the other head; two dotted parts share one column after both; a
 * crossed up-stem part moves clear of the other part's head and dot; the
 * lower part's dot on a line drops to the space below.
 */
export const TwoVoicesDotted: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 24px">
      <music-staff clef="treble" time="4/4">
        <music-voice>
          <music-note note="A" octave="4" duration="dotted-half"></music-note>
          <music-note note="C" octave="5" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note note="G" octave="4" duration="half"></music-note>
          <music-note note="F" octave="4" duration="half"></music-note>
        </music-voice>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-voice>
          <music-note note="B" octave="4" duration="dotted-half"></music-note>
          <music-note note="B" octave="4" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note note="A" octave="4" duration="half"></music-note>
          <music-note note="G" octave="4" duration="half"></music-note>
        </music-voice>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-voice>
          <music-note note="A" octave="4" duration="dotted-half"></music-note>
          <music-note note="A" octave="4" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note
            note="G"
            octave="4"
            duration="dotted-quarter"
          ></music-note>
          <music-note note="G" octave="4" duration="eighth"></music-note>
          <music-note note="F" octave="4" duration="half"></music-note>
        </music-voice>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-voice>
          <music-note note="E" octave="4" duration="half"></music-note>
          <music-note note="A" octave="4" duration="half"></music-note>
        </music-voice>
        <music-voice>
          <music-note note="C" octave="5" duration="dotted-half"></music-note>
          <music-note note="G" octave="4" duration="quarter"></music-note>
        </music-voice>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-voice>
          <music-note note="F" octave="4" duration="dotted-half"></music-note>
          <music-note note="C" octave="5" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note note="G" octave="4" duration="half"></music-note>
          <music-note note="C" octave="5" duration="half"></music-note>
        </music-voice>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-voice>
          <music-note note="D" octave="5" duration="dotted-half"></music-note>
          <music-note note="D" octave="5" duration="quarter"></music-note>
        </music-voice>
        <music-voice>
          <music-note
            note="G"
            octave="4"
            duration="dotted-quarter"
          ></music-note>
          <music-rest duration="dotted-quarter"></music-rest>
          <music-note note="G" octave="4" duration="quarter"></music-note>
        </music-voice>
      </music-staff>
    </div>
  `,
};

/**
 * `size="cue"` on a voice draws every note and chord in it at ¾: heads keep
 * their stave positions, and stems, tails, beams, dots, accidentals, ledger
 * lines, marks and grace notes shrink with them. A cue run never beams with
 * a full-size note.
 */
export const CueSizedVoice: Story = {
  render: () => html`
    <music-measure>
      <music-staff clef="treble" time="4/4">
        <music-voice size="cue">
          <music-note note="F#" octave="5" duration="eighth"></music-note>
          <music-note note="A" octave="5" duration="sixteenth"></music-note>
          <music-note note="Bb" octave="5" duration="sixteenth"></music-note>
          <music-note
            note="C"
            octave="6"
            duration="dotted-quarter"
            articulation="accent"
          ></music-note>
          <music-note note="E" octave="5" duration="eighth"></music-note>
          <music-chord duration="quarter" grace="G" grace-octave="5">
            <music-note note="D#" octave="5"></music-note>
            <music-note note="E" octave="5"></music-note>
            <music-note note="G" octave="5"></music-note>
          </music-chord>
        </music-voice>
        <music-voice>
          <music-note note="G#" octave="4" duration="eighth"></music-note>
          <music-note note="B" octave="4" duration="sixteenth"></music-note>
          <music-note note="Eb" octave="4" duration="sixteenth"></music-note>
          <music-note
            note="D"
            octave="4"
            duration="dotted-quarter"
            articulation="accent"
          ></music-note>
          <music-note note="F" octave="4" duration="eighth"></music-note>
          <music-chord duration="quarter" grace="A" grace-octave="4">
            <music-note note="C#" octave="4"></music-note>
            <music-note note="D" octave="4"></music-note>
            <music-note note="F" octave="4"></music-note>
          </music-chord>
        </music-voice>
      </music-staff>
    </music-measure>
    <music-measure style="margin-top: 24px;">
      <music-staff clef="treble" time="4/4">
        <music-note note="D" octave="5" duration="eighth"></music-note>
        <music-note
          note="E"
          octave="5"
          duration="eighth"
          size="cue"
        ></music-note>
        <music-note
          note="F"
          octave="5"
          duration="eighth"
          size="cue"
        ></music-note>
        <music-note note="G" octave="5" duration="eighth"></music-note>
        <music-note
          note="A"
          octave="3"
          duration="quarter"
          size="cue"
        ></music-note>
        <music-note note="A" octave="3" duration="quarter"></music-note>
      </music-staff>
    </music-measure>
  `,
};
