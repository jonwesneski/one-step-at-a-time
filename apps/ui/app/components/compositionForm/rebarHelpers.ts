import type { DurationType } from '@one-step-at-a-time/web-components';
import { durationToFactor } from '@one-step-at-a-time/web-components';
import { decomposeToDurations } from './durationHelpers';
import { resolveAtomicRuns } from './entryWrappersHelpers';
import { joinLyrics } from './lyricsHelpers';
import {
  CAPACITY_EPSILON,
  entryFactor,
  measureDuration,
} from './measureCapacityHelpers';
import { pruneInvalidNotationLinks } from './notationLinksHelpers';
import { rebarWouldDropRepeats } from './repeatsHelpers';
import { type StaffSettings, staffSettingsOf } from './staffSettingsHelpers';
import {
  effectiveTimeSignatures,
  timeSignatureRegionAt,
} from './timeSignaturesHelpers';
import type {
  CompositionStructure,
  MusicEntry,
  NormalizedConnector,
  NormalizedMeasure,
  NormalizedStaff,
  NormalizedVoice,
  TimedEntry,
} from './types';
import { isTimedEntry, rhythmLineIdOf } from './types';

// Whether `rebar` actually reflowed the region (`rebarred: true`) or bailed
// out and returned the input structure unchanged (`rebarred: false`) — the
// caller already applied the new time signature to `structure` before
// calling this, so a bail-out is NOT a safe no-op to silently commit: it
// would land as a "signature only" change even though the user chose
// "Rewrite". Callers must check this and abort the whole operation (not
// call `record()`) when `rebarred` is false.
export type RebarResult = {
  structure: CompositionStructure;
  rebarred: boolean;
  // Why it bailed out, when it did.
  reason?: string;
};

export const REBAR_REPEATS_REASON =
  'This passage has repeats or endings inside it, which rewriting would lose. Change the signature only, or remove them first.';

export const REBAR_RHYTHM_LINE_REASON =
  'A rhythm line covers only some bars of this passage, so rewriting would move its rhythm. Change the signature only, or give every bar the rhythm line first.';

export const REBAR_KEY_CHANGE_REASON =
  'This passage changes key partway through, which rewriting would lose. Change the signature only, or remove the key change first.';

// Why a rewrite of the measures in [startIndex, endIndex) can't go ahead.
export function rebarBlockedReason(
  structure: CompositionStructure,
  startIndex: number,
  endIndex: number
): string | null {
  if (rebarWouldDropRepeats(structure, startIndex, endIndex)) {
    return REBAR_REPEATS_REASON;
  }
  const measures = structure.measureOrder
    .slice(startIndex, endIndex)
    .map((id) => structure.measuresById[id])
    .filter(Boolean);
  const staffCount = Math.max(0, ...measures.map((m) => m.staffIds.length));
  for (let si = 0; si < staffCount; si++) {
    const withLine = new Set(
      measures.map((m) => {
        const staff = structure.stavesById[m.staffIds[si]];
        return staff ? rhythmLineIdOf(staff) !== null : false;
      })
    );
    if (withLine.size > 1) {
      return REBAR_RHYTHM_LINE_REASON;
    }
  }
  const changesKey = structure.measureOrder
    .slice(startIndex + 1, endIndex)
    .some((id) => {
      const measure = structure.measuresById[id];
      return Boolean(measure?.keySig || measure?.mode);
    });
  return changesKey ? REBAR_KEY_CHANGE_REASON : null;
}

