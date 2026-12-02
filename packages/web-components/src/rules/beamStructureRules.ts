import { STAFF_LINE_SPACING } from '../utils/notationDimensions';

export type BeamLineDescriptor = {
  fromNoteIndex: number;
  toNoteIndex: number;
  beamLevel: number;
  fractionalBeamSide?: 'left' | 'right';
  /** The line's end runs on past its stem toward the rest beside it. */
  reachesLeft?: boolean;
  reachesRight?: boolean;
};

/** A beam group member: a note, or a `beam-over` rest (no stem). */
export type BeamOverMember = { beamCount: number; rest: boolean };

const BEAM_REACH_FRACTION = 0.4;
const MAX_BEAM_REACH_PX = 2 * STAFF_LINE_SPACING;

/**
 * How far (px) a beam runs past a stem toward a rest it reaches over: 0.4 of
 * the way to the rest's centre, at most 2 spaces.
 */
export function beamReachOverRest(noteX: number, restCenterX: number): number {
  return Math.min(
    BEAM_REACH_FRACTION * Math.abs(restCenterX - noteX),
    MAX_BEAM_REACH_PX
  );
}

// A beat with 32nds or shorter in it breaks its secondary beams at each eighth.
const SUBDIVIDED_BEAM_COUNT = 3;

/**
 * Where a beam group's secondary beams break, as member indices: the
 * secondaries break between member i - 1 and member i. They break where a
 * beat starts (a quarter, or a dotted quarter in compound time), and in a beat
 * holding 32nds or shorter also at each eighth, so the subdivisions read; the
 * primary beam always runs on. A tuplet's members don't break, nor members
 * at the same offset. `offset` is a member's start in the bar (whole-note
 * fraction), null where unknown.
 */
export function secondaryBeamBreaks(
  members: readonly { offset: number | null; beamCount: number }[],
  time: readonly [number, number],
  tupleted: boolean
): Set<number> {
  const breaks = new Set<number>();
  if (tupleted) {
    return breaks;
  }
  const [beats, beatType] = time;
  const beat =
    beatType === 8 && beats % 3 === 0 ? 3 / 8 : Math.min(1 / beatType, 1 / 4);
  const onGrid = (offset: number, unit: number): boolean =>
    Math.abs(offset / unit - Math.round(offset / unit)) < 1e-6;
  const beatOf = (offset: number): number => Math.floor(offset / beat + 1e-6);
  const subdividedBeats = new Set(
    members.flatMap(({ offset, beamCount }) =>
      offset !== null && beamCount >= SUBDIVIDED_BEAM_COUNT
        ? [beatOf(offset)]
        : []
    )
  );
  for (let i = 1; i < members.length; i++) {
    const offset = members[i].offset;
    const previous = members[i - 1].offset;
    // Members that take no time (a written-out arpeggio's run) share their
    // offset and never break.
    if (offset === null || (previous !== null && offset <= previous + 1e-9)) {
      continue;
    }
    if (
      onGrid(offset, beat) ||
      (onGrid(offset, 1 / 8) && subdividedBeats.has(beatOf(offset)))
    ) {
      breaks.add(i);
    }
  }
  return breaks;
}

/**
 * Derives the beam structure (which notes are joined by a beam line at each
 * level) from each note's beam count (flag count: eighth=1, sixteenth=2, …)
 * and where the secondary beams break (`secondaryBreaks`, see
 * `secondaryBeamBreaks`). Level 0 always produces exactly one full-span
 * primary beam across every note in the group (called only for >=2 beamable
 * notes, so this is always non-null). Level 1+ produces either a full-span
 * secondary beam (a consecutive run of notes sharing that level, within one
 * subdivision) or a fractional (partial/stub) beam for an isolated note,
 * stubbed toward its neighbour in its own subdivision (left when it has one
 * there, right otherwise).
 */
