import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import './index';

const meta: Meta = {
  title: 'Instruments/Winds & Brass',
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

// Four eighths on one pitch, each carrying `articulation`; slurred as a group
// when `slurred`.
const articulatedGroup = (articulation: string, slurred: boolean) => html`
  <music-measure>
    <music-staff clef="treble" time="2/4">
      ${[0, 1, 2, 3].map(
        (index) => html`<music-note
          note="E"
          octave="4"
          duration="eighth"
          articulation=${articulation}
          slur=${slurred && index === 0
            ? 'start'
            : slurred && index === 3
            ? 'end'
            : nothing}
        ></music-note>`
      )}
    </music-staff>
  </music-measure>
`;

/**
 * A wind player tongues every note unless it is slurred. Under a slur, marked
 * notes still get their own attack, with less separation (top row); without
 * slurs the articulation is more pronounced (bottom row).
 */
export const Articulation: Story = {
  render: () => html`
    <music-composition>
      ${articulatedGroup('staccato', true)} ${articulatedGroup('tenuto', true)}
      ${articulatedGroup('portato', true)}
    </music-composition>
    <music-composition>
      ${articulatedGroup('staccato', false)}
      ${articulatedGroup('tenuto', false)} ${articulatedGroup('portato', false)}
    </music-composition>
  `,
};

/**
 * A woodwind slur over a reiterated pitch needs marks under it: each note is
 * tongued again, so tenuto lines (or staccato dots) show the rearticulation.
 * A bare slur here is ungrammatical for woodwind; the alternative is a
 * written `legato` under the stave (bar 2, `technique-text`).
 */
export const ReiteratedPitchWoodwind: Story = {
  name: 'Reiterated Pitch (Woodwind)',
  render: () => html`
    <music-composition time="3/4">
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="D"
            octave="5"
            duration="quarter"
            articulation="tenuto"
            slur="start"
          ></music-note>
          <music-note
            note="D"
            octave="5"
            duration="quarter"
            articulation="tenuto"
          ></music-note>
          <music-note
            note="D"
            octave="5"
            duration="quarter"
            articulation="tenuto"
            slur="end"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="F"
            octave="5"
            duration="quarter"
            technique-text="legato"
            technique-text-placement="below"
            technique-text-style="italic"
          ></music-note>
          <music-note note="F" octave="5" duration="quarter"></music-note>
          <music-note note="F" octave="5" duration="quarter"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/** A slur over repeated notes in brass writing: legato tonguing. */
export const ReiteratedPitchBrass: Story = {
  name: 'Reiterated Pitch (Brass)',
  render: () => html`
    <music-staff clef="treble" time="3/4">
      <music-note
        note="D"
        octave="5"
        duration="quarter"
        slur="start"
      ></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-note
        note="D"
        octave="5"
        duration="quarter"
        slur="end"
      ></music-note>
    </music-staff>
  `,
};

/**
 * A woodwind phrase with breathing points: each ✓ sits above the stave in
 * the gap after the note the breath is taken from. The held notes swell
 * (`< >`), and the last bar's crescendo meets its diminuendo on one note.
 */
export const ReferencePhrase: Story = {
  name: 'Breathing (Reference)',
  render: () => html`
    <music-composition>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="A"
            octave="3"
            duration="quarter"
            slur="start"
          ></music-note>
          <music-note
            note="Bb"
            octave="4"
            duration="half"
            slur="end"
          ></music-note>
          <music-note note="G#" octave="4" duration="eighth"></music-note>
          <music-note
            note="E"
            octave="4"
            duration="eighth"
            tie="start"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="E"
            octave="4"
            duration="whole"
            tie="end"
            articulation="fermata"
            swell
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="E"
            octave="4"
            duration="quarter"
            articulation="staccato"
            breath-mark="tick"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="eighth"
            articulation="staccato"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
          <music-note
            note="A"
            octave="4"
            duration="eighth"
            articulation="staccato"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
          <music-note
            note="A"
            octave="4"
            duration="quarter"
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
            articulation="fermata"
            swell
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-note
            note="A"
            octave="4"
            duration="quarter"
            articulation="staccato"
            breath-mark="tick"
          ></music-note>
          <music-note
            note="E"
            octave="4"
            duration="quarter"
            articulation="staccato"
            slur="start"
            crescendo="start"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="quarter"
            articulation="staccato"
            slur="end"
            crescendo="end"
            decrescendo="start"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="quarter"
            articulation="staccato"
            decrescendo="end"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/** ✓ for a break in the sound; the comma for a short pause or lift. */
export const TickAndComma: Story = {
  name: 'Breath Marks: Tick and Comma',
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-note
        note="G"
        octave="4"
        duration="quarter"
        breath-mark="tick"
      ></music-note>
      <music-note note="A" octave="4" duration="quarter"></music-note>
      <music-note
        note="B"
        octave="4"
        duration="quarter"
        breath-mark="comma"
      ></music-note>
      <music-note note="C" octave="5" duration="quarter"></music-note>
    </music-staff>
  `,
};

/** Above the stave unless something under it reaches higher. */
export const AboveHighNotes: Story = {
  name: 'Breath Marks: Above High Notes',
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-note
        note="C"
        octave="6"
        duration="quarter"
        breath-mark="tick"
      ></music-note>
      <music-note
        note="A"
        octave="5"
        duration="eighth"
        breath-mark="comma"
      ></music-note>
      <music-note note="B" octave="5" duration="eighth"></music-note>
      <music-note
        note="E"
        octave="5"
        duration="eighth"
        breath-mark="tick"
      ></music-note>
      <music-note note="F" octave="5" duration="eighth"></music-note>
      <music-note note="G" octave="4" duration="quarter"></music-note>
    </music-staff>
  `,
};

/** A breath after the last note sits before the barline. */
export const LastNoteBeforeBarline: Story = {
  name: 'Breath Marks: Before the Barline',
  render: () => html`
    <music-staff clef="treble" time="3/4">
      <music-note note="E" octave="4" duration="quarter"></music-note>
      <music-note note="F" octave="4" duration="quarter"></music-note>
      <music-note
        note="G"
        octave="4"
        duration="quarter"
        breath-mark="tick"
      ></music-note>
    </music-staff>
  `,
};

/** Every voice's breath mark goes above the stave, stacked when they meet. */
export const TwoVoices: Story = {
  name: 'Breath Marks: Two Voices',
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-voice>
        <music-note
          note="E"
          octave="5"
          duration="quarter"
          breath-mark="tick"
        ></music-note>
        <music-note note="F" octave="5" duration="quarter"></music-note>
        <music-note note="G" octave="5" duration="half"></music-note>
      </music-voice>
      <music-voice>
        <music-note
          note="C"
          octave="5"
          duration="half"
          breath-mark="tick"
        ></music-note>
        <music-note note="A" octave="4" duration="half"></music-note>
      </music-voice>
    </music-staff>
  `,
};

const flutterPhrase = (cancel: boolean) => html`
  <music-composition time="3/4">
    <music-measure>
      <music-staff clef="treble">
        <music-note
          note="F"
          octave="4"
          duration="half"
          tremolo="unmeasured"
          tremolo-label="flz"
          tie="start"
        ></music-note>
        <music-note
          note="F"
          octave="4"
          duration="eighth"
          tremolo="unmeasured"
          tie="end"
        ></music-note>
        <music-note note="A" octave="4" duration="eighth"></music-note>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble">
        <music-rest duration="quarter"></music-rest>
        <music-note
          note="E"
          octave="4"
          duration="half"
          tremolo="unmeasured"
          tremolo-label="flz"
          tie="start"
        ></music-note>
      </music-staff>
    </music-measure>
    <music-measure>
      <music-staff clef="treble">
        <music-note
          note="E"
          octave="4"
          duration="eighth"
          tie="end"
          tremolo-label=${cancel ? 'ord' : nothing}
          slur="start"
        ></music-note>
        <music-note note="D" octave="4" duration="eighth"></music-note>
        <music-note
          note="A"
          octave="4"
          duration="quarter"
          slur="end"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

/**
 * Flutter-tonguing is a tremolo with `flz.` above it. The flutter-tongued
 * eighth beams with the plain one beside it. `ord.` is needed only where a
 * flutter-tongued tie runs into an ordinary note, as in the last bar.
 */
export const FlutterTonguing: Story = {
  name: 'Flutter-Tonguing (Reference)',
  render: () => flutterPhrase(true),
};

/** `flz.`, `flt.` and `frull.` all mean flutter-tonguing; `ord.`, `nat.` and `norm.` cancel it. */
export const FlutterLabels: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      ${(['flz', 'flt', 'frull'] as const).map(
        (label) => html`<music-note
          note="G"
          octave="4"
          duration="eighth"
          tremolo="unmeasured"
          tremolo-label=${label}
        ></music-note>`
      )}
      <music-rest duration="eighth"></music-rest>
      ${(['ord', 'nat', 'norm'] as const).map(
        (label) => html`<music-note
          note="G"
          octave="4"
          duration="eighth"
          tremolo-label=${label}
        ></music-note>`
      )}
      <music-rest duration="eighth"></music-rest>
    </music-staff>
  `,
};

/**
 * Without `ord.` on the last bar's first note, the composition warns in the
 * console: nothing shows that the tied note stops flutter-tonguing.
 */
export const MissingOrd: Story = {
  name: 'Missing ord. (warns)',
  render: () => flutterPhrase(false),
};

/**
 * A diagonal line with `gliss.` is as continuous a slide as the instrument
 * allows. Where a smooth one isn't possible, the chromatic pitches are written
 * out with `quasi gliss.` (`glissando-label`) and no line.
 */
export const ConventionalAndQuasiGlissando: Story = {
  name: 'Conventional And Quasi Glissando (Reference)',
  render: () => html`
    <div style="max-width: 400px">
      <music-composition time="4/4">
        <music-measure>
          <music-staff clef="treble">
            <music-note
              note="E"
              octave="4"
              duration="half"
              glissando="start"
              glissando-hint="gliss"
            ></music-note>
            <music-note
              note="C"
              octave="5"
              duration="half"
              glissando="end"
            ></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
      <music-composition time="2/4">
        <music-measure>
          <music-staff clef="bass">
            <music-tuplet ratio="3">
              <music-note
                note="Eb"
                octave="3"
                duration="eighth"
                slur="start"
                glissando-label="quasi-gliss"
              ></music-note>
              <music-note note="C" octave="3" duration="eighth"></music-note>
              <music-note note="Bb" octave="2" duration="eighth"></music-note>
            </music-tuplet>
            <music-note note="G" octave="2" duration="sixteenth"></music-note>
            <music-note note="F" octave="2" duration="sixteenth"></music-note>
            <music-note note="E" octave="2" duration="sixteenth"></music-note>
            <music-note
              note="Eb"
              octave="2"
              duration="sixteenth"
              slur="end"
            ></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * Sung or hummed pitches beside the played ones: a cue-sized voice
 * (`<music-voice size="cue">`) on the same stave, labelled `hum`, its stems
 * apart from the played notes. The played note's swell runs over its ties.
 */
export const HummingWhilePlaying: Story = {
  render: () => html`
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="bass">
          <music-voice size="cue">
            <music-rest duration="half"></music-rest>
            <music-note
              note="B"
              octave="3"
              duration="half"
              glissando="start"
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
        <music-staff clef="bass">
          <music-voice size="cue">
            <music-note
              note="A#"
              octave="3"
              duration="whole"
              glissando="end"
            ></music-note>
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
        <music-staff clef="bass">
          <music-voice size="cue">
            <music-note note="B" octave="3" duration="whole"></music-note>
          </music-voice>
          <music-voice>
            <music-note
              note="B"
              octave="2"
              duration="whole"
              tie="end"
            ></music-note>
          </music-voice>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A pitch bend (lip glissando) is a line after the notehead, shaped like its
 * contour: to the next note, free, to a pitch in parentheses, a dip over the
 * barline, and a wave. `glissando-label` says `lip`, `bend` or anything else.
 */
export const PitchBends: Story = {
  name: 'Pitch Bends (Reference)',
  render: () => html`
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="G"
            octave="4"
            duration="dotted-quarter"
            glissando="start"
            slur="start"
          ></music-note>
          <music-note
            note="F"
            octave="4"
            duration="eighth"
            glissando="end"
            slur="end"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="Bb"
            octave="4"
            duration="quarter"
            bend="down"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="C#"
            octave="5"
            duration="half"
            bend-to="C#"
            bend-to-quarter-tone="up"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="E"
            octave="5"
            duration="half"
            glissando="start"
            glissando-shape="dip"
            glissando-label="bend down|¼-tone"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="E"
            octave="5"
            duration="quarter"
            glissando="end"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="G"
            octave="4"
            duration="quarter"
            bend="wave"
            glissando-label="bend pitch ¼-tone"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * `bend-contour`: a free line through approximate pitches, evenly spaced and
 * level at each peak and trough. Its text clears only the peaks under it. In
 * two voices it stops at the other voice's heads in its range; on a chord
 * tone, one pitch draws a straight line.
 */
export const Contours: Story = {
  render: () => html`
    <music-composition>
      <music-measure>
        <music-staff clef="treble" time="3/4">
          <music-note
            note="A"
            octave="4"
            duration="dotted-half"
            notehead="diamond"
            swell
            bend-contour="G5,B4,D6,E5,E6,A4,E5,A4"
            technique-text="detach mouthpiece from instrument,|buzz through mouthpiece (approx. pitches)"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition style="margin-top: 24px;">
      <music-measure>
        <music-staff clef="treble" time="4/4">
          <music-voice>
            <music-note
              note="E"
              octave="5"
              duration="half"
              bend-contour="G5,D5,F5"
            ></music-note>
            <music-note note="E" octave="5" duration="half"></music-note>
          </music-voice>
          <music-voice>
            <music-note note="G" octave="4" duration="quarter"></music-note>
            <music-note note="F" octave="4" duration="quarter"></music-note>
            <music-note note="E" octave="4" duration="half"></music-note>
          </music-voice>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" time="2/4">
          <music-chord duration="quarter" stem-direction="down">
            <music-note
              note="A"
              octave="4"
              notehead="diamond-white"
            ></music-note>
            <music-note
              note="C"
              octave="6"
              notehead="x"
              unpitched
              bend-contour="A4"
            ></music-note>
          </music-chord>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A chromatic scale is written in full, here as grace notes, with `chrom.` (or
 * `chromatic`) so the player doesn't slide over the pitches between.
 */
export const ChromaticGlissando: Story = {
  name: 'Chromatic Glissando (Reference)',
  render: () => html`
    <div style="max-width: 400px">
      <music-composition time="3/8">
        <music-measure>
          <music-staff clef="bass">
            <music-note note="G" octave="3" duration="quarter"></music-note>
            <music-note
              note="C"
              octave="4"
              duration="eighth"
              articulation="staccato"
              grace="G#,A,A#,B"
              grace-octave="3,3,3,3"
              grace-duration="sixteenth"
              grace-type="appoggiatura"
              glissando-label="chrom"
            ></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * Breath, key and valve noise has no pitch. `unpitched="top"` sits in the
 * space above the stave and `"bottom"` below it; bare `unpitched` keeps the
 * written note. None draws an accidental or a ledger line, or changes the
 * accidentals after it. Grace notes stand with their note (bar 2), and a
 * chord can hold an unpitched tone (bar 3, a jet whistle's cross). In bar 4
 * the key signature's F♯ is still in force after an unpitched F.
 */
export const UnpitchedSounds: Story = {
  render: () => html`
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble" label="Horn">
          <music-note
            unpitched="top"
            notehead="diamond"
            duration="half"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-rest duration="quarter"></music-rest>
          <music-note
            unpitched="top"
            notehead="x"
            duration="eighth"
            grace="G,G,G"
            grace-notehead="x,x,x"
            grace-type="appoggiatura"
            grace-duration="sixteenth"
            grace-slur="none"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-chord duration="quarter" stem-direction="down">
            <music-note
              note="A"
              octave="4"
              notehead="diamond-white"
            ></music-note>
            <music-note note="C" octave="6" notehead="x" unpitched></music-note>
          </music-chord>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble" key-sig="G">
          <music-note
            note="F"
            octave="4"
            duration="quarter"
            notehead="x"
            unpitched
          ></music-note>
          <music-note note="F#" octave="4" duration="eighth"></music-note>
          <music-note
            unpitched="bottom"
            notehead="x"
            duration="eighth"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * \`stem-mark="cross"\`: air blown through the instrument with the written
 * fingering. The cross stands a space in from the stem's end, clear of a
 * tail or the beams, and the stem lengthens when it must (the beamed
 * semiquaver). With tremolo strokes it goes between them and the head. A
 * semibreve takes it on the notional stem.
 */
export const CrossedStems: Story = {
  render: () => html`
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="treble" label="Trumpet">
          <music-note
            note="Bb"
            octave="3"
            duration="half"
            stem-mark="cross"
          ></music-note>
          <music-note
            note="G"
            octave="3"
            duration="half"
            stem-mark="cross"
            tie="start"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="G"
            octave="3"
            duration="quarter"
            stem-mark="cross"
            tie="end"
          ></music-note>
          <music-note
            note="Ab"
            octave="3"
            duration="dotted-half"
            stem-mark="cross"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="C"
            octave="5"
            duration="eighth"
            stem-mark="cross"
          ></music-note>
          <music-note
            note="E"
            octave="4"
            duration="sixteenth"
            stem-mark="cross"
          ></music-note>
          <music-note note="G" octave="4" duration="sixteenth"></music-note>
          <music-note
            note="A"
            octave="4"
            duration="eighth"
            stem-mark="cross"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="quarter"
            stem-mark="cross"
            tremolo="2"
          ></music-note>
          <music-chord duration="quarter" stem-mark="cross">
            <music-note note="E" octave="4"></music-note>
            <music-note note="G" octave="4"></music-note>
          </music-chord>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="E"
            octave="5"
            duration="whole"
            stem-mark="cross"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

const tiedVowels = html`
  <music-measure>
    <music-staff clef="bass" time="4/4">
      <music-note
        note="E"
        octave="2"
        duration="whole"
        tie="start"
        swell
        phonemes="oo>ah>"
        technique-text="mouth vowel shapes"
      ></music-note>
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="bass" time="4/4">
      <music-note
        note="E"
        octave="2"
        duration="quarter"
        tie="end"
        phonemes="oo"
      ></music-note>
      <music-rest duration="quarter"></music-rest>
      <music-rest duration="half"></music-rest>
    </music-staff>
  </music-measure>
`;

/**
 * Phonemes joined by arrows share one pair of brackets; the arrow crosses the
 * barline, and the phoneme between stands halfway to the next. The swell
 * leaves room for it at its peak.
 */
export const VowelsOverATie: Story = {
  render: () => html`<music-composition>${tiedVowels}</music-composition>`,
};

/**
 * Without an arrow each phoneme has its own brackets: the first under the
 * head, the last ending with the note's value.
 */
export const TwoVowelsOnOneNote: Story = {
  render: () => html`
    <music-staff clef="treble" time="2/4">
      <music-chord
        duration="quarter"
        stem-direction="down"
        phonemes="i,u"
        dynamic="p"
        swell="crescendo"
        dynamic-end="f"
      >
        <music-note note="A" octave="4" notehead="diamond-white"></music-note>
        <music-note
          note="C"
          octave="6"
          notehead="x"
          unpitched
          bend-contour="A4"
        ></music-note>
      </music-chord>
      <music-rest duration="quarter"></music-rest>
    </music-staff>
  `,
};

/**
 * Over a system break the arrow runs to the end of the system and resumes
 * with a short lead-in; the brackets stay open across it.
 */
export const AcrossASystemBreak: Story = {
  render: () => html`
    <div style="max-width: 300px;">
      <music-composition>${tiedVowels}</music-composition>
    </div>
  `,
};

/**
 * Breath and valve noise, unpitched at the top of the stave. The text runs on
 * over the tied bars; the swell covers the whole tie chain, its gap at the
 * middle. Valve clicks are grace crosses before the eighth.
 */
export const UnpitchedSoundsReference: Story = {
  name: 'Unpitched Sounds (Reference)',
  render: () => html`
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble" label="Horn">
          <music-note
            unpitched="top"
            notehead="diamond"
            duration="half"
            tie="start"
            swell
            technique-text="breathe into instrument|without producing a pitch"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            unpitched="top"
            notehead="diamond"
            duration="half"
            tie="continue"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            unpitched="top"
            notehead="diamond-white"
            duration="quarter"
            tie="end"
          ></music-note>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-rest duration="quarter"></music-rest>
          <music-note
            unpitched="top"
            notehead="x"
            duration="eighth"
            grace="G,G,G"
            grace-notehead="x,x,x"
            grace-type="appoggiatura"
            grace-duration="sixteenth"
            grace-slur="none"
            swell="crescendo"
            technique-text="valve clicks"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Buzzing the mouthpiece: approximate pitches as a freehand contour after a
 * diamond head (`bend-contour`), under a swell. Key slaps on the flute are
 * pitched crosses, with accidentals.
 */
export const PitchedSpecialTechniques: Story = {
  name: 'Pitched Special Techniques (Reference)',
  render: () => html`
    <music-composition time="3/4">
      <music-measure>
        <music-staff clef="treble" label="Trumpet">
          <music-note
            note="A"
            octave="4"
            duration="dotted-half"
            notehead="diamond"
            swell
            bend-contour="G5,B4,D6,E5,E6,A4,E5,A4"
            technique-text="detach mouthpiece from instrument,|buzz through mouthpiece (approx. pitches)"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="1/4" max-width="320">
      <music-measure>
        <music-staff clef="treble" label="Flute">
          <music-note
            note="E"
            octave="4"
            duration="sixteenth"
            notehead="x"
            technique-text="key slaps|(without air)"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="sixteenth"
            notehead="x"
          ></music-note>
          <music-note
            note="D#"
            octave="4"
            duration="eighth"
            notehead="x"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Air blown through the trumpet with the written fingering: a cross on each
 * stem, a swell on each note and over the tie. The text runs on into the
 * next bar, its bracket hanging outside the margin.
 */
export const CrossedStemsReference: Story = {
  name: 'Crossed Stems (Reference)',
  render: () => html`
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="treble" label="Trumpet">
          <music-note
            note="Bb"
            octave="3"
            duration="half"
            stem-mark="cross"
            swell
            technique-text="blow air through instrument fingering the given pitches|(pitches sound a semitone higher)"
          ></music-note>
          <music-note
            note="G"
            octave="3"
            duration="half"
            stem-mark="cross"
            tie="start"
            swell
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="G"
            octave="3"
            duration="quarter"
            stem-mark="cross"
            tie="end"
          ></music-note>
          <music-note
            note="Ab"
            octave="3"
            duration="dotted-half"
            stem-mark="cross"
            swell
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A jet whistle shaped by vowels, each in its own brackets, the last ending
 * with the note; a crescendo to the note's end. On the trombone, vowels joined
 * by arrows share one pair of brackets over the tie, under its swell.
 */
export const PhonemesReference: Story = {
  name: 'Phonemes (Reference)',
  render: () => html`
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble" label="Flute">
          <music-chord
            duration="quarter"
            stem-direction="down"
            phonemes="i,u"
            dynamic="p"
            swell="crescendo"
            dynamic-end="f"
            technique-text="jet whistle – form vowel|shapes in embouchure"
          >
            <music-note
              note="A"
              octave="4"
              notehead="diamond-white"
            ></music-note>
            <music-note
              note="C"
              octave="6"
              notehead="x"
              unpitched
              bend-contour="A4"
            ></music-note>
          </music-chord>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="bass" label="Trombone">
          <music-note
            note="E"
            octave="2"
            duration="whole"
            tie="start"
            swell
            phonemes="oo>ah>"
            technique-text="mouth vowel shapes"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="bass">
          <music-note
            note="E"
            octave="2"
            duration="quarter"
            tie="end"
            phonemes="oo"
          ></music-note>
          <music-rest duration="quarter"></music-rest>
          <music-rest duration="half"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Speak-flute: words spoken over the mouthpiece while fingering crossed
 * pitches, written as lyrics on a vocal staff. Beams reach over rests (a lone
 * note takes stubs), each tuplet is beamed on its own, a beamed tuplet can
 * force its bracket, and the quintuplet shows its value as `5=♩`. Above the
 * stave: brackets, the dynamic with its text, then the technique text.
 */
export const SpeakingThroughTheInstrument: Story = {
  name: 'Speaking Through The Instrument (Reference)',
  render: () => html`
    <music-composition time="5/8">
      <music-measure>
        <music-staff-vocal voice="soprano" label="Alto Flute">
          <music-tuplet ratio="3">
            <music-rest duration="eighth" beam-over></music-rest>
            <music-note
              note="C"
              octave="4"
              duration="sixteenth"
              notehead="x"
              accidental-reminder="plain"
              dynamic="mp"
              dynamic-text=", ma distinto (in a hushed, breathless tone)"
              technique-text="“Speak-flute” – the Spanish words are|spoken over mouthpiece of flute while|fingering given pitches."
            ></music-note>
          </music-tuplet>
          <music-tuplet ratio="3" bracket="always">
            <music-note
              note="B"
              octave="4"
              duration="eighth"
              notehead="x"
              accidental-reminder="plain"
            ></music-note>
            <music-note
              note="F"
              octave="4"
              duration="sixteenth"
              notehead="x"
              accidental-reminder="plain"
            ></music-note>
          </music-tuplet>
          <music-tuplet ratio="5" note-value="quarter">
            <music-rest duration="sixteenth" beam-over></music-rest>
            <music-note
              note="B"
              octave="4"
              duration="sixteenth"
              notehead="x"
              accidental-reminder="plain"
            ></music-note>
            <music-note
              note="B"
              octave="4"
              duration="sixteenth"
              notehead="x"
            ></music-note>
            <music-note
              note="B"
              octave="4"
              duration="sixteenth"
              notehead="x"
            ></music-note>
            <music-note
              note="B"
              octave="4"
              duration="sixteenth"
              notehead="x"
              accidental-reminder="plain"
              grace="A"
              grace-notehead="x"
            ></music-note>
          </music-tuplet>
          <music-tuplet ratio="3" bracket="always">
            <music-note
              note="G"
              octave="4"
              duration="eighth"
              notehead="x"
              accidental-reminder="plain"
            ></music-note>
            <music-note
              note="G"
              octave="4"
              duration="sixteenth"
              notehead="x"
            ></music-note>
          </music-tuplet>
          <music-lyrics>La muer-te me e-stá mi-ran-do</music-lyrics>
        </music-staff-vocal>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Humming while playing: a cue-sized voice on the played stave, its
 * glissandos between hummed pitches; the played note swells over its ties.
 * Played and sung on two staves under a bracket, the barlines running through.
 */
export const VocalizingWhilePlaying: Story = {
  name: 'Vocalizing While Playing (Reference)',
  render: (args, context) => html`
    ${HummingWhilePlaying.render?.(args, context)}
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="bass" label="played" group="bracket">
          <music-note
            note="B"
            octave="3"
            duration="whole"
            tie="start"
            swell
          ></music-note>
        </music-staff>
        <music-staff clef="bass" label="sung">
          <music-rest duration="half"></music-rest>
          <music-note
            note="B"
            octave="3"
            duration="half"
            glissando="start"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="bass" group="bracket">
          <music-note
            note="B"
            octave="3"
            duration="whole"
            tie="continue"
          ></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-note
            note="A#"
            octave="3"
            duration="whole"
            glissando="end"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="bass" group="bracket">
          <music-note
            note="B"
            octave="3"
            duration="whole"
            tie="end"
          ></music-note>
        </music-staff>
        <music-staff clef="bass">
          <music-note note="B" octave="3" duration="quarter"></music-note>
          <music-rest duration="quarter"></music-rest>
          <music-rest duration="half"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Singing and playing on one stave: the sung part in diamonds, its text
 * under the stave and the played part's above; a sung upper note against a
 * played one makes a multiphonic, the diamond displaced beside the semibreve.
 */
export const VoicedPitches: Story = {
  name: 'Voiced Pitches (Reference)',
  render: () => html`
    <music-composition time="3/4">
      <music-measure>
        <music-staff clef="treble" label="Flute">
          <music-voice number="1">
            <music-rest duration="quarter"></music-rest>
            <music-note
              note="D"
              octave="4"
              duration="quarter"
              slur="start"
              technique-text="(play)"
            ></music-note>
            <music-note
              note="A"
              octave="4"
              duration="quarter"
              tie="start"
            ></music-note>
          </music-voice>
          <music-voice number="2">
            <music-note
              note="D"
              octave="4"
              notehead="diamond"
              duration="dotted-half"
              tie="start"
              technique-text="sing"
              technique-text-placement="below"
            ></music-note>
          </music-voice>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-voice number="1">
            <music-note
              note="A"
              octave="4"
              duration="dotted-quarter"
              tie="end"
              slur="end"
            ></music-note>
            <music-rest duration="eighth"></music-rest>
            <music-rest duration="quarter"></music-rest>
          </music-voice>
          <music-voice number="2">
            <music-note
              note="D"
              octave="4"
              notehead="diamond"
              duration="dotted-quarter"
              tie="end"
            ></music-note>
            <music-rest duration="eighth" hidden></music-rest>
            <music-rest duration="quarter" hidden></music-rest>
          </music-voice>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="bass" label="Trombone">
          <music-chord
            duration="whole"
            technique-text="sing upper note to|create multiphonic"
          >
            <music-note note="Bb" octave="2"></music-note>
            <music-note
              note="C"
              octave="3"
              notehead="diamond-white"
            ></music-note>
          </music-chord>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A key trill: a trill on the written pitch itself (`trill-note` at the
 * note's own letter), drawn as the trilling note in brackets. A double trill
 * (`trill-line="double"`) alternates two keys for the same note, two wavy
 * lines after one sign.
 */
export const KeyTrills: Story = {
  name: 'Key Trills (Reference)',
  render: () => html`
    <div style="max-width: 320px">
      <music-composition time="1/4">
        <music-measure>
          <music-staff clef="treble">
            <music-note
              note="C"
              octave="5"
              duration="quarter"
              trill
              trill-note="C"
              technique-text="key trill"
            ></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 16px">
      ${['alternate left & right|F keys', 'double trill using|both F keys'].map(
        (text, index) => html`
          <div style="flex: 1 1 320px; max-width: 420px">
            <music-composition time="3/4">
              <music-measure>
                <music-staff
                  clef="treble"
                  label=${index === 0 ? 'Oboe' : nothing}
                >
                  <music-note
                    note="E"
                    octave="4"
                    duration="dotted-half"
                    trill
                    trill-note="A"
                    trill-line="double"
                    technique-text=${text}
                  ></music-note>
                </music-staff>
              </music-measure>
            </music-composition>
          </div>
        `
      )}
    </div>
  `,
};

/**
 * Harmonics: a small circle (`sign="circle"`) over each harmonic, two over a
 * double harmonic. Circles in a passage line up level. Ordinary notes between
 * them are marked `ord.` or `n` (`technique-text`); the ties carry one pitch
 * through the change of fingering. A flute overtone writes the fingered
 * fundamental as a white diamond below the sounding pitch.
 */
export const Harmonics: Story = {
  name: 'Harmonics (Reference)',
  render: () => html`
    <div style="display: flex; flex-wrap: wrap; gap: 16px">
      <div style="flex: 1 1 360px; max-width: 480px">
        <music-composition time="4/4">
          <music-measure>
            <music-staff clef="treble">
              <music-rest duration="eighth"></music-rest>
              <music-note
                note="C"
                octave="6"
                duration="eighth"
                sign="circle"
                tie="start"
              ></music-note>
              <music-note
                note="C"
                octave="6"
                duration="quarter"
                sign="circle"
                tie="continue"
              ></music-note>
              <music-note
                note="C"
                octave="6"
                duration="quarter"
                technique-text="ord."
                tie="continue"
              ></music-note>
              <music-note
                note="C"
                octave="6"
                duration="quarter"
                sign="circle"
                tie="end"
              ></music-note>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
      <div style="flex: 1 1 280px; max-width: 360px">
        <music-composition time="2/4">
          <music-measure>
            <music-staff clef="treble">
              <music-note
                note="C"
                octave="6"
                duration="sixteenth"
                sign="circle"
                tie="start"
              ></music-note>
              <music-note
                note="C"
                octave="6"
                duration="sixteenth"
                technique-text="n"
                tie="continue"
              ></music-note>
              <music-note
                note="C"
                octave="6"
                duration="sixteenth"
                sign="circle"
                tie="continue"
              ></music-note>
              <music-note
                note="C"
                octave="6"
                duration="sixteenth"
                technique-text="n"
                tie="continue"
              ></music-note>
              <music-note
                note="C"
                octave="6"
                duration="quarter"
                tie="end"
              ></music-note>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 16px">
      <div style="flex: 1 1 320px; max-width: 420px">
        <music-composition time="2/4">
          <music-measure>
            <music-staff clef="treble" label="Flute">
              ${[
                ['D', 'G', 4, 'start'],
                ['D', 'D', 4, 'end'],
                ['C', 'F', 4, 'start'],
                ['C', 'C', 4, 'end'],
              ].map(
                ([upper, fundamental, octave, tie]) => html`
                  <music-chord duration="eighth" sign="circle">
                    <music-note
                      note=${fundamental}
                      octave=${octave}
                      notehead="diamond-white"
                    ></music-note>
                    <music-note
                      note=${upper}
                      octave="6"
                      tie=${tie}
                    ></music-note>
                  </music-chord>
                `
              )}
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
      <div style="flex: 1 1 240px; max-width: 300px">
        <music-composition time="2/4">
          <music-measure>
            <music-staff clef="treble" label="Oboe">
              <music-chord duration="half" sign="circle,circle">
                <music-note note="F#" octave="5"></music-note>
                <music-note note="C#" octave="6"></music-note>
              </music-chord>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
    </div>
  `,
};

const crossTone = (note: string, octave: number, tie: string) => html`
  <music-note
    note=${note}
    octave=${octave}
    notehead="x"
    unpitched
    tie=${tie}
  ></music-note>
`;

const diamondTone = (note: string, octave: number, tie: string) => html`
  <music-note
    note=${note}
    octave=${octave}
    notehead="diamond"
    unpitched
    tie=${tie}
  ></music-note>
`;

/**
 * Multiphonics are chords: crosses for widely spaced pitches, tied tone by
 * tone over the barline; diamonds for a dense, noisy sound under a swell. An
 * overblown note or an easily speaking multiphonic shows its pitches as plain
 * crosses (`notehead="x-plain"`, never circled on a minim). Without the
 * pitches, an M through the stem (`stem-mark="multiphonic"`) asks for a dense
 * chord on the written note.
 */
export const Multiphonics: Story = {
  name: 'Multiphonics (Reference)',
  render: () => html`
    <div style="display: flex; flex-wrap: wrap; gap: 16px">
      <div style="flex: 1 1 360px; max-width: 460px">
        <music-composition time="2/4">
          <music-measure>
            <music-staff clef="treble">
              <music-rest duration="quarter"></music-rest>
              <music-chord
                duration="quarter"
                dynamic="pp"
                technique-text="multiphonic with widely spaced|intervals (higher harmonics|stronger than lower pitches)"
              >
                ${crossTone('G', 5, 'start')} ${crossTone('C', 6, 'start')}
                ${crossTone('F', 6, 'start')}
              </music-chord>
            </music-staff>
          </music-measure>
          <music-measure>
            <music-staff clef="treble">
              <music-chord duration="quarter">
                ${crossTone('G', 5, 'continue')}
                ${crossTone('C', 6, 'continue')}
                ${crossTone('F', 6, 'continue')}
              </music-chord>
              <music-chord duration="eighth">
                ${crossTone('G', 5, 'end')} ${crossTone('C', 6, 'end')}
                ${crossTone('F', 6, 'end')}
              </music-chord>
              <music-rest duration="eighth"></music-rest>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
      <div style="flex: 1 1 460px; max-width: 560px">
        <music-composition time="4/4">
          <music-measure>
            <music-staff clef="treble">
              <music-chord
                duration="whole"
                swell
                technique-text="dense multiphonic|with high noise content"
              >
                ${diamondTone('D', 3, 'start')} ${diamondTone('A', 3, 'start')}
                ${diamondTone('E', 4, 'start')}
              </music-chord>
            </music-staff>
          </music-measure>
          <music-measure>
            <music-staff clef="treble">
              <music-chord duration="half">
                ${diamondTone('D', 3, 'end')} ${diamondTone('A', 3, 'end')}
                ${diamondTone('E', 4, 'end')}
              </music-chord>
              <music-rest duration="half"></music-rest>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 16px">
      <div style="flex: 1 1 280px; max-width: 340px">
        <music-composition time="4/4">
          <music-measure>
            <music-staff clef="treble">
              <music-note
                note="D"
                octave="4"
                duration="half"
                tie="start"
                crescendo="start"
              ></music-note>
              <music-note
                note="D"
                octave="4"
                duration="half"
                tie="end"
                crescendo="end"
                dynamic="ff"
                technique-text="overblow to|multiphonic|(harsh sound)"
              ></music-note>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
      <div style="flex: 1 1 280px; max-width: 340px">
        <music-composition time="3/4">
          <music-measure>
            <music-staff clef="treble">
              <music-note
                note="C"
                octave="4"
                duration="quarter"
                dynamic="p"
                crescendo="start"
                slur="start"
              ></music-note>
              <music-chord
                duration="half"
                stem-direction="up"
                slur="end"
                crescendo="end"
                technique-text="create easily speaking|multiphonic"
              >
                <music-note note="C" octave="4"></music-note>
                <music-note
                  note="B"
                  octave="4"
                  notehead="x-plain"
                  unpitched
                ></music-note>
                <music-note
                  note="A"
                  octave="5"
                  notehead="x-plain"
                  unpitched
                ></music-note>
                <music-note
                  note="G"
                  octave="6"
                  notehead="x-plain"
                  unpitched
                ></music-note>
              </music-chord>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
      <div style="flex: 1 1 280px; max-width: 340px">
        <music-composition time="4/4">
          <music-measure>
            <music-staff clef="treble">
              <music-note
                note="A"
                octave="4"
                duration="quarter"
                stem-mark="multiphonic"
                technique-text="produce dense chords|including these pitches"
              ></music-note>
              <music-rest duration="quarter"></music-rest>
              <music-note
                note="F"
                octave="6"
                duration="half"
                stem-mark="multiphonic"
              ></music-note>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
    </div>
  `,
};

/**
 * Alternative fingerings for one pitch, for a change of timbre, in words
 * (bassoon, flute); or as symbols at the note: keys open ○, closed ● and half
 * open ◑ (`fingering`, `|` between the hands, a rule between them), in a row
 * for the flute (`fingering-direction="horizontal"`), below the stave
 * (`fingering-placement="below"`), or a numbered fingering from a chart
 * (`fingering-ref`).
 */
export const Fingering: Story = {
  name: 'Fingering (Reference)',
  render: () => html`
    <music-composition time="3/4">
      ${[0, 1, 2].map(
        (bar) => html`
          <music-measure>
            <music-staff clef="bass" label=${bar === 0 ? 'Bassoon' : nothing}>
              <music-note
                note="D"
                octave="3"
                duration="quarter"
                tie=${bar === 0 ? nothing : 'end'}
                technique-text=${bar === 0
                  ? 'use different fingering for each D♮|to produce contrasting timbres'
                  : nothing}
              ></music-note>
              <music-note
                note="D"
                octave="3"
                duration="half"
                tie=${bar === 2 ? nothing : 'start'}
              ></music-note>
            </music-staff>
          </music-measure>
        `
      )}
    </music-composition>
    <music-composition time="4/4">
      ${[0, 1, 2, 3].map(
        (bar) => html`
          <music-measure>
            <music-staff clef="treble" label=${bar === 0 ? 'Flute' : nothing}>
              <music-note
                note="F#"
                octave="4"
                duration="whole"
                dynamic=${bar === 0 ? 'pp' : nothing}
                technique-text=${bar === 0
                  ? 'alternate normal and hollow tone'
                  : nothing}
              ></music-note>
            </music-staff>
          </music-measure>
        `
      )}
    </music-composition>
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="treble" label="Oboe">
          <music-note
            note="D"
            octave="5"
            duration="half"
            fingering="x,x,o|x,h,o"
          ></music-note>
          <music-note
            note="G"
            octave="4"
            duration="quarter"
            fingering-ref="3"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="quarter"
            fingering="x,x,o|o,o,o"
            fingering-placement="below"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="4/4" max-width="360">
      <music-measure>
        <music-staff clef="treble" label="Flute">
          <music-note
            note="F#"
            octave="4"
            duration="whole"
            fingering="x,x,x|o,o,x"
            fingering-direction="horizontal"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Tone qualities: a breathy tone as white diamonds, back to `norm.`; timbre
 * circles over the notes (`sign`: ○ bright, ● dark, ◑ between); and clapped
 * keys after a decrescendo, as stems without heads (`notehead="none"`) under
 * `+` signs, `a niente`. The footnote asterisks are written as text.
 */
export const ToneQualities: Story = {
  name: 'Tone Qualities (Reference)',
  render: () => html`
    <music-composition time="5/8">
      <music-measure>
        <music-staff clef="treble" label="Flute">
          <music-note note="F" octave="4" duration="eighth"></music-note>
          <music-note note="D" octave="5" duration="eighth"></music-note>
          <music-note note="A" octave="4" duration="eighth"></music-note>
          <music-note
            note="C"
            octave="5"
            duration="quarter"
            notehead="diamond-white"
            tie="start"
            technique-text="breathy"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="C"
            octave="5"
            duration="eighth"
            notehead="diamond-white"
            tie="end"
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="quarter"
            tie="start"
            technique-text="norm."
          ></music-note>
          <music-note
            note="C"
            octave="5"
            duration="eighth"
            tie="end"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
    <div style="max-width: 420px">
      <music-composition time="4/4">
        <music-measure>
          <music-staff clef="treble">
            ${['circle', 'filled', 'half', 'circle'].map(
              (sign, index) => html`<music-note
                note="B"
                octave="4"
                duration="quarter"
                sign=${sign}
                slur=${index === 0 ? 'start' : index === 3 ? 'end' : nothing}
              ></music-note>`
            )}
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="treble" label="Clarinet in B♭">
          <music-note
            note="F"
            octave="3"
            duration="quarter"
            tie="start"
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="sixteenth"
            tie="continue"
            tie-style="dotted"
            crescendo="start"
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="dotted-eighth"
            notehead="diamond-white"
            tie="continue"
            crescendo="end"
            dynamic="p"
            decrescendo="start"
            technique-text="*"
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="sixteenth"
            notehead="diamond-white"
            tie="end"
          ></music-note>
          <music-note
            note="E"
            octave="3"
            duration="thirtysecond"
            notehead="diamond-white"
            decrescendo="end"
          ></music-note>
          <music-rest duration="thirtysecond"></music-rest>
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(
            (index) => html`<music-note
              note="F"
              octave="3"
              duration="thirtysecond"
              notehead=${index >= 4 ? 'none' : nothing}
              articulation=${index < 4
                ? 'staccato'
                : index === 5
                ? 'fermata'
                : nothing}
              sign=${index < 8 ? 'plus' : nothing}
              tie=${index === 0
                ? 'start'
                : index < 4
                ? 'continue'
                : index === 4
                ? 'end'
                : nothing}
              grace=${index === 0 ? 'Ab' : nothing}
              grace-octave=${index === 0 ? '3' : nothing}
              grace-duration=${index === 0 ? 'eighth' : nothing}
              decrescendo=${index === 0
                ? 'start'
                : index === 8
                ? 'end'
                : nothing}
              breath-mark=${index === 8 ? 'comma' : nothing}
              technique-text=${index === 0
                ? '**'
                : index === 4
                ? 'a niente'
                : index === 8
                ? 'etc.'
                : nothing}
              technique-text-placement=${index === 4 || index === 8
                ? 'below'
                : nothing}
              technique-text-style=${index === 4 ? 'italic' : nothing}
            ></music-note>`
          )}
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Key slaps: a `+` over the note (`sign="plus"`), over a tenuto as `±` for a
 * louder slap; crossed heads without air; and tongue-blocked slaps.
 */
export const KeySlaps: Story = {
  name: 'Key Slaps (Reference)',
  render: () => html`
    <div style="display: flex; flex-wrap: wrap; gap: 16px">
      <div style="flex: 1 1 240px; max-width: 300px">
        <music-composition time="3/8">
          <music-measure>
            <music-staff clef="treble">
              <music-note
                note="C#"
                octave="4"
                duration="sixteenth"
                sign="plus"
              ></music-note>
              <music-note note="D" octave="5" duration="sixteenth"></music-note>
              <music-rest duration="eighth"></music-rest>
              <music-note
                note="Ab"
                octave="4"
                duration="sixteenth"
                articulation="tenuto"
                sign="plus"
              ></music-note>
              <music-note
                note="F"
                octave="5"
                duration="sixteenth"
                articulation="staccato"
              ></music-note>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
      <div style="flex: 1 1 200px; max-width: 240px">
        <music-composition time="1/4">
          <music-measure>
            <music-staff clef="treble">
              <music-note
                note="C#"
                octave="4"
                duration="eighth"
                notehead="x"
                technique-text="without air"
              ></music-note>
              <music-note
                note="E"
                octave="4"
                duration="eighth"
                notehead="x"
              ></music-note>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
      <div style="flex: 1 1 260px; max-width: 320px">
        <music-composition time="2/4">
          <music-measure>
            <music-staff clef="treble" label="Flute">
              <music-note
                note="G"
                octave="4"
                duration="eighth"
                notehead="x"
                technique-text="tongue-blocked|key slaps"
              ></music-note>
              <music-rest duration="eighth"></music-rest>
              <music-note
                note="Eb"
                octave="4"
                duration="eighth"
                notehead="x"
              ></music-note>
              <music-rest duration="eighth"></music-rest>
            </music-staff>
          </music-measure>
        </music-composition>
      </div>
    </div>
  `,
};

/**
 * A woodwind section's brackets: flutes, the cor anglais in a bracket of its
 * own, and the clarinets. Each part's key signature is written as given for a
 * piece in C major; transposing parts aren't worked out by the library.
 */
export const WoodwindSectionLayout: Story = {
  name: 'Woodwind Section Layout (Reference)',
  render: () => html`
    <div style="max-width: 420px">
      <music-composition time="4/4">
        <music-measure>
          <music-staff
            clef="treble"
            label="Flute"
            key-sig="C"
            group="bracket"
          ></music-staff>
          <music-staff
            clef="treble"
            label="Alto Flute"
            key-sig="F"
          ></music-staff>
          <music-staff
            clef="treble"
            label="Cor Anglais"
            key-sig="G"
            group="bracket"
          ></music-staff>
          ${[
            ['Clarinet 1 in B♭', 'D'],
            ['Clarinet 2 in A', 'Eb'],
            ['Clarinet 3 in E♭', 'A'],
          ].map(
            ([label, key]) => html`<music-staff
              clef="treble"
              label=${label}
              key-sig=${key}
              group="bracket"
              group-id="clarinets"
            ></music-staff>`
          )}
        </music-measure>
      </music-composition>
    </div>
  `,
};

// A hand-stopped passage: tied minims into a quaver, then a beamed run;
// `perNote` signs every note, otherwise one `+` starts a passage line that
// ends with a hook after the run.
const handStoppedPassage = (perNote: boolean) => html`
  <music-measure>
    <music-staff clef="treble" label=${perNote ? 'Horn' : nothing}>
      <music-note
        note="C"
        octave="5"
        duration="half"
        sign="plus"
        sign-line=${perNote ? nothing : 'start'}
        tie="start"
      ></music-note>
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="treble">
      <music-note
        note="C"
        octave="5"
        duration="half"
        sign=${perNote ? 'plus' : nothing}
        tie="continue"
      ></music-note>
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="treble">
      <music-note
        note="C"
        octave="5"
        duration="eighth"
        sign=${perNote ? 'plus' : nothing}
        tie="end"
      ></music-note>
      <music-rest duration="eighth"></music-rest>
      <music-note
        note="F"
        octave="4"
        duration="eighth"
        sign=${perNote ? 'plus' : nothing}
      ></music-note>
      ${[0, 1, 2, 3].map(
        (index) => html`<music-note
          note="F"
          octave="4"
          duration="thirtysecond"
          sign=${perNote ? 'plus' : nothing}
          sign-line=${!perNote && index === 3 ? 'end' : nothing}
        ></music-note>`
      )}
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="treble">
      <music-rest duration="eighth"></music-rest>
      <music-note
        note="C"
        octave="5"
        duration="eighth"
        sign="circle"
        slur="start"
      ></music-note>
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        slur="end"
      ></music-note>
    </music-staff>
  </music-measure>
`;

// Open, stopped, open, with a glissando from the open A to the stopped B♭.
const handStoppedGlissando = html`
  <music-composition time="3/4">
    <music-measure>
      <music-staff clef="treble" label="Horn|(in F)">
        <music-note
          note="A"
          octave="4"
          duration="quarter"
          sign="circle"
          glissando="start"
        ></music-note>
        <music-note
          note="Bb"
          octave="4"
          duration="quarter"
          sign="plus"
          glissando="end"
        ></music-note>
        <music-note
          note="A"
          octave="4"
          duration="quarter"
          sign="circle"
        ></music-note>
      </music-staff>
    </music-measure>
  </music-composition>
`;

/**
 * Horn hand-stopping. A `+` over every stopped note, the beamed run's signs
 * levelled in one row, and `○` on the next open note; or one `+` starting a
 * passage line (`sign-line`) that ends with a hook after the last stopped
 * note. Narrowed, the line breaks at the system's end and restates its `+`
 * on the next system. A slur between two neighbouring notes stays at the
 * heads, under the `○`.
 *
 * Britten's hand-stopped glissando: an accent stands outside the `+`, a
 * phrase slur from the same note as the inner one (`slur-group`) encloses
 * it, and the fermata is outermost, over the slur's end. The open A to the
 * stopped B♭ is the glissando's first half; a note can't both end one
 * glissando and start another, so the line back to the open A is left out.
 * Last, a half-stopped note: `sign="circle-plus"` ⊕.
 */
export const HornHandStopping: Story = {
  name: 'Horn Hand-Stopping (Reference)',
  render: () => html`
    <music-composition time="2/4"
      >${handStoppedPassage(true)}</music-composition
    >
    <music-composition time="2/4">
      ${handStoppedPassage(false)}
    </music-composition>
    <div style="max-width: 420px">
      <music-composition time="2/4">
        ${handStoppedPassage(false)}
      </music-composition>
    </div>
    ${handStoppedGlissando}
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="treble" label="Horn|(in F)">
          <music-rest duration="quarter"></music-rest>
          <music-note
            note="D#"
            octave="5"
            duration="quarter"
            sign="circle"
            slur="start"
            slur-group="phrase"
            dynamic="pp"
          ></music-note>
          <music-note
            note="D"
            octave="5"
            duration="half"
            sign="plus"
            articulation="accent"
            slur="end"
            swell
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="D#"
            octave="5"
            duration="quarter"
            sign="circle"
            slur="start"
            swell="crescendo"
          ></music-note>
          <music-note
            note="D"
            octave="5"
            duration="dotted-quarter"
            sign="plus"
            articulation="accent"
            glissando="start"
            swell="diminuendo"
          ></music-note>
          <music-note
            note="D#"
            octave="5"
            duration="dotted-quarter"
            sign="circle"
            articulation="fermata"
            glissando="end"
            slur="end"
            slur-group="phrase"
            dynamic="pp"
            swell="diminuendo"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble" label="Horn">
          <music-note
            note="G"
            octave="4"
            duration="half"
            sign="circle-plus"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Hand positions for a harmon or plunger mute. The legend as notes:
 * covered `+`, uncovered `○`; a gradual change, an arrow to the next sign
 * (`sign-arrow`); a sudden change, signs side by side
 * (`sign-direction="horizontal"`); and a trill between the two
 * (`sign-trill`). A trombone with a plunger mute writes the changes as tied
 * rhythm, the arrows starting over the tied, unsigned note; a trumpet with a
 * harmon mute writes them as a line of rhythm above the stave
 * (`<music-rhythm-line>`), its signs under its heads and the mute's name
 * above it.
 */
export const MutesAndHandPositions: Story = {
  name: 'Mutes And Hand Positions (Reference)',
  render: () => html`
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="bass">
          <music-note
            note="F"
            octave="3"
            duration="half"
            sign="plus"
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="half"
            sign="circle"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="bass">
          <music-note
            note="F"
            octave="3"
            duration="quarter"
            sign="circle"
            sign-arrow
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="quarter"
            sign="plus"
            sign-arrow
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="half"
            sign="circle"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="bass">
          <music-note
            note="F"
            octave="3"
            duration="half"
            sign="circle,plus"
            sign-direction="horizontal"
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="half"
            sign="plus,circle"
            sign-direction="horizontal"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="bass">
          <music-note
            note="F"
            octave="3"
            duration="whole"
            sign="circle,plus"
            sign-direction="horizontal"
            sign-trill
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="bass" label="Trombone">
          <music-tuplet ratio="3">
            <music-note
              note="F"
              octave="3"
              duration="eighth"
              sign="plus"
              tie="start"
              technique-text="plunger mute"
            ></music-note>
            <music-note
              note="F"
              octave="3"
              duration="eighth"
              sign="circle"
              tie="continue"
            ></music-note>
            <music-note
              note="F"
              octave="3"
              duration="eighth"
              sign="plus"
              tie="continue"
            ></music-note>
          </music-tuplet>
          <music-note
            note="F"
            octave="3"
            duration="dotted-eighth"
            tie="continue"
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="sixteenth"
            sign="circle"
            tie="continue"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="bass">
          <music-note
            note="F"
            octave="3"
            duration="quarter"
            tie="continue"
            sign-arrow
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="eighth"
            sign="plus"
            sign-arrow
            tie="continue"
          ></music-note>
          <music-note
            note="F"
            octave="3"
            duration="eighth"
            sign="circle"
            tie="end"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="3/4">
      <music-measure>
        <music-staff clef="treble" label="Trumpet">
          <music-rhythm-line>
            <music-tuplet ratio="3">
              <music-note duration="eighth" sign="plus"></music-note>
              <music-note duration="eighth" sign="circle"></music-note>
              <music-note duration="sixteenth" sign="plus"></music-note>
              <music-note
                duration="sixteenth"
                sign="circle"
                tie="start"
              ></music-note>
            </music-tuplet>
            <music-note duration="dotted-quarter" tie="end"></music-note>
            <music-note duration="eighth" sign="plus" tie="start"></music-note>
          </music-rhythm-line>
          <music-note
            note="A"
            octave="4"
            duration="dotted-half"
            tie="start"
            technique-text="harmon mute"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-rhythm-line>
            <music-note duration="sixteenth" tie="end"></music-note>
            <music-note
              duration="dotted-eighth"
              sign="circle"
              tie="start"
            ></music-note>
            <music-note duration="sixteenth" tie="end" sign-arrow></music-note>
            <music-note
              duration="dotted-eighth"
              sign="plus"
              tie="start"
            ></music-note>
            <music-note duration="eighth" tie="end" sign-arrow></music-note>
            <music-note duration="eighth" sign="circle"></music-note>
          </music-rhythm-line>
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
 * A horn's valve tremolo, alternating fingerings of one pitch
 * (`tremolo-label="valve-trem"`), and a trombone moving its slide while
 * holding the pitch in the tenor clef, the positions written as technique
 * text with _e sim._ in italics (`_…_`).
 */
export const ValveTremoloAndSlidePositions: Story = {
  name: 'Valve Tremolo And Slide Positions (Reference)',
  render: () => html`
    <music-composition time="1/4">
      <music-measure>
        <music-staff clef="treble" label="Horn">
          <music-note
            note="C#"
            octave="5"
            duration="quarter"
            stem-direction="down"
            tremolo="unmeasured"
            tremolo-label="valve-trem"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="4/4">
      <music-measure>
        <music-staff clef="tenor" label="Trombone">
          <music-note
            note="E"
            octave="4"
            duration="whole"
            tie="start"
            technique-text="move slide while holding pitch|II-V-VII-V-II _e sim._"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="tenor">
          <music-note
            note="E"
            octave="4"
            duration="whole"
            tie="end"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Brass glissandos: a trumpet's half-valve glissando
 * (`glissando-label="half-valve"`); a hand-stopped glissando on the horn; a
 * lip glissando over the harmonic series (Benjamin: _At First Light_), its
 * _gliss._ written as italic text below the stave; a trombone run over two
 * harmonic series, slide positions `I` and `II` (`harmonic-series`),
 * changing from bass to tenor clef inside the beamed run; and an unmeasured
 * harmonic glissando (`glissando-label="harm"`).
 */
export const BrassGlissandos: Story = {
  name: 'Brass Glissandos (Reference)',
  render: () => html`
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble" label="Trumpet">
          <music-note
            note="F#"
            octave="4"
            duration="quarter"
            glissando="start"
            glissando-label="half-valve"
          ></music-note>
          <music-note
            note="A"
            octave="4"
            duration="quarter"
            glissando="end"
          ></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
    ${handStoppedGlissando}
    <music-composition time="3/4">
      <music-measure>
        <music-staff clef="treble" label="Horn|(in F)">
          <music-rest duration="eighth"></music-rest>
          <music-note
            note="C"
            octave="3"
            duration="eighth"
            tie="start"
            slur="start"
            dynamic="p"
            crescendo="start"
          ></music-note>
          ${(
            [
              ['C', '3'],
              ['G', '3'],
              ['C', '4'],
              ['E', '4'],
              ['G', '4'],
              ['Bb', '4'],
              ['C', '5'],
              ['D', '5'],
            ] as const
          ).map(
            ([note, octave], index) => html`<music-note
              note=${note}
              octave=${octave}
              duration="thirtysecond"
              tie=${index === 0 ? 'end' : nothing}
              technique-text=${index === 0
                ? '_dolce_'
                : index === 3
                ? '_gliss._'
                : nothing}
              technique-text-placement=${index === 3 ? 'below' : nothing}
            ></music-note>`
          )}
          <music-tuplet ratio="7">
            ${(
              [
                ['C', '5'],
                ['Bb', '4'],
                ['G', '4'],
                ['E', '4'],
                ['C', '4'],
                ['G', '3'],
                ['C', '3'],
              ] as const
            ).map(
              ([note, octave], index) => html`<music-note
                note=${note}
                octave=${octave}
                duration="sixteenth"
                crescendo=${index === 0 ? 'end' : nothing}
                dynamic=${index === 0 ? 'f' : nothing}
                tie=${index === 6 ? 'start' : nothing}
                decrescendo=${index === 6 ? 'start' : nothing}
              ></music-note>`
            )}
          </music-tuplet>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="C"
            octave="3"
            duration="sixteenth"
            tie="end"
            slur="end"
            decrescendo="end"
          ></music-note>
          <music-rest duration="sixteenth"></music-rest>
          <music-rest duration="eighth"></music-rest>
          <music-rest duration="half"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="bass" label="Trombone">
          ${(
            [
              ['Bb', '2'],
              ['F', '3'],
              ['Bb', '3'],
              ['D', '4'],
            ] as const
          ).map(
            ([note, octave], index) => html`<music-note
              note=${note}
              octave=${octave}
              duration="thirtysecond"
              harmonic-series=${index === 0 ? 'I' : nothing}
              dynamic=${index === 0 ? 'f' : nothing}
              crescendo=${index === 0 ? 'start' : nothing}
              slur=${index === 0 ? 'start' : nothing}
            ></music-note>`
          )}
          <music-clef clef="tenor"></music-clef>
          ${(
            [
              ['E', '4'],
              ['G', '4'],
              ['A', '4'],
              ['B', '4'],
            ] as const
          ).map(
            ([note, octave], index) => html`<music-note
              note=${note}
              octave=${octave}
              duration="thirtysecond"
              harmonic-series=${index === 0 ? 'II' : nothing}
            ></music-note>`
          )}
          <music-note
            note="C#"
            octave="5"
            duration="eighth"
            crescendo="end"
            slur="end"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
    <div style="max-width: 220px">
      <music-composition time="3/8">
        <music-measure>
          <music-staff clef="treble" label="Horn|(in F)">
            <music-note
              note="C"
              octave="3"
              duration="quarter"
              glissando="start"
              glissando-label="harm"
              slur="start"
            ></music-note>
            <music-note
              note="E"
              octave="5"
              duration="eighth"
              glissando="end"
              slur="end"
              articulation="staccatissimo"
            ></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * Jazz slides from or to an unspecified pitch: a rip (a wavy slide in,
 * `slide-in="up" slide-in-style="wavy"`) with its word starting at the
 * slide, a long fall off (`slide-out="down" slide-out-style="wavy"`), and
 * the four curved slides: a scoop from below and a plop from above
 * (`slide-in`), a fall and a doit (`slide-out`).
 */
export const JazzSlides: Story = {
  name: 'Jazz Slides (Reference)',
  render: () => html`
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble">
          <music-rest duration="quarter"></music-rest>
          <music-note
            note="F#"
            octave="5"
            duration="quarter"
            slide-in="up"
            slide-in-style="wavy"
            technique-text="rip"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="A"
            octave="4"
            duration="quarter"
            slide-out="down"
            slide-out-style="wavy"
            technique-text="long|fall off"
          ></music-note>
          <music-rest duration="quarter"></music-rest>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="C"
            octave="5"
            duration="eighth"
            slide-in="up"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
          <music-note
            note="G"
            octave="4"
            duration="eighth"
            slide-in="down"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-note
            note="D"
            octave="5"
            duration="eighth"
            slide-out="down"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
          <music-note
            note="F"
            octave="4"
            duration="eighth"
            slide-out="up"
          ></music-note>
          <music-rest duration="eighth"></music-rest>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

// A horn at concert pitch over two harmonic series, E♭ then F, each closed
// by `harmonic-series-stop`.
const harmonicSeriesPassage = html`
  <music-measure>
    <music-staff clef="treble" label="Horn|(concert pitch)">
      <music-note
        note="Eb"
        octave="4"
        duration="eighth"
        harmonic-series="Eb"
        slur="start"
      ></music-note>
      <music-note
        note="Db"
        octave="4"
        duration="quarter"
        quarter-tone="down"
        slur="end"
      ></music-note>
      <music-note
        note="G"
        octave="4"
        duration="eighth"
        slur="start"
      ></music-note>
      <music-note
        note="Ab"
        octave="4"
        duration="eighth"
        quarter-tone="up"
      ></music-note>
      <music-note
        note="Bb"
        octave="4"
        duration="eighth"
        slur="end"
      ></music-note>
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="treble">
      <music-note
        note="C"
        octave="5"
        duration="eighth"
        quarter-tone="down"
        slur="start"
      ></music-note>
      <music-note
        note="Bb"
        octave="4"
        duration="eighth"
        slur="end"
        harmonic-series-stop
      ></music-note>
      <music-note
        note="C"
        octave="5"
        duration="eighth"
        harmonic-series="F"
        slur="start"
      ></music-note>
      <music-note note="F" octave="4" duration="eighth" slur="end"></music-note>
      <music-note
        note="Eb"
        octave="4"
        duration="quarter"
        quarter-tone="down"
        tie="start"
      ></music-note>
    </music-staff>
  </music-measure>
  <music-measure>
    <music-staff clef="treble">
      <music-note
        note="Eb"
        octave="4"
        duration="eighth"
        quarter-tone="down"
        tie="end"
        harmonic-series-stop
      ></music-note>
      <music-rest duration="eighth"></music-rest>
      <music-rest duration="eighth"></music-rest>
      <music-rest duration="dotted-quarter"></music-rest>
    </music-staff>
  </music-measure>
`;

/**
 * Notes from a named harmonic series: the root's letter above the first note
 * (`harmonic-series`), a dashed line to a hook after the last
 * (`harmonic-series-stop`), ending before the next root. Out-of-tune
 * partials carry quarter-tone arrows; the A♭'s open-headed arrow is drawn as
 * the usual one. Narrowed, the F line breaks at the system's end and
 * restates `(F)` on the next system.
 */
export const HarmonicSeries: Story = {
  name: 'Harmonic Series (Reference)',
  render: () => html`
    <music-composition time="6/8">${harmonicSeriesPassage}</music-composition>
    <div style="max-width: 640px">
      <music-composition time="6/8">${harmonicSeriesPassage}</music-composition>
    </div>
  `,
};

/**
 * Not yet: footnotes and legends (vowel qualifications, a page of
 * performance instructions, fingering charts), transposing parts, the spoken
 * part and qualifying text sounds, Berio's circle-dot notehead, the
 * open-headed tuning arrow, and mute instructions laid out in parts and on
 * shared staves.
 */
export const StillToCome: Story = {
  render: () => html`
    <p>
      Footnotes and legends aren&rsquo;t implemented, so the footnotes that
      qualify a vowel sound or mark a clapped key, a page of performance
      instructions and a chart of numbered fingerings can&rsquo;t be written yet
      (a <code>fingering-ref</code> only points to one). Transposition is left
      out: parts are written at the pitch and key they are to be read in, and
      concert-pitch scores aren&rsquo;t worked out. The spoken part and
      qualifying text sounds aren&rsquo;t covered (a sung multiphonic already
      works as a chord, above). Berio&rsquo;s circle-dot notehead isn&rsquo;t
      implemented, and the open-headed arrow some horn parts use for a tuning
      adjustment is drawn as the usual quarter-tone arrow. Mute instructions
      laid out in parts and on staves two players share aren&rsquo;t worked out;
      words such as <em>con sord.</em>, <em>to cup mute</em> or
      <em>growl</em> are <code>technique-text</code>. Tracked in
      <code>TODO.md</code> &sect;6 &ldquo;Wind &amp; Brass Techniques&rdquo;.
    </p>
  `,
};