// Re-flows one time signature region into measures of its (already-updated) time
// signature: the note stream of each staff index is concatenated and re-sliced,
// notes that cross a new barline are split into a tie chain, and measures are
// minted or dropped to fit. Measures outside the region are untouched — a later
// explicit `measure.time` is a fixed point. Parts are matched by staff index,
// mirroring `connectorsHelpers.ts`'s "same voice = same staff index".
//
// A short final measure is left under-full, and a tuplet run moves whole
// since `<music-tuplet>` can't span a measure.
export function rebar(
  structure: CompositionStructure,
  fromMeasureIndex: number
): RebarResult {
  const order = structure.measureOrder;
  if (order.length === 0) {
    return { structure, rebarred: false };
  }
  const idx = Math.max(0, Math.min(fromMeasureIndex, order.length - 1));
  const { startIndex, endIndex } = timeSignatureRegionAt(structure, idx);
  const timeSignature = effectiveTimeSignatures(structure)[startIndex];
  const capacity = measureDuration(timeSignature);

  const regionMeasureIds = order.slice(startIndex, endIndex);
  const regionMeasureIdSet = new Set(regionMeasureIds);
  const regionMeasures = regionMeasureIds.map(
    (id) => structure.measuresById[id]
  );
  const blockedReason = rebarBlockedReason(structure, startIndex, endIndex);
  if (blockedReason) {
    return { structure, rebarred: false, reason: blockedReason };
  }
  // Rebar keeps the region's outer repeat marks: the first bar's start repeat
  // and the last bar's end barline.
  const firstRegionMeasure = regionMeasures[0];
  const lastRegionMeasure = regionMeasures[regionMeasures.length - 1];

  const staffCount = Math.max(
    0,
    ...regionMeasures.map((m) => m.staffIds.length)
  );
  if (staffCount === 0) {
    return { structure, rebarred: false };
  }

  // A staff's voice count must stay identical across every measure in the
  // region — mirrors the library's own documented "inconsistent staff/voice
  // count across measures is not supported" constraint. Warn and no-op
  // (rather than silently guessing which measure's voice count is "right")
  // when it differs, same as the staffCount===0 no-op above.
  const staffTemplate: {
    settings: StaffSettings;
    voiceCount: number;
    voiceSizes: NormalizedVoice['size'][];
    hasRhythmLine: boolean;
  }[] = [];
  for (let si = 0; si < staffCount; si++) {
    const staffCandidates = regionMeasures
      .map((m) => structure.stavesById[m.staffIds[si]])
      .filter((s): s is NormalizedStaff => Boolean(s));
    const voiceCounts = new Set(
      staffCandidates.map((s) => s.voiceOrder.length)
    );
    if (voiceCounts.size > 1) {
      console.warn(
        `[rebarHelpers] staff index ${si}'s voice count is inconsistent across this region's measures; skipping rebar`
      );
      return { structure, rebarred: false };
    }
    const src = staffCandidates[0];
    staffTemplate.push({
      // rebarBlockedReason has checked every bar agrees.
      hasRhythmLine: src ? rhythmLineIdOf(src) !== null : false,
      settings: src
        ? staffSettingsOf(src)
        : { type: 'treble', group: null, groupId: null },
      voiceCount: src?.voiceOrder.length ?? 1,
      voiceSizes:
        src?.voiceOrder.map((voiceId) => src.voicesById[voiceId].size) ?? [],
    });
  }

  const entriesById: Record<string, MusicEntry> = { ...structure.entriesById };
  const newTies: NormalizedConnector[] = [];
  const tieReanchor = new Map<string, string>();

  // Each staff's voices reflow independently — a voice is its own rhythmic
  // stream, same as a staff index is its own "part" (see collectStream).
  const perStaffVoiceMeasures = staffTemplate.map((tpl, si) =>
    Array.from({ length: tpl.voiceCount }, (_, vi) =>
      reflowStaff(
        collectStream(structure, regionMeasures, si, vi),
        capacity,
        structure,
        entriesById,
        newTies,
        tieReanchor
      )
    )
  );

  // The rhythm line reflows as one more stream.
  const perStaffRhythmMeasures = staffTemplate.map((tpl, si) =>
    tpl.hasRhythmLine
      ? reflowStaff(
          collectStream(structure, regionMeasures, si, RHYTHM_LINE_INDEX),
          capacity,
          structure,
          entriesById,
          newTies,
          tieReanchor
        )
      : null
  );
  const allStreams = perStaffVoiceMeasures.flatMap((voices, si) => [
    ...voices,
    ...(perStaffRhythmMeasures[si] ? [perStaffRhythmMeasures[si]] : []),
  ]);
  const regionHasContent = allStreams.some((ms) =>
    ms.some((entries) => entries.length > 0)
  );
  const newMeasureCount = Math.max(
    regionHasContent ? 1 : regionMeasureIds.length,
    ...allStreams.map((ms) => ms.length)
  );

  const newMeasuresById: Record<string, NormalizedMeasure> = {};
  const newStavesById: Record<string, NormalizedStaff> = {};
  const newMeasureIds: string[] = [];
  for (let mi = 0; mi < newMeasureCount; mi++) {
    const measureId = crypto.randomUUID();
    newMeasureIds.push(measureId);
    const staffIds = staffTemplate.map((tpl, si) => {
      const staffId = crypto.randomUUID();
      const voiceOrder: string[] = [];
      const voicesById: Record<string, NormalizedVoice> = {};
      for (let vi = 0; vi < tpl.voiceCount; vi++) {
        const voiceId = crypto.randomUUID();
        voiceOrder.push(voiceId);
        voicesById[voiceId] = {
          id: voiceId,
          entryIds: perStaffVoiceMeasures[si][vi][mi] ?? [],
          ...(tpl.voiceSizes[vi] ? { size: tpl.voiceSizes[vi] } : {}),
        };
      }
      const regionLyrics =
        mi === 0 && tpl.settings.type === 'vocal'
          ? joinLyrics(
              regionMeasures.map((m) => {
                const old = structure.stavesById[m.staffIds[si]];
                return old?.type === 'vocal' ? old.lyrics : undefined;
              })
            )
          : null;
      const rhythmMeasures = perStaffRhythmMeasures[si];
      let rhythmLineId: string | null = null;
      if (rhythmMeasures) {
        rhythmLineId = crypto.randomUUID();
        voicesById[rhythmLineId] = {
          id: rhythmLineId,
          entryIds: rhythmMeasures[mi] ?? [],
        };
      }
      newStavesById[staffId] = {
        ...tpl.settings,
        ...(rhythmLineId ? { rhythmLineId } : {}),
        ...(regionLyrics && regionLyrics.length > 0
          ? { lyrics: regionLyrics }
          : {}),
        id: staffId,
        voiceOrder,
        voicesById,
      };
      return staffId;
    });
    newMeasuresById[measureId] = {
      id: measureId,
      staffIds,
      time: mi === 0 && startIndex > 0 ? timeSignature : null,
      keySig: mi === 0 ? firstRegionMeasure?.keySig ?? null : null,
      mode: mi === 0 ? firstRegionMeasure?.mode ?? null : null,
      repeatStart: mi === 0 ? firstRegionMeasure?.repeatStart : undefined,
      barline:
        mi === newMeasureCount - 1 ? lastRegionMeasure?.barline ?? null : null,
    };
  }

  const measureOrder = [
    ...order.slice(0, startIndex),
    ...newMeasureIds,
    ...order.slice(endIndex),
  ];

  const measuresById: Record<string, NormalizedMeasure> = {
    ...newMeasuresById,
  };
  for (const [id, measure] of Object.entries(structure.measuresById)) {
    if (!regionMeasureIdSet.has(id)) {
      measuresById[id] = measure;
    }
  }

  const oldRegionStaffIds = new Set(regionMeasures.flatMap((m) => m.staffIds));
  const stavesById: Record<string, NormalizedStaff> = { ...newStavesById };
  for (const [id, staff] of Object.entries(structure.stavesById)) {
    if (!oldRegionStaffIds.has(id)) {
      stavesById[id] = staff;
    }
  }

  const connectorsById: Record<string, NormalizedConnector> = {};
  for (const [id, connector] of Object.entries(structure.connectorsById)) {
    const reanchored = tieReanchor.get(connector.startEntryId);
    connectorsById[id] =
      reanchored && connector.kind === 'tie'
        ? { ...connector, startEntryId: reanchored }
        : connector;
  }
  const connectorOrder = [...structure.connectorOrder];
  for (const tie of newTies) {
    connectorsById[tie.id] = tie;
    connectorOrder.push(tie.id);
  }

  // A split note keeps its id on the first piece, so only a span ending on
  // one needs to move — to the last piece of the new tie chain.
  const octaveSpansById = Object.fromEntries(
    Object.entries(structure.octaveSpansById).map(([id, span]) => [
      id,
      {
        ...span,
        endEntryId: tieReanchor.get(span.endEntryId) ?? span.endEntryId,
      },
    ])
  );

  return {
    structure: pruneInvalidNotationLinks({
      ...structure,
      measureOrder,
      measuresById,
      stavesById,
      entriesById,
      connectorsById,
      connectorOrder,
      octaveSpansById,
    }),
    rebarred: true,
  };
}

