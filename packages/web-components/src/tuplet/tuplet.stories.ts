import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import '../index';

/**
 * Tuplets: a `<music-tuplet>` wraps the notes it spans.
 *
 * How the attributes interact:
 * - `ratio` is the count or a full ratio (`5:4`); `placement` forces the bracket above or below; `note-value` shows the ratio as a note value (`5=♩`); `bracket="always"` forces a bracket under a beam.
 */
const meta: Meta = {
  title: 'Universal Notations/Tuplets',
  component: 'music-tuplet',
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

const simpleTriplet = html`
  <music-staff clef="treble" time="3/4">
    <music-tuplet ratio="3">
      <music-note note="C" octave="4" duration="eighth"></music-note>
      <music-note note="D" octave="4" duration="eighth"></music-note>
      <music-note note="E" octave="4" duration="eighth"></music-note>
    </music-tuplet>
    <music-tuplet ratio="3">
      <music-note note="C" octave="4" duration="quarter"></music-note>
      <music-note note="D" octave="4" duration="quarter"></music-note>
      <music-note note="E" octave="4" duration="quarter"></music-note>
    </music-tuplet>
  </music-staff>
`;

const tripletWithFullRatio = html`
  <music-staff clef="treble" time="3/4">
    <music-tuplet ratio="3:2">
      <music-note note="E" octave="4" duration="eighth"></music-note>
      <music-note note="F" octave="4" duration="eighth"></music-note>
      <music-note note="G" octave="4" duration="eighth"></music-note>
    </music-tuplet>
    <music-note note="A" octave="4" duration="quarter"></music-note>
  </music-staff>
`;

const quintuplet = html`
  <music-staff clef="treble" time="4/4">
    <music-tuplet ratio="5:4">
      <music-note note="C" octave="5" duration="sixteenth"></music-note>
      <music-note note="B" octave="4" duration="sixteenth"></music-note>
      <music-note note="A" octave="4" duration="sixteenth"></music-note>
      <music-note note="G" octave="4" duration="sixteenth"></music-note>
      <music-note note="F" octave="4" duration="sixteenth"></music-note>
    </music-tuplet>
    <music-note note="E" octave="4" duration="quarter"></music-note>
    <music-note note="D" octave="4" duration="quarter"></music-note>
    <music-note note="C" octave="4" duration="quarter"></music-note>
  </music-staff>
`;

const septuplet = html`
  <music-staff clef="treble" time="4/4">
    <music-tuplet ratio="7:4">
      <music-note note="C" octave="5" duration="thirtysecond"></music-note>
      <music-note note="D" octave="5" duration="thirtysecond"></music-note>
      <music-note note="E" octave="5" duration="thirtysecond"></music-note>
      <music-note note="F" octave="5" duration="thirtysecond"></music-note>
      <music-note note="G" octave="5" duration="thirtysecond"></music-note>
      <music-note note="A" octave="5" duration="thirtysecond"></music-note>
      <music-note note="B" octave="5" duration="thirtysecond"></music-note>
    </music-tuplet>
    <music-note note="C" octave="4" duration="quarter"></music-note>
    <music-note note="C" octave="4" duration="quarter"></music-note>
    <music-note note="C" octave="4" duration="quarter"></music-note>
  </music-staff>
`;

const beamedTriplet = html`
  <music-staff clef="treble" time="4/4">
    <music-tuplet ratio="3">
      <music-note note="E" octave="4" duration="eighth"></music-note>
      <music-note note="F" octave="4" duration="eighth"></music-note>
      <music-note note="G" octave="4" duration="eighth"></music-note>
    </music-tuplet>
    <music-tuplet ratio="3">
      <music-note note="A" octave="4" duration="eighth"></music-note>
      <music-note note="G" octave="4" duration="eighth"></music-note>
      <music-note note="F" octave="4" duration="eighth"></music-note>
    </music-tuplet>
  </music-staff>
`;

const belowStaff = html`
  <music-staff clef="treble" time="3/4">
    <music-tuplet ratio="3">
      <music-note note="C" octave="4" duration="eighth"></music-note>
      <music-note note="B" octave="3" duration="eighth"></music-note>
      <music-note note="A" octave="3" duration="eighth"></music-note>
    </music-tuplet>
    <music-note note="G" octave="3" duration="quarter"></music-note>
  </music-staff>
`;

const tripletsAmongPlainNotes = html`
  <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
    <music-tuplet ratio="3">
      <music-note note="C" octave="4" duration="eighth"></music-note>
      <music-note note="D" octave="4" duration="eighth"></music-note>
      <music-note note="E" octave="4" duration="eighth"></music-note>
    </music-tuplet>
    <music-note note="F" octave="4" duration="quarter"></music-note>
    <music-tuplet ratio="3">
      <music-note note="G" octave="4" duration="eighth"></music-note>
      <music-note note="A" octave="4" duration="eighth"></music-note>
      <music-note note="B" octave="4" duration="eighth"></music-note>
    </music-tuplet>
  </music-staff>
`;

const quintupletAmongPlainNotes = html`
  <music-staff clef="treble" key-sig="C" mode="major" time="5/4">
    <music-tuplet ratio="5:4">
      <music-note note="G" octave="5" duration="sixteenth"></music-note>
      <music-note note="F" octave="5" duration="sixteenth"></music-note>
      <music-note note="E" octave="5" duration="sixteenth"></music-note>
      <music-note note="D" octave="5" duration="sixteenth"></music-note>
      <music-note note="C" octave="5" duration="sixteenth"></music-note>
    </music-tuplet>
    <music-note note="B" octave="4" duration="quarter"></music-note>
    <music-note note="A" octave="4" duration="quarter"></music-note>
    <music-note note="G" octave="4" duration="quarter"></music-note>
    <music-note note="F" octave="4" duration="quarter"></music-note>
  </music-staff>
`;

/**
 * Tuplets drawn as a bracket (or a number under a beam) over the notes they span.
 *
 * How the attributes interact:
 * - `ratio` on `<music-tuplet>` is the count (`3`) or a full ratio (`3:2`, `5:4`, `7:4`).
 * - Beamed notes show the number on the beam instead of a bracket.
 */
export const TupletRatios: Story = {
  render: () =>
    gallery([
      ['Triplet', simpleTriplet],
      ['Full ratio', tripletWithFullRatio],
      ['Quintuplet', quintuplet],
      ['Septuplet', septuplet],
      ['Beamed', beamedTriplet],
      ['Below the stave', belowStaff],
      ['Triplets among plain notes', tripletsAmongPlainNotes],
      ['Quintuplet among plain notes', quintupletAmongPlainNotes],
    ]),
};

/**
 * Consecutive tuplets read most easily when all sit on one side: the second
 * group's stems point down (its majority would put it below), and
 * `placement="above"` keeps it in line with the first.
 *
 */
export const ForcedPlacement: Story = {
  render: () => html`
    <music-staff clef="treble" time="2/4">
      <music-tuplet ratio="3" placement="above">
        <music-note note="E" octave="4" duration="eighth"></music-note>
        <music-note note="F" octave="4" duration="eighth"></music-note>
        <music-note note="G" octave="4" duration="eighth"></music-note>
      </music-tuplet>
      <music-tuplet ratio="3" placement="above">
        <music-note note="D" octave="5" duration="eighth"></music-note>
        <music-note note="C" octave="5" duration="eighth"></music-note>
        <music-note note="B" octave="4" duration="eighth"></music-note>
      </music-tuplet>
    </music-staff>
  `,
};

/**
 * A tuplet inside a tuplet: three triplets inside a `9:8` group.
 *
 * How the attributes interact:
 * - `ratio` on the inner `<music-tuplet>` elements applies within the outer one's span.
 */
export const NestedTuplet: Story = {
  render: () => html`
    <music-staff clef="treble" time="4/4">
      <music-tuplet ratio="9:8">
        <music-tuplet ratio="3">
          <music-note note="C" octave="5" duration="eighth"></music-note>
          <music-note note="D" octave="5" duration="eighth"></music-note>
          <music-note note="E" octave="5" duration="eighth"></music-note>
        </music-tuplet>
        <music-tuplet ratio="3">
          <music-note note="F" octave="5" duration="eighth"></music-note>
          <music-note note="E" octave="5" duration="eighth"></music-note>
          <music-note note="D" octave="5" duration="eighth"></music-note>
        </music-tuplet>
        <music-tuplet ratio="3">
          <music-note note="C" octave="5" duration="eighth"></music-note>
          <music-note note="B" octave="4" duration="eighth"></music-note>
          <music-note note="A" octave="4" duration="eighth"></music-note>
        </music-tuplet>
      </music-tuplet>
      <music-note note="C" octave="4" duration="quarter"></music-note>
    </music-staff>
  `,
};

/**
 * `note-value` shows the ratio as `5=♩`; the label keeps clear of the beam by
 * its full height on either side. `bracket="always"` draws the bracket over a
 * beamed group too, along the beam.
 *
 */
export const AsANoteValue: Story = {
  render: () => html`
    <music-composition time="2/4">
      <music-measure>
        <music-staff clef="treble">
          <music-tuplet ratio="5" note-value="quarter">
            <music-note note="C" octave="5" duration="sixteenth"></music-note>
            <music-note note="D" octave="5" duration="sixteenth"></music-note>
            <music-note note="E" octave="5" duration="sixteenth"></music-note>
            <music-note note="F" octave="5" duration="sixteenth"></music-note>
            <music-note note="G" octave="5" duration="sixteenth"></music-note>
          </music-tuplet>
          <music-tuplet ratio="3" note-value="eighth" bracket="always">
            <music-note note="E" octave="4" duration="sixteenth"></music-note>
            <music-note note="G" octave="4" duration="sixteenth"></music-note>
            <music-note note="B" octave="4" duration="sixteenth"></music-note>
          </music-tuplet>
          <music-tuplet ratio="3" note-value="eighth">
            <music-note note="A" octave="4" duration="sixteenth"></music-note>
            <music-note note="F" octave="4" duration="sixteenth"></music-note>
            <music-note note="D" octave="4" duration="sixteenth"></music-note>
          </music-tuplet>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-tuplet ratio="3" note-value="half">
            <music-note note="D" octave="5" duration="quarter"></music-note>
            <music-note note="C" octave="5" duration="quarter"></music-note>
            <music-note note="B" octave="4" duration="quarter"></music-note>
          </music-tuplet>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff clef="treble">
          <music-tuplet ratio="7:6" note-value="dotted-quarter">
            <music-note note="C" octave="5" duration="sixteenth"></music-note>
            <music-note note="D" octave="5" duration="sixteenth"></music-note>
            <music-note note="C" octave="5" duration="sixteenth"></music-note>
            <music-rest duration="sixteenth"></music-rest>
            <music-note note="D" octave="5" duration="sixteenth"></music-note>
            <music-note note="E" octave="5" duration="sixteenth"></music-note>
            <music-note note="D" octave="5" duration="sixteenth"></music-note>
          </music-tuplet>
          <music-note note="G" octave="4" duration="eighth"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};