export function computeBeamLevelStructure(
  beamCounts: readonly number[],
  secondaryBreaks: ReadonlySet<number> = new Set()
): {
  primaryBeam: BeamLineDescriptor;
  secondaryBeams: BeamLineDescriptor[];
  fractionalBeams: BeamLineDescriptor[];
} {
  let primaryBeam: BeamLineDescriptor | undefined;
  const secondaryBeams: BeamLineDescriptor[] = [];
  const fractionalBeams: BeamLineDescriptor[] = [];
  const maxBeamCount = Math.max(...beamCounts);
  const segmentStart = (i: number): number => {
    let start = i;
    while (start > 0 && !secondaryBreaks.has(start)) {
      start--;
    }
    return start;
  };
  const segmentEnd = (i: number): number => {
    let end = i;
    while (end < beamCounts.length - 1 && !secondaryBreaks.has(end + 1)) {
      end++;
    }
    return end;
  };

  for (let level = 0; level < maxBeamCount; level++) {
    let beamRunStart = -1;
    const closeRun = (runEnd: number): void => {
      if (runEnd > beamRunStart) {
        const beamLine: BeamLineDescriptor = {
          fromNoteIndex: beamRunStart,
          toNoteIndex: runEnd,
          beamLevel: level,
        };
        if (level === 0) {
          primaryBeam = beamLine;
        } else {
          secondaryBeams.push(beamLine);
        }
      } else {
        const hasLeft = beamRunStart > segmentStart(beamRunStart);
        const hasRight = beamRunStart < segmentEnd(beamRunStart);
        const fractionalBeamSide =
          hasLeft || (!hasRight && beamRunStart > 0) ? 'left' : 'right';
        fractionalBeams.push({
          fromNoteIndex: beamRunStart,
          toNoteIndex: beamRunStart,
          beamLevel: level,
          fractionalBeamSide,
        });
      }
      beamRunStart = -1;
    };
    for (let i = 0; i <= beamCounts.length; i++) {
      const participatesAtLevel =
        i < beamCounts.length && beamCounts[i] > level;
      if (
        level > 0 &&
        beamRunStart !== -1 &&
        participatesAtLevel &&
        secondaryBreaks.has(i)
      ) {
        closeRun(i - 1);
      }
      if (participatesAtLevel && beamRunStart === -1) {
        beamRunStart = i;
      } else if (!participatesAtLevel && beamRunStart !== -1) {
        closeRun(i - 1);
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- called only for >=2 beamable notes, so a full-span primary beam is always built above
  return { primaryBeam: primaryBeam!, secondaryBeams, fractionalBeams };
}

/**
 * Beam lines for a group whose members include `beam-over` rests (indices
 * are member indices). Rests inside the run take part with their own beam
 * count, so the primary runs through them and secondaries break as they
 * would for the rest's value; a line never ends on a rest, reaching toward
 * it instead. At an outer note beside a rest every level reaches toward it,
 * a partial beam there turning into that reach. A lone note gets a reaching
 * stub per beam on each side with a rest.
 */
export function computeBeamLinesOverRests(
  members: readonly BeamOverMember[],
  secondaryBreaks: ReadonlySet<number> = new Set()
): BeamLineDescriptor[] {
  const noteIndices = members.flatMap((member, i) => (member.rest ? [] : [i]));
  const first = noteIndices[0];
  const last = noteIndices[noteIndices.length - 1];
  const restBefore = first > 0;
  const restAfter = last < members.length - 1;
  const reaches = (left: boolean, right: boolean) => ({
    ...(left ? { reachesLeft: true } : {}),
    ...(right ? { reachesRight: true } : {}),
  });
  if (first === last) {
    return Array.from({ length: members[first].beamCount }, (_, level) => ({
      fromNoteIndex: first,
      toNoteIndex: first,
      beamLevel: level,
      ...reaches(restBefore, restAfter),
    }));
  }
  const { primaryBeam, secondaryBeams, fractionalBeams } =
    computeBeamLevelStructure(
      members.slice(first, last + 1).map((member) => member.beamCount),
      new Set(
        [...secondaryBreaks]
          .map((index) => index - first)
          .filter((index) => index > 0 && index <= last - first)
      )
    );
  const lines: BeamLineDescriptor[] = [];
  for (const line of [primaryBeam, ...secondaryBeams, ...fractionalBeams]) {
    let from = line.fromNoteIndex + first;
    let to = line.toNoteIndex + first;
    if (line.fractionalBeamSide !== undefined) {
      if (members[from].rest) {
        continue;
      }
      const reachLeft = from === first && restBefore;
      const reachRight = from === last && restAfter;
      lines.push(
        reachLeft || reachRight
          ? {
              fromNoteIndex: from,
              toNoteIndex: to,
              beamLevel: line.beamLevel,
              ...reaches(reachLeft, reachRight),
            }
          : { ...line, fromNoteIndex: from, toNoteIndex: to }
      );
      continue;
    }
    const startsAtRest = members[from].rest;
    const endsAtRest = members[to].rest;
    while (from <= to && members[from].rest) {
      from++;
    }
    while (to >= from && members[to].rest) {
      to--;
    }
    if (from > to) {
      continue;
    }
    lines.push({
      fromNoteIndex: from,
      toNoteIndex: to,
      beamLevel: line.beamLevel,
      ...reaches(
        startsAtRest || (from === first && restBefore),
        endsAtRest || (to === last && restAfter)
      ),
    });
  }
  return lines;
}
