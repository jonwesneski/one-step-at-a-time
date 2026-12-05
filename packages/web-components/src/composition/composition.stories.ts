import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../index';
import { MEASURE_NUMBER_DISPLAYS } from '../utils/consts';

/**
 * Several measures laid out in rows, with their staves grouped.
 *
 * How the attributes interact:
 * - `key-sig`, `mode` and `time` on `<music-composition>` apply to every measure and staff unless they override them.
 * - `max-width` limits the row width; measures wrap into new systems.
 * - `group` and `group-id` on a `<music-staff>` join staves with a brace or bracket.
 */
const meta: Meta = {
  title: 'Composition',
  component: 'music-composition',
  tags: ['autodocs'],
  render: (args) => html`
    <music-composition
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
      measure-numbers=${args.measureNumbers}
    >
      <music-measure>
        <music-staff
          clef="treble"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="C" duration="quarter"></music-note>
          <music-note note="E" duration="quarter"></music-note>
          <music-note note="G" duration="quarter"></music-note>
          <music-note note="C" duration="quarter"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff
          clef="treble"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="D" duration="quarter"></music-note>
          <music-note note="F" duration="quarter"></music-note>
          <music-note note="A" duration="quarter"></music-note>
          <music-note note="D" duration="quarter"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
  argTypes: {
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
      options: ['major', 'minor'],
    },
    time: { control: 'text' },
    measureNumbers: {
      name: 'measure-numbers',
      control: 'select',
      options: MEASURE_NUMBER_DISPLAYS,
    },
  },
  args: {
    keySig: 'C',
    mode: 'major',
    time: '4/4',
    measureNumbers: 'none',
  },
};
export default meta;

type Story = StoryObj;

const MAX_WIDTH_ARG_TYPE = {
  name: 'max-width',
  description:
    'Caps .composition-wrapper width. Presets: a px cap, "none" (fill the container), or unset (falls back to the 900px default).',
  control: {
    type: 'radio' as const,
    labels: {
      '320': '320px — one measure per row',
      '520': '520px — default',
      none: 'none — fill container',
      unset: 'unset — 900px default',
    },
  },
  options: ['320', '520', 'none', 'unset'],
  mapping: { unset: undefined },
};

/**
 * One staff across several measures; the composition's `key-sig`, `mode` and `time` apply to every measure.
 *
 * How the attributes interact:
 * - `measure-numbers` on `<music-composition>` decides which measures render their `number`.
 */
export const MultipleMeasuresSingleStaff: Story = {
  args: { keySig: 'C', mode: 'major', time: '4/4', maxWidth: '520' },
  argTypes: { maxWidth: MAX_WIDTH_ARG_TYPE },
  render: (args) => html`
    <music-composition
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
      max-width=${ifDefined(args.maxWidth)}
      measure-numbers=${args.measureNumbers}
    >
      ${[0, 1, 2, 3, 4].map(
        () => html`
          <music-measure>
            <music-staff
              clef="treble"
              key-sig=${args.keySig}
              mode=${args.mode}
              time=${args.time}
            >
              <music-note note="C" duration="quarter"></music-note>
              <music-note note="E" duration="quarter"></music-note>
              <music-note note="G" duration="quarter"></music-note>
              <music-note note="E" duration="quarter"></music-note>
            </music-staff>
          </music-measure>
        `
      )}
    </music-composition>
  `,
};

/**
 * Two staves per measure: each measure lays its staves out together, so barlines line up.
 *
 * How the attributes interact:
 * - `measure-numbers` on `<music-composition>` decides which measures render their `number`.
 */
export const MultipleMeasuresTwoStaves: Story = {
  args: { keySig: 'C', mode: 'major', time: '4/4', maxWidth: '520' },
  argTypes: { maxWidth: MAX_WIDTH_ARG_TYPE },
  render: (args) => html`
    <music-composition
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
      max-width=${ifDefined(args.maxWidth)}
      measure-numbers=${args.measureNumbers}
    >
      ${[0, 1, 2, 3, 4].map(
        () => html`
          <music-measure>
            <music-staff
              clef="treble"
              key-sig=${args.keySig}
              mode=${args.mode}
              time=${args.time}
            >
              <music-note note="C" octave="5" duration="quarter"></music-note>
              <music-note note="E" octave="5" duration="quarter"></music-note>
              <music-note note="G" octave="5" duration="quarter"></music-note>
              <music-note note="E" octave="5" duration="quarter"></music-note>
            </music-staff>
            <music-staff
              clef="bass"
              key-sig=${args.keySig}
              mode=${args.mode}
              time=${args.time}
            >
              <music-note note="C" octave="3" duration="half"></music-note>
              <music-note note="G" octave="3" duration="half"></music-note>
            </music-staff>
          </music-measure>
        `
      )}
    </music-composition>
  `,
};

/**
 * A tie across a barline.
 *
 * How the attributes interact:
 * - `tie="start"` on the first note and `tie="end"` on the matching note in the next measure.
 */
export const CrossMeasureTie: Story = {
  name: 'Cross Measure - Tie',
  args: { keySig: 'C', mode: 'major', time: '4/4' },
  render: (args) => html`
    <music-composition
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
      measure-numbers=${args.measureNumbers}
    >
      <music-measure>
        <music-staff
          clef="treble"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="C" octave="5" duration="quarter"></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
          <music-note note="G" octave="5" duration="quarter"></music-note>
          <music-note
            note="C"
            octave="5"
            duration="quarter"
            tie="start"
          ></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff
          clef="treble"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note
            note="C"
            octave="5"
            duration="half"
            tie="end"
          ></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
          <music-note note="G" octave="5" duration="quarter"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * A narrow composition forces a system break between the tied notes; the tie is split across the break.
 *
 * How the attributes interact:
 * - `tie="start"` / `tie="end"` work the same whether or not a break falls between them.
 */
export const CrossSystemTie: Story = {
  name: 'Cross System - Tie',
  args: { keySig: 'C', mode: 'major', time: '4/4' },
  render: (args) => html`
    <div style="max-width: 200px;">
      <music-composition
        key-sig=${args.keySig}
        mode=${args.mode}
        time=${args.time}
        measure-numbers=${args.measureNumbers}
      >
        <music-measure>
          <music-staff
            clef="treble"
            key-sig=${args.keySig}
            mode=${args.mode}
            time=${args.time}
          >
            <music-note note="C" octave="5" duration="quarter"></music-note>
            <music-note note="E" octave="5" duration="quarter"></music-note>
            <music-note note="G" octave="5" duration="quarter"></music-note>
            <music-note
              note="C"
              octave="5"
              duration="quarter"
              tie="start"
            ></music-note>
          </music-staff>
        </music-measure>
        <music-measure>
          <music-staff
            clef="treble"
            key-sig=${args.keySig}
            mode=${args.mode}
            time=${args.time}
          >
            <music-note
              note="C"
              octave="5"
              duration="half"
              tie="end"
            ></music-note>
            <music-note note="E" octave="5" duration="half"></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * The line runs open to the end of the first system and restates its sign
 * in parentheses on the next; widen the canvas and the two halves join into
 * one straight line, lifted as a whole for the high A in the second bar.
 *
 * How the attributes interact:
 * - `octave-shift` on a note starts the line, which continues across the system break.
 */
export const CrossSystemOctaveLine: Story = {
  name: 'Cross System - Octave Line',
  args: { keySig: 'C', mode: 'major', time: '4/4' },
  render: (args) => html`
    <div style="max-width: 200px;">
      <music-composition
        key-sig=${args.keySig}
        mode=${args.mode}
        time=${args.time}
        measure-numbers=${args.measureNumbers}
      >
        <music-measure>
          <music-staff
            clef="treble"
            key-sig=${args.keySig}
            mode=${args.mode}
            time=${args.time}
          >
            <music-note note="C" octave="5" duration="quarter"></music-note>
            <music-note note="E" octave="5" duration="quarter"></music-note>
            <music-note
              note="G"
              octave="5"
              duration="quarter"
              octave-shift="8va"
            ></music-note>
            <music-note note="C" octave="6" duration="quarter"></music-note>
          </music-staff>
        </music-measure>
        <music-measure>
          <music-staff
            clef="treble"
            key-sig=${args.keySig}
            mode=${args.mode}
            time=${args.time}
          >
            <music-note note="B" octave="5" duration="quarter"></music-note>
            <music-note note="A" octave="6" duration="quarter"></music-note>
            <music-note note="F" octave="5" duration="quarter"></music-note>
            <music-note
              note="E"
              octave="5"
              duration="quarter"
              octave-stop
            ></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * A hairpin split by a system break continues on the next system.
 *
 * How the attributes interact:
 * - `crescendo="start"` and `crescendo="end"` on notes either side of the break.
 */
export const CrossSystemHairpin: Story = {
  name: 'Cross System - Hairpin',
  render: (args) => html`
    <div style="max-width: 200px;">
      <music-composition
        key-sig="C"
        mode="major"
        time="4/4"
        measure-numbers=${args.measureNumbers}
      >
        <music-measure>
          <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
            <music-note
              note="C"
              octave="5"
              duration="quarter"
              dynamic="p"
              crescendo="start"
            ></music-note>
            <music-note note="D" octave="5" duration="quarter"></music-note>
            <music-note note="E" octave="5" duration="quarter"></music-note>
            <music-note note="F" octave="5" duration="quarter"></music-note>
          </music-staff>
        </music-measure>
        <music-measure>
          <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
            <music-note note="G" octave="5" duration="quarter"></music-note>
            <music-note note="A" octave="5" duration="quarter"></music-note>
            <music-note note="B" octave="5" duration="quarter"></music-note>
            <music-note
              note="C"
              octave="6"
              duration="quarter"
              dynamic="f"
              crescendo="end"
            ></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * A clef change at the start of the next system is also shown as a courtesy clef at the end of the system before it.
 */
export const CrossSystemCourtesyClef: Story = {
  name: 'Cross System - Courtesy Clef',
  render: (args) => html`
    <div style="max-width: 150px;">
      <music-composition
        key-sig="C"
        mode="major"
        time="4/4"
        measure-numbers=${args.measureNumbers}
      >
        <music-measure>
          <music-staff clef="treble">
            <music-note note="C" duration="whole"></music-note>
          </music-staff>
        </music-measure>
        <music-measure>
          <music-staff clef="bass">
            <music-note note="C" octave="3" duration="whole"></music-note>
          </music-staff>
        </music-measure>
      </music-composition>
    </div>
  `,
};

/**
 * A grand staff in a multi-measure composition.
 *
 * How the attributes interact:
 * - `group="grand"` on the upper `<music-staff>` pairs it with the staff below inside one `<music-measure>`.
 * - `measure-numbers` on `<music-composition>` decides which measures render their `number`.
 */
export const GrandStaff: Story = {
  args: { keySig: 'G', mode: 'major', time: '4/4' },
  render: (args) => html`
    <music-composition
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
      measure-numbers=${args.measureNumbers}
    >
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="G" duration="quarter"></music-note>
          <music-note note="B" duration="quarter"></music-note>
          <music-note note="D" duration="quarter"></music-note>
          <music-note note="G" duration="quarter"></music-note>
        </music-staff>
        <music-staff
          clef="bass"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="G" duration="half"></music-note>
          <music-note note="D" duration="half"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="A" duration="quarter"></music-note>
          <music-note note="C" duration="quarter"></music-note>
          <music-note note="E" duration="quarter"></music-note>
          <music-note note="A" duration="quarter"></music-note>
        </music-staff>
        <music-staff
          clef="bass"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="A" duration="half"></music-note>
          <music-note note="E" duration="half"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="B" duration="quarter"></music-note>
          <music-note note="D" duration="quarter"></music-note>
          <music-note note="F#" duration="quarter"></music-note>
          <music-note note="B" duration="quarter"></music-note>
        </music-staff>
        <music-staff
          clef="bass"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="B" duration="half"></music-note>
          <music-note note="F#" duration="half"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="C" octave="5" duration="quarter"></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
          <music-note note="G" octave="5" duration="quarter"></music-note>
          <music-note note="C" octave="5" duration="quarter"></music-note>
        </music-staff>
        <music-staff
          clef="bass"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="C" duration="half"></music-note>
          <music-note note="G" duration="half"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="D" octave="5" duration="quarter"></music-note>
          <music-note note="F#" octave="5" duration="quarter"></music-note>
          <music-note note="A" octave="5" duration="quarter"></music-note>
          <music-note note="D" octave="5" duration="quarter"></music-note>
        </music-staff>
        <music-staff
          clef="bass"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="D" duration="half"></music-note>
          <music-note note="A" duration="half"></music-note>
        </music-staff>
      </music-measure>
      <music-measure>
        <music-staff
          clef="treble"
          group="grand"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="E" octave="5" duration="quarter"></music-note>
          <music-note note="G" octave="5" duration="quarter"></music-note>
          <music-note note="B" octave="5" duration="quarter"></music-note>
          <music-note note="E" octave="5" duration="quarter"></music-note>
        </music-staff>
        <music-staff
          clef="bass"
          key-sig=${args.keySig}
          mode=${args.mode}
          time=${args.time}
        >
          <music-note note="E" duration="half"></music-note>
          <music-note note="B" duration="half"></music-note>
        </music-staff>
      </music-measure>
    </music-composition>
  `,
};

/**
 * Two grand staves in one measure, each paired by `group="grand"` on its upper staff.
 */
export const GrandStavesInOneMeasure: Story = {
  render: () => html`
    <music-measure number="1" key-sig="C" mode="major" time="4/4">
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note note="C" duration="whole"></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note note="C" duration="whole"></music-note>
      </music-staff>
      <music-staff
        clef="treble"
        group="grand"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note note="G" duration="whole"></music-note>
      </music-staff>
      <music-staff clef="bass" key-sig="C" mode="major" time="4/4">
        <music-note note="G" duration="whole"></music-note>
      </music-staff>
    </music-measure>
  `,
};

/**
 * Staves with `group="bracket"` and no `group-id` share one bracket.
 */
/**
 * `group-id` splits staves that share `group="bracket"` into separate brackets: staves with the same id are bracketed together.
 */
export const BracketWithoutGroupId: Story = {
  render: () => html`
    <music-measure number="1" key-sig="C" mode="major" time="4/4">
      <music-staff
        clef="treble"
        group="bracket"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note note="C" octave="5" duration="whole"></music-note>
      </music-staff>
      <music-staff clef="treble" key-sig="C" mode="major" time="4/4">
        <music-note note="G" octave="4" duration="whole"></music-note>
      </music-staff>
    </music-measure>
  `,
};

export const Bracket: Story = {
  render: () => html`
    <music-measure number="1" key-sig="C" mode="major" time="4/4">
      <music-staff
        clef="treble"
        group="bracket"
        group-id="choir"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note note="C" octave="5" duration="whole"></music-note>
      </music-staff>
      <music-staff
        clef="treble"
        group="bracket"
        group-id="choir"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note note="G" octave="4" duration="whole"></music-note>
      </music-staff>
      <music-staff
        clef="bass"
        group="bracket"
        group-id="choir"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note note="E" octave="4" duration="whole"></music-note>
      </music-staff>
      <music-staff
        clef="bass"
        group="bracket"
        group-id="choir"
        key-sig="C"
        mode="major"
        time="4/4"
      >
        <music-note note="C" octave="3" duration="whole"></music-note>
      </music-staff>
    </music-measure>
  `,
};

/**
 * A bracket joining a notation staff and a guitar tab staff.
 *
 * How the attributes interact:
 * - `group="bracket"` on the notation staff; the tab staff is `<music-staff-guitar-tab>` and its notes take `string` and `fret`.
 */
export const BracketWithGuitarTab: Story = {
  args: { number: 1, keySig: 'C', mode: 'major', time: '4/4' },
  render: (args) => html`
    <music-measure
      number=${args.number}
      key-sig=${args.keySig}
      mode=${args.mode}
      time=${args.time}
    >
      <music-staff
        clef="treble"
        group="bracket"
        key-sig=${args.keySig}
        mode=${args.mode}
        time=${args.time}
      >
        <music-note note="E" duration="quarter"></music-note>
        <music-note note="G" duration="quarter"></music-note>
        <music-note note="B" duration="quarter"></music-note>
        <music-note note="E" duration="quarter"></music-note>
      </music-staff>
      <music-staff-guitar-tab>
        <music-guitar-note
          fret="0"
          string="1"
          duration="quarter"
        ></music-guitar-note>
        <music-guitar-note
          fret="3"
          string="2"
          duration="quarter"
        ></music-guitar-note>
        <music-guitar-note
          fret="2"
          string="3"
          duration="quarter"
        ></music-guitar-note>
        <music-guitar-note
          fret="0"
          string="4"
          duration="quarter"
        ></music-guitar-note>
      </music-staff-guitar-tab>
    </music-measure>
  `,
};