// The voice index collectStream takes for the rhythm line.
const RHYTHM_LINE_INDEX = -1;

function collectStream(
  structure: CompositionStructure,
  regionMeasures: NormalizedMeasure[],
  staffIndex: number,
  voiceIndex: number
): string[] {
  const ids: string[] = [];
  for (const measure of regionMeasures) {
    const staff = structure.stavesById[measure.staffIds[staffIndex]];
    const voiceId =
      staff && voiceIndex === RHYTHM_LINE_INDEX
        ? rhythmLineIdOf(staff)
        : staff?.voiceOrder[voiceIndex];
    const voice = voiceId ? staff.voicesById[voiceId] : undefined;
    if (voice) {
      ids.push(...voice.entryIds);
    }
  }
  return ids;
}

function reflowStaff(
  stream: string[],
  capacity: number,
  structure: CompositionStructure,
  entriesById: Record<string, MusicEntry>,
  newTies: NormalizedConnector[],
  tieReanchor: Map<string, string>
): string[][] {
  const measures: string[][] = [[]];
  let offset = 0;
  const current = () => measures[measures.length - 1];
  const flush = () => {
    measures.push([]);
    offset = 0;
  };

  for (const run of resolveAtomicRuns(stream, structure)) {
    if (run.atomic) {
      const runFactor = run.entries.reduce(
        (sum, entry) => sum + entryFactor(entry, structure),
        0
      );
      if (
        offset > CAPACITY_EPSILON &&
        offset + runFactor > capacity + CAPACITY_EPSILON
      ) {
        flush();
      }
      for (const entry of run.entries) {
        current().push(entry.id);
      }
      offset += runFactor;
      if (offset >= capacity - CAPACITY_EPSILON) {
        flush();
      }
      continue;
    }

    const entry = run.entries[0];
    if (!isTimedEntry(entry)) {
      current().push(entry.id);
      continue;
    }

    const factor = durationToFactor[entry.duration];
    if (offset + factor <= capacity + CAPACITY_EPSILON) {
      current().push(entry.id);
      offset += factor;
      if (offset >= capacity - CAPACITY_EPSILON) {
        flush();
      }
      continue;
    }

    const segmentIds: string[] = [];
    let remaining = factor;
    while (remaining > CAPACITY_EPSILON) {
      const take = Math.min(remaining, capacity - offset);
      for (const duration of decomposeToDurations(take)) {
        const id = segmentIds.length === 0 ? entry.id : crypto.randomUUID();
        entriesById[id] =
          id === entry.id
            ? entry.type === 'guitar-note'
              ? { ...entry, duration }
              : { ...entry, duration, tupletId: null }
            : bareSegment(entry, duration, id);
        segmentIds.push(id);
        current().push(id);
        offset += durationToFactor[duration];
      }
      remaining -= take;
      if (remaining > CAPACITY_EPSILON) {
        flush();
      }
    }
    if (segmentIds.length > 1) {
      moveEndMarks(entriesById, entry.id, segmentIds[segmentIds.length - 1]);
    }
    for (let i = 1; i < segmentIds.length; i++) {
      newTies.push({
        id: crypto.randomUUID(),
        kind: 'tie',
        startEntryId: segmentIds[i - 1],
        endEntryId: segmentIds[i],
      });
    }
    if (segmentIds.length > 1) {
      tieReanchor.set(entry.id, segmentIds[segmentIds.length - 1]);
    }
    if (offset >= capacity - CAPACITY_EPSILON) {
      flush();
    }
  }

  if (measures.length > 1 && measures[measures.length - 1].length === 0) {
    measures.pop();
  }
  return measures;
}

