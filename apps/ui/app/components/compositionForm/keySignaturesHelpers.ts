import type { Mode, Note } from '@one-step-at-a-time/web-components';
import type { CompositionStructure } from './types';

// The key is positional, like the time signature: the form's own `keySig` /
// `mode` are measure 1's, and any later measure may carry a sparse override
// that holds until the next one. The app writes the effective key onto every
// `<music-measure>`, since the library reads a measure's `key-sig` for that
// measure only.

export type MeasureKey = { keySig: Note; mode: Mode };

// Effective key of every measure, aligned with `structure.measureOrder`.
export function effectiveKeys(
  structure: Pick<CompositionStructure, 'measureOrder' | 'measuresById'>,
  initial: MeasureKey
): MeasureKey[] {
  let current = initial;
  return structure.measureOrder.map((id) => {
    const measure = structure.measuresById[id];
    if (measure?.keySig || measure?.mode) {
      current = {
        keySig: measure.keySig ?? current.keySig,
        mode: measure.mode ?? current.mode,
      };
    }
    return current;
  });
}

// Changes the key from a measure on (not the first, whose key is the form's).
// `key === null`, or the key already in force, clears the override.
export function setMeasureKey(
  structure: CompositionStructure,
  measureId: string,
  initial: MeasureKey,
  key: MeasureKey | null
): CompositionStructure {
  const index = structure.measureOrder.indexOf(measureId);
  const measure = structure.measuresById[measureId];
  if (index <= 0 || !measure) {
    return structure;
  }
  const previous = effectiveKeys(structure, initial)[index - 1];
  const changes =
    key !== null &&
    (key.keySig !== previous.keySig || key.mode !== previous.mode);
  const keySig = changes ? key.keySig : null;
  const mode = changes ? key.mode : null;
  if ((measure.keySig ?? null) === keySig && (measure.mode ?? null) === mode) {
    return structure;
  }
  return {
    ...structure,
    measuresById: {
      ...structure.measuresById,
      [measureId]: { ...measure, keySig, mode },
    },
  };
}
