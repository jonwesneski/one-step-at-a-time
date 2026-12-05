import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import '../../index';
import {
  ACCIDENTAL_TYPES,
  DURATIONS,
  NOTES,
  OCTAVES,
  TRILL_CONTINUATION_MODES,
  TRILL_FINISH_SLURS,
  TRILL_LINE_MODES,
} from '../../utils';

/**
 * A trill sign over a note or chord, with a line over its tied notes.
 *
 * How the attributes interact:
 * - The trilling note defaults to the next letter in the key signature;
 *   `trill-accidental` overrides its accidental and `trill-note` names the
 *   exact pitch.
 * - `trill-finish` adds closing grace notes; `trill-finish-slur` slurs them.
 * - `tie` extends the line across tied notes, and across a system break.
 */
const meta: Meta = {
  title: 'Universal Notations/Trills',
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
 * The line is drawn by default, matching standard engraving practice, even
 * for a single untied note-value — `trill-line="none"` suppresses it for the
 * rare case an engraver wants the bare sign only. Toggle the control below to
 * compare both.
 *
 */
export const SingleNote: Story = {
  args: {
    note: 'C',
    octave: 5,
    duration: 'quarter',
    trillLine: 'auto',
  },
  argTypes: {
    note: { control: 'select', options: NOTES },
    octave: { control: 'select', options: OCTAVES },
    duration: { control: 'select', options: DURATIONS },
    trillLine: { control: 'select', options: TRILL_LINE_MODES },
  },
  render: (args) => html`
    <music-staff clef="treble" time="4/4">
      <music-note
        note=${args.note}
        octave=${args.octave}
        duration=${args.duration}
        trill
        trill-line=${args.trillLine}
      ></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
    </music-staff>
  `,
};

const tiedLine = html`
  <music-staff clef="treble" time="4/4">
    <music-note
      note="C"
      octave="5"
      duration="quarter"
      trill
      tie="start"
    ></music-note>
    <music-note note="C" octave="5" duration="half" tie="end"></music-note>
    <music-note note="D" octave="5" duration="quarter"></music-note>
  </music-staff>
`;

const explicitStop = html`
  <music-staff clef="treble" time="4/4">
    <music-note
      note="C"
      octave="5"
      duration="quarter"
      trill
      tie="start"
    ></music-note>
    <music-note
      note="C"
      octave="5"
      duration="quarter"
      tie="end"
      trill-stop
    ></music-note>
    <music-note note="D" octave="5" duration="half"></music-note>
  </music-staff>
`;

const reArticulated = html`
  <music-staff clef="treble" time="4/4">
    <music-note note="C" octave="5" duration="quarter" trill></music-note>
    <music-note note="D" octave="5" duration="quarter" trill></music-note>
    <music-note note="E" octave="5" duration="quarter" trill></music-note>
    <music-note note="F" octave="5" duration="quarter" trill></music-note>
  </music-staff>
`;

const onAChord = html`
  <music-staff clef="treble" time="4/4">
    <music-chord chord="C" duration="quarter" trill></music-chord>
    <music-chord chord="Dm" duration="quarter"></music-chord>
    <music-chord chord="Em" duration="quarter"></music-chord>
    <music-chord chord="F" duration="quarter"></music-chord>
  </music-staff>
`;

/**
 * How the trill line follows tied and repeated notes.
 *
 * How the attributes interact:
 * - `trill` on a note starts the line; `tie="start"`/`tie="end"` carry it across the tied notes.
 * - `trill-stop` ends the line on a tied note.
 * - `trill` repeated on following notes re-articulates it; on a `<music-chord>` it sits over the chord.
 */
export const TrillLines: Story = {
  render: () =>
    gallery([
      ['Tied line', tiedLine],
      ['Explicit stop', explicitStop],
      ['Re-articulated', reArticulated],
      ['On a chord', onAChord],
    ]),
};

/**
 * A narrow composition wraps the two measures onto separate rows. The tie chain
 * carries the trill's line across the wrap with no repeated `trill`, and the
 * sign is restated in parentheses by default.
 *
 * How the attributes interact:
 * - `trill-continuation` chooses how the sign is restated after the break.
 */
export const CrossSystemTrillContinuation: Story = {
  name: 'Cross System - Trill Continuation',
  args: {
    trillContinuation: 'bracketed',
  },
  argTypes: {
    trillContinuation: {
      control: 'select',
      options: TRILL_CONTINUATION_MODES,
    },
  },
  render: (args) => html`
    <div style="max-width: 200px;">
      <music-composition>
        <music-measure>
          <music-staff clef="treble" time="4/4">
            <music-note note="C" octave="5" duration="quarter"></music-note>
            <music-note note="D" octave="5" duration="quarter"></music-note>
            <music-note note="E" octave="5" duration="quarter"></music-note>
            <music-note
              note="F"
              octave="5"
              duration="quarter"
              trill
              trill-continuation=${args.trillContinuation}
              tie="start"
            ></music-note>
          </music-staff>
        </music-measure>
        <music-measure>
          <music-staff clef="treble" time="4/4">
            <music-note
              note="F"
              octave="5"
              duration="half"
              tie="end"
            ></music-note>
            <music-note note="G" octave="5" duration="quarter"></music-note>
            <music-note note="A" octave="5" duration="quarter"></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * Which pitch the trill alternates with. Each staff shows one control.
 *
 * How the attributes interact:
 * - `key-sig`: the trill on E resolves to F# in G major, not F natural.
 * - `trill-accidental` overrides what the key signature implies above the note.
 * - `trill-note` names the exact pitch (needed for a same-letter chromatic
 *   trill) and is drawn as a small parenthesised notehead after the main one;
 *   on a short main note tied to another it anchors after the second note.
 */
export const TrillingPitch: Story = {
  args: { keySig: 'G', trillAccidental: 'natural', trillNote: 'C#' },
  argTypes: {
    keySig: { control: 'select', options: NOTES },
    trillAccidental: { control: 'select', options: ACCIDENTAL_TYPES },
    trillNote: { control: 'select', options: NOTES },
  },
  render: (args) => html`
    <music-staff clef="treble" time="4/4" key-sig=${args.keySig}>
      <music-note note="E" octave="5" duration="quarter" trill></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
      <music-note note="G" octave="5" duration="quarter"></music-note>
      <music-note note="A" octave="5" duration="quarter"></music-note>
    </music-staff>
    <music-staff clef="treble" time="4/4" key-sig="G">
      <music-note
        note="E"
        octave="5"
        duration="quarter"
        trill
        trill-accidental=${args.trillAccidental}
      ></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
      <music-note note="G" octave="5" duration="quarter"></music-note>
      <music-note note="A" octave="5" duration="quarter"></music-note>
    </music-staff>
    <music-staff clef="treble" time="4/4">
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        trill
        trill-note=${args.trillNote}
      ></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
    </music-staff>
    <music-staff clef="treble" time="4/4">
      <music-note
        note="C"
        octave="5"
        duration="eighth"
        trill
        trill-note="D"
        tie="start"
      ></music-note>
      <music-note note="C" octave="5" duration="eighth" tie="end"></music-note>
      <music-note note="D" octave="5" duration="quarter"></music-note>
    </music-staff>
  `,
};

/**
 * The finishing grace notes that close a trill, slurred back to the trilled
 * note, forward into the next one, or both.
 *
 * How the attributes interact:
 * - `trill-finish` lists the grace pitches; `trill-finish-slur` picks the slur.
 * - The forward slur is drawn by the staff, since it reaches the next sibling.
 */
export const TrillFinish: Story = {
  args: { trillFinishSlur: 'to-main' },
  argTypes: {
    trillFinishSlur: { control: 'select', options: TRILL_FINISH_SLURS },
  },
  render: (args) => html`
    <music-staff clef="treble" time="4/4">
      <music-note
        note="C"
        octave="5"
        duration="quarter"
        trill
        trill-finish=${args.trillFinishSlur === 'both' ? 'D,C' : 'D'}
        trill-finish-slur=${args.trillFinishSlur}
      ></music-note>
      <music-note note="E" octave="5" duration="quarter"></music-note>
      <music-note note="F" octave="5" duration="quarter"></music-note>
      <music-note note="G" octave="5" duration="quarter"></music-note>
    </music-staff>
  `,
};