// What a note does as it ends goes with the last piece of a split one.
function moveEndMarks(
  entriesById: Record<string, MusicEntry>,
  firstId: string,
  lastId: string
): void {
  const first = entriesById[firstId];
  const last = entriesById[lastId];
  if (
    (first.type !== 'note' && first.type !== 'chord') ||
    (last.type !== 'note' && last.type !== 'chord')
  ) {
    return;
  }
  const { breathMark, dynamicEnd, bend } = first;
  const bendFields =
    first.type === 'note'
      ? {
          bendTo: first.bendTo,
          bendToQuarterTone: first.bendToQuarterTone,
          bendContour: first.bendContour,
        }
      : {};
  entriesById[firstId] = {
    ...first,
    breathMark: null,
    dynamicEnd: null,
    bend: null,
    ...(first.type === 'note'
      ? { bendTo: null, bendToQuarterTone: null, bendContour: null }
      : {}),
  };
  entriesById[lastId] = {
    ...last,
    ...(breathMark ? { breathMark } : {}),
    ...(dynamicEnd ? { dynamicEnd } : {}),
    ...(bend ? { bend } : {}),
    ...bendFields,
  };
}

function bareSegment(
  entry: TimedEntry,
  duration: DurationType,
  id: string
): MusicEntry {
  if (entry.type === 'note') {
    return {
      id,
      type: 'note',
      value: entry.value,
      octave: entry.octave,
      quarterTone: entry.quarterTone,
      unpitched: entry.unpitched,
      instrument: entry.instrument,
      size: entry.size,
      duration,
    };
  }
  if (entry.type === 'chord') {
    return {
      id,
      type: 'chord',
      notes: entry.notes.map((note) => ({
        ...note,
        bend: null,
        bendTo: null,
        bendToQuarterTone: null,
        bendContour: null,
      })),
      size: entry.size,
      duration,
    };
  }
  if (entry.type === 'guitar-note') {
    return { ...entry, id, duration };
  }
  return { id, type: 'rest', duration };
}
