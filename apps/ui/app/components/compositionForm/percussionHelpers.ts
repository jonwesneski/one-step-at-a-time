import type {
  Note,
  Octave,
  PercussionInstrument,
} from '@one-step-at-a-time/web-components';
import {
  PERCUSSION_INSTRUMENT_MAP,
  PERCUSSION_INSTRUMENTS,
} from '@one-step-at-a-time/web-components';
import { step } from './clefsHelpers';

// A drum note is stored as a note whose `value` / `octave` are its
// instrument's staff position, so capacity, ties, selection and rebar treat it
// like any other.

export type DrumPosition = {
  instrument: PercussionInstrument;
  value: Note;
  octave: Octave;
};

export function drumPosition(instrument: PercussionInstrument): DrumPosition {
  const { note, octave } = PERCUSSION_INSTRUMENT_MAP[instrument];
  return { instrument, value: note, octave };
}

const positionStep = ({ value, octave }: DrumPosition): number =>
  step(value, octave);

export const DRUM_STEPS: number[] = PERCUSSION_INSTRUMENTS.map((instrument) =>
  positionStep(drumPosition(instrument))
);

export function instrumentAt(
  value: Note,
  octave: Octave
): PercussionInstrument | null {
  return (
    PERCUSSION_INSTRUMENTS.find((instrument) => {
      const position = drumPosition(instrument);
      return position.value === value && position.octave === octave;
    }) ?? null
  );
}

// Props React needs whatever the element, beside the notation attributes.
export const ELEMENT_PROPS = ['id', 'className', 'onClick', 'onPointerDown'];

// Drops the pitch-only attributes a drum element would ignore with a warning.
export function drumAttributes<T extends object>(
  attributes: T,
  allowed: readonly string[]
): Partial<T> {
  return Object.fromEntries(
    Object.entries(attributes).filter(
      ([key]) => allowed.includes(key) || ELEMENT_PROPS.includes(key)
    )
  ) as Partial<T>;
}
