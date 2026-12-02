import type { TimeSignature } from '@one-step-at-a-time/web-components';
import { pruneConnectorsForEntries } from './connectorsHelpers';
import { decomposeToDurations } from './durationHelpers';
import { measureDuration } from './measureCapacityHelpers';
import { pruneInvalidNotationLinks } from './notationLinksHelpers';
import { octaveSpansWithoutEntries } from './octaveHelpers';
import type {
  CompositionStructure,
  NormalizedStaff,
  NormalizedVoice,
} from './types';
import { isPitchedEntry, rhythmLineIdOf, staffStreamIds } from './types';

// Voice resolution for the composition form. A staff's `voiceOrder`/
// `voicesById` mirror the library's `<music-voice>` model directly — position
// in `voiceOrder` IS the voice number, at most 3 (mirrors the library's
// MAX_VOICES). This app is the sole writer of the composition data, so the
// helpers here only ever handle well-formed data.

const MAX_VOICES = 3;

export function createDefaultVoice(): NormalizedVoice {
  return { id: crypto.randomUUID(), entryIds: [] };
}

// Every entry in `staff`, its rhythm line's included, regardless of which
// stream it's in — for anything that genuinely needs "the whole staff's
// stream" rather than one voice's own: deletion cascades, staff-wide search,
// marquee hit-testing.
export function staffEntryIds(staff: NormalizedStaff): string[] {
  return staffStreamIds(staff).flatMap((id) => staff.voicesById[id].entryIds);
}

// Adds a rhythm line to a treble, bass, alto or tenor staff, rests filling
// the bar.
export function addRhythmLineToStaff(
  structure: CompositionStructure,
  staffId: string,
  timeSignature: TimeSignature
): CompositionStructure {
  const staff = structure.stavesById[staffId];
  if (
    !staff ||
    staff.type === 'vocal' ||
    staff.type === 'percussion' ||
    staff.type === 'guitar-tab' ||
    rhythmLineIdOf(staff)
  ) {
    return structure;
  }
  const rests = decomposeToDurations(measureDuration(timeSignature)).map(
    (duration) => ({
      id: crypto.randomUUID(),
      type: 'rest' as const,
      duration,
    })
  );
  const line = createDefaultVoice();
  line.entryIds = rests.map((rest) => rest.id);
  return {
    ...structure,
    entriesById: {
      ...structure.entriesById,
      ...Object.fromEntries(rests.map((rest) => [rest.id, rest])),
    },
    stavesById: {
      ...structure.stavesById,
      [staffId]: {
        ...staff,
        rhythmLineId: line.id,
        voicesById: { ...staff.voicesById, [line.id]: line },
      },
    },
  };
}

// Appends a new empty voice to `staffId`. A no-op (warns) past MAX_VOICES,
// mirroring the library's own cap.
export function setVoiceSize(
  structure: CompositionStructure,
  staffId: string,
  voiceId: string,
  size: NormalizedVoice['size']
): CompositionStructure {
  const staff = structure.stavesById[staffId];
  const voice = staff?.voicesById[voiceId];
  if (!staff || !voice || (voice.size ?? null) === (size ?? null)) {
    return structure;
  }
  return {
    ...structure,
    stavesById: {
      ...structure.stavesById,
      [staffId]: {
        ...staff,
        voicesById: { ...staff.voicesById, [voiceId]: { ...voice, size } },
      },
    },
  };
}

export function addVoiceToStaff(
  structure: CompositionStructure,
  staffId: string
): CompositionStructure {
  const staff = structure.stavesById[staffId];
  if (!staff) {
    return structure;
  }
  if (staff.voiceOrder.length >= MAX_VOICES) {
    console.warn(
      `[voiceHelpers] a staff supports at most ${MAX_VOICES} voices; ignoring`
    );
    return structure;
  }
  const voice = createDefaultVoice();
  return {
    ...structure,
    stavesById: {
      ...structure.stavesById,
      [staffId]: {
        ...staff,
        voiceOrder: [...staff.voiceOrder, voice.id],
        voicesById: { ...staff.voicesById, [voice.id]: voice },
      },
    },
  };
}

// Removes a voice, or the rhythm line, and its entries, dropping tuplets left
// under 2 members and connectors to removed entries. Warns and does nothing
// for a staff's only voice. The tuplet repair duplicates
// deleteSelectionHelpers.ts's, which imports this file.
export function removeVoiceFromStaff(
  structure: CompositionStructure,
  staffId: string,
  voiceId: string
): CompositionStructure {
  const staff = structure.stavesById[staffId];
  const voice = staff?.voicesById[voiceId];
  if (!staff || !voice) {
    return structure;
  }
  const isRhythmLine = voiceId === rhythmLineIdOf(staff);
  if (!isRhythmLine && staff.voiceOrder.length <= 1) {
    console.warn(
      '[voiceHelpers] a staff must keep at least one voice; ignoring'
    );
    return structure;
  }

  const removedEntryIds = new Set(voice.entryIds);
  const voiceOrder = staff.voiceOrder.filter((id) => id !== voiceId);
  const voicesById = { ...staff.voicesById };
  delete voicesById[voiceId];
  const stavesById = {
    ...structure.stavesById,
    [staffId]: {
      ...staff,
      voiceOrder,
      voicesById,
      ...(isRhythmLine ? { rhythmLineId: null } : {}),
    },
  };

  let entriesById = Object.fromEntries(
    Object.entries(structure.entriesById).filter(
      ([id]) => !removedEntryIds.has(id)
    )
  );

  const survivingMembers = new Map<string, number>();
  for (const entry of Object.values(entriesById)) {
    if (isPitchedEntry(entry) && entry.tupletId) {
      survivingMembers.set(
        entry.tupletId,
        (survivingMembers.get(entry.tupletId) ?? 0) + 1
      );
    }
  }
  const tupletsById = Object.fromEntries(
    Object.entries(structure.tupletsById).filter(
      ([id]) => (survivingMembers.get(id) ?? 0) >= 2
    )
  );
  entriesById = Object.fromEntries(
    Object.entries(entriesById).map(([id, entry]) => [
      id,
      isPitchedEntry(entry) && entry.tupletId && !tupletsById[entry.tupletId]
        ? { ...entry, tupletId: null }
        : entry,
    ])
  );

  return pruneInvalidNotationLinks(
    pruneConnectorsForEntries(
      {
        ...structure,
        stavesById,
        entriesById,
        tupletsById,
        octaveSpansById: octaveSpansWithoutEntries(structure, removedEntryIds),
      },
      removedEntryIds
    )
  );
}
