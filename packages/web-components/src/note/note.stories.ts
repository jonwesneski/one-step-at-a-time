import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import '../index';
import {
  ARTICULATIONS,
  BREATH_MARKS,
  DURATIONS,
  NOTEHEADS,
  STRESSES,
  TREMOLO_VALUES,
} from '../utils';

/**
 * A single note without a staff.
 *
 * How the attributes interact:
 * - `articulation` and `stress` are separate marks and can be combined.
 * - `tremolo` draws strokes on the stem; `breath-mark` draws after the note.
 */
const meta: Meta = {
  title: 'Note',
  component: 'music-note',
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj;

/**
 * A bare note with controls for the attributes that draw on the note itself.
 */
export const Standalone: Story = {
  args: {
    duration: 'quarter',
    notehead: '',
    articulation: '',
    stress: '',
    tremolo: '',
    breathMark: '',
  },
  argTypes: {
    duration: { control: 'select', options: DURATIONS },
    notehead: { control: 'select', options: ['', ...NOTEHEADS] },
    articulation: { control: 'select', options: ['', ...ARTICULATIONS] },
    stress: { control: 'select', options: ['', ...STRESSES] },
    tremolo: { control: 'select', options: ['', ...TREMOLO_VALUES] },
    breathMark: { control: 'radio', options: ['', ...BREATH_MARKS] },
  },
  render: (args) => html`
    <div style="padding: 40px">
      <music-note
        duration=${args.duration}
        notehead=${args.notehead || nothing}
        articulation=${args.articulation || nothing}
        stress=${args.stress || nothing}
        tremolo=${args.tremolo || nothing}
        breath-mark=${args.breathMark || nothing}
      ></music-note>
    </div>
  `,
};

/**
 * Every notehead at five durations, side by side so the shapes can be compared.
 */
export const NoteheadGallery: Story = {
  render: () => html`
    <div
      style="display: grid; grid-template-columns: repeat(5, 60px); gap: 24px; padding: 40px"
    >
      ${NOTEHEADS.map(
        (notehead) => html`
          <music-note duration="eighth" notehead=${notehead}></music-note>
          <music-note duration="quarter" notehead=${notehead}></music-note>
          <music-note duration="half" notehead=${notehead}></music-note>
          <music-note duration="whole" notehead=${notehead}></music-note>
          <music-note duration="double-whole" notehead=${notehead}></music-note>
        `
      )}
    </div>
  `,
};

/**
 * Every articulation and stress mark on a bare note.
 */
export const ArticulationGallery: Story = {
  render: () => html`
    <div
      style="display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 24px; padding: 40px"
    >
      <music-note articulation="accent"></music-note>
      <music-note articulation="marcato"></music-note>
      <music-note articulation="staccato"></music-note>
      <music-note articulation="staccatissimo"></music-note>
      <music-note articulation="tenuto"></music-note>
      <music-note articulation="portato"></music-note>
      <music-note articulation="tenuto-staccatissimo"></music-note>
      <music-note articulation="marcato-staccato"></music-note>
      <music-note articulation="fermata"></music-note>
      <music-note articulation="accent-fermata"></music-note>
      <music-note stress="stressed"></music-note>
      <music-note stress="unstressed"></music-note>
    </div>
  `,
};

/**
 * A dot sits half a space after the head, in the head's own space, or the
 * space above when the head is on a (ledger) line. An up-stem tail that would
 * cover the dot pushes it to the right of the tail.
 */
export const Dotted: Story = {
  args: {
    duration: 'dotted-quarter',
  },
  argTypes: {
    duration: { control: 'select', options: DURATIONS },
  },
  render: (args) => html`
    <div
      style="display: flex; flex-direction: column; gap: 24px; padding: 40px"
    >
      <music-note duration=${args.duration}></music-note>
      <music-staff clef="treble" time="4/4">
        <music-note note="F" octave="4" duration="dotted-half"></music-note>
        <music-rest duration="quarter"></music-rest>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-note
          note="A"
          octave="4"
          duration="triple-dotted-quarter"
        ></music-note>
        <music-note note="A" octave="4" duration="thirtysecond"></music-note>
        <music-rest duration="half"></music-rest>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-note note="F" octave="4" duration="dotted-half"></music-note>
        <music-note note="E" octave="5" duration="dotted-eighth"></music-note>
        <music-note note="G" octave="4" duration="sixteenth"></music-note>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-note note="A" octave="5" duration="dotted-quarter"></music-note>
        <music-note note="C" octave="6" duration="eighth"></music-note>
        <music-note note="C" octave="4" duration="dotted-quarter"></music-note>
        <music-note note="A" octave="3" duration="eighth"></music-note>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-note note="E" octave="4" duration="dotted-eighth"></music-note>
        <music-note note="F" octave="4" duration="sixteenth"></music-note>
        <music-note
          note="E"
          octave="4"
          duration="dotted-sixteenth"
        ></music-note>
        <music-note note="G" octave="4" duration="thirtysecond"></music-note>
        <music-rest duration="half"></music-rest>
        <music-rest duration="eighth"></music-rest>
      </music-staff>
      <music-staff clef="treble" time="4/4">
        <music-note
          note="G"
          octave="4"
          duration="dotted-half"
          tie="start"
        ></music-note>
        <music-note
          note="G"
          octave="4"
          duration="quarter"
          tie="end"
        ></music-note>
      </music-staff>
    </div>
  `,
};
