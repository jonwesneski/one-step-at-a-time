import { rhythmLineDraws } from '@one-step-at-a-time/web-components';
import { ELEMENT_PROPS } from './percussionHelpers';

// A rhythm line's note draws only its rhythm, connectors, signs, notehead
// shape, size, text above and articulation (the library's rhythmLineDraws);
// the rest would be ignored with a warning, so it isn't written.
export function rhythmLineAttributes<T extends object>(
  attributes: T
): Partial<T> {
  const value = (name: string): string | null => {
    const raw = (attributes as Record<string, unknown>)[name];
    return raw === undefined || raw === null ? null : String(raw);
  };
  return Object.fromEntries(
    Object.entries(attributes).filter(
      ([key]) => ELEMENT_PROPS.includes(key) || rhythmLineDraws(key, value)
    )
  ) as Partial<T>;
}

// What a rhythm line's note stores for the pitch it doesn't draw.
export const RHYTHM_LINE_PITCH = { value: 'B', octave: 4 } as const;
