import { resolveArpeggioTiePairings } from '../rules/arpeggioRules';
import { isOnStaffLine } from '../rules/augmentationDotRules';
import { breathMarkIndicesInsideSlurs } from '../rules/breathMarkRules';
import {
  anchorYClearOfRects,
  anchorYPastSharedEnd,
  arcEncloses,
  arcObstacleRects,
  computeNestingLevels,
  consecutivePhrasePairs,
  CurvePoint,
  DrawnArc,
  EnclosingArc,
  hasMixedStems,
  inflateRect,
  isCurveObscured,
  isInnerVoicePosition,
  ObstacleRect,
  oppositeSide,
  pickChordToneSide,
  pickCrossStaffSlurSide,
  pickSlurSide,
  pickStemSide,
  resolveEnclosingArc,
  resolveRectClearingBulgeHeight,
  segmentIntersectsRect,
  sliceConvexPolygon,
  slurAnchorKind,
  slurStaysAtHeads,
  SlurStem,
  untiltedStemEndY,
  voiceCurveSide,
} from '../rules/connectorPlacementRules';
import {
  type CrossStaffSlurShape,
  resolveCrossStaffSlurShape,
  type SlurObstacle,
} from '../rules/crossStaffSlurRules';
import {
  DoubleStemmedBeamEntry,
  DoubleStemmedBeamGroup,
  resolveDoubleStemmedBeamGroups,
} from '../rules/doubleStemmedBeamRules';
import {
  glissandoEndpoints,
  glissandoEndYs,
  type LinePoint,
  splitGlissandoAcrossRows,
} from '../rules/glissandoRules';
import { computeGraceFootprintWidth } from '../rules/graceRules';
import {
  matchTieStart,
  tiedInto,
  type TiePitch,
  tiePitchesMatch,
} from '../rules/tieRules';
import type {
  ArpeggioElementType,
  ChordElementType,
  ConnectorRole,
  NoteChordOrRestElementType,
  NoteElementType,
  NoteLikeElementType,
  NoteOrChordElementType,
  StaffElementBaseType,
} from '../types/elements';
import { BreathMark, GlissandoHint, VoiceNumber } from '../types/theory';
import {
  CHORD_TAGS,
  chordSelector,
  chordToneSelector,
  isChordNodeName,
  isNoteNodeName,
  isStaffNodeName,
  loneNoteSelector,
  MUSIC_ARPEGGIO,
  MUSIC_COMPOSITION,
  MUSIC_GUITAR_NOTE,
  MUSIC_MEASURE,
  MUSIC_REST,
  MUSIC_RHYTHM_LINE,
  MUSIC_VOICE,
  MUSIC_VOICE_NODE,
  NOTE_TAGS,
  STAFF_TAGS,
} from './consts';
import {
  ARPEGGIO_RUN_DIVIDED_TIE_GAP_HALF_PX,
  ARPEGGIO_RUN_TIE_OBSCURE_CLEARANCE_PX,
  ARPEGGIO_RUN_TIE_STUB_LENGTH_PX,
  AUGMENTATION_DOT_SPACING_GAP_PX,
  GLISSANDO_GAP_PX,
  GLISSANDO_INK_CLEARANCE_PX,
  LAISSEZ_VIBRER_CURVE_LENGTH_PX,
  SLUR_ARTICULATION_CLEARANCE_PX,
  SLUR_BEAM_SLICE_WIDTH_PX,
  SLUR_BESIDE_STEM_GAP_PX,
  SLUR_BESIDE_STEM_INSET_PX,
  SLUR_BEYOND_BEAM_CLEARANCE_PX,
  SLUR_MAX_EXTRA_BULGE_PX,
  SLUR_NESTED_CLEARANCE_PX,
  SLUR_NOTE_CLEARANCE_PX,
  SLUR_NOTEHEAD_OFFSET_PX,
  SLUR_OBSTACLE_CLEARANCE_PX,
  SLUR_STEM_END_CLEARANCE_PX,
  TIE_BESIDE_HEAD_GAP_PX,
  TIE_NOTEHEAD_OFFSET_PX,
  TRILL_WRITTEN_NOTE_GAP_PX,
} from './notationDimensions';
import {
  parseGlissandoHint,
  parseGlissandoShape,
  parseSlurStyle,
  parseTieStyle,
  parseTieValue,
} from './parsers';
import {
  BULGE_STEP_PX,
  computeWrittenTrillNoteWidth,
  createCurveSvg,
  createGlissandoLineSvg,
  createOpenTieSvg,
  CurveBulge,
  DEFAULT_BULGE_HEIGHT,
  setCurveDotted,
} from './svgCreator';
import {
  computeYHeadOffset,
  NOTE_HEAD_RADIUS_PX,
  NOTE_HEAD_Y_OFFSET_CORRECTION,
  NOTE_SVG_WIDTH,
  noteHeadCenterShiftPx,
  noteSizeScale,
} from './svgCreator/note';

export type ConnectorKind =
  | 'tie'
  | 'slur'
  | 'hammer-on'
  | 'pull-off'
  | 'slide'
  | 'glissando';

const CONNECTOR_ATTRS: Record<ConnectorKind, string> = {
  tie: 'tie',
  slur: 'slur',
  'hammer-on': 'hammer-on',
  'pull-off': 'pull-off',
  slide: 'slide',
  glissando: 'glissando',
};

const CONNECTOR_LABELS: Partial<Record<ConnectorKind, string>> = {
  'hammer-on': 'H',
  'pull-off': 'P',
};

// Text shown near a glissando line when its start element sets
// `glissando-hint`.
export const GLISSANDO_HINT_LABELS: Record<GlissandoHint, string> = {
  'white-key': 'white-note gliss.',
  'black-key': 'black-note gliss.',
  gliss: 'gliss.',
};

// Row-split tolerance (px). Matches the pattern in measure.ts's #updateConnectorVisibility.
export const ROW_TOLERANCE_PX = 5;

type ConnectorEndpoint = {
  kind: ConnectorKind;
  role: ConnectorRole;
  note: NoteLikeElementType;
  id: string | null;
  forId: string | null;
  startIndex: number;
};

type IndexedPair = ConnectorPair & { startIndex: number; endIndex: number };

export type ConnectorPair = {
  kind: ConnectorKind;
  start: NoteLikeElementType;
  end: NoteLikeElementType;
  nestingLevel: number;
  // Set for a synthesized `<music-arpeggio>` run→chord tie: `start` is the run
  // note, `end` is the target chord, anchored at tone `targetToneIndex`.
  // `runNotes` is the whole run (for divided-tie obstacle detection).
  arpeggioRun?: {
    targetToneIndex: number;
    runNotes: readonly NoteLikeElementType[];
  };
  // `tie="laissez-vibrer"` — an open-ended tie. `start === end`. For a chord,
  // `lvToneIndex` picks the tone.
  laissezVibrer?: boolean;
  lvToneIndex?: number;
  /** `l.v.` when the element sets `lv-label`. */
  label?: string;
  /** A tie or slur whose start element sets a dotted `tie-style` / `slur-style`. */
  dotted?: boolean;
  /** A `slur-group` segment. */
  phrase?: boolean;
};

export const collectNoteLikeElements = (
  root: ParentNode
): NoteLikeElementType[] => {
  const chordChildSelectors = Object.values(CONNECTOR_ATTRS)
    .map((attr) => chordToneSelector(`[${attr}]`))
    .join(', ');
  const selector = `${loneNoteSelector()}, ${MUSIC_GUITAR_NOTE}, ${CHORD_TAGS}, ${chordChildSelectors}`;
  // A staff hides the entries it doesn't draw (those past the end of the
  // bar), so a connector on one has nothing to anchor to.
  return Array.from(
    root.querySelectorAll<NoteLikeElementType>(selector)
  ).filter(
    (element) =>
      ((element.closest(CHORD_TAGS) as HTMLElement | null) ?? element).style
        .display !== 'none'
  );
};

// Resolves a note-like element's voice number from its nearest <music-voice>
// ancestor's sibling position (1st <music-voice> sibling = voice 1, 2nd =
// voice 2, 3rd = voice 3) — falls back to voice 1 when there is no
// <music-voice> ancestor at all (the ordinary single-voice case).
function resolveVoiceNumber(note: NoteLikeElementType): VoiceNumber {
  return (resolveVoicePosition(note).index + 1) as VoiceNumber;
}

/** A rhythm line pairs its connectors apart from the staff's voices. */
export type TrackKey = VoiceNumber | 'rhythm';

function resolveTrackKey(note: NoteLikeElementType): TrackKey {
  return note.closest(MUSIC_RHYTHM_LINE) !== null
    ? 'rhythm'
    : resolveVoiceNumber(note);
}

// A note's voice among its staff's, 0 of 0 outside any <music-voice>.
function resolveVoicePosition(note: NoteLikeElementType): {
  index: number;
  count: number;
} {
  const voiceElement = note.closest(MUSIC_VOICE);
  if (voiceElement === null || voiceElement.parentElement === null) {
    return { index: 0, count: 0 };
  }
  const siblingVoices = Array.from(voiceElement.parentElement.children).filter(
    (child) => child.nodeName === MUSIC_VOICE_NODE
  );
  return {
    index: Math.max(0, siblingVoices.indexOf(voiceElement)),
    count: siblingVoices.length,
  };
}

// Groups note-like elements by voice, so pairConnectors' LIFO fallback never
// pairs across interleaved voices. Partition, then pair each voice:
//   const byVoice = partitionByVoice(collectNoteLikeElements(root));
//   const pairs = [...byVoice.values()].flatMap((notes) => pairConnectors(notes));
export function partitionByVoice(
  notes: readonly NoteLikeElementType[]
): Map<TrackKey, NoteLikeElementType[]> {
  const result = new Map<TrackKey, NoteLikeElementType[]>();
  for (const note of notes) {
    const voiceNumber = resolveTrackKey(note);
    const bucket = result.get(voiceNumber);
    if (bucket) {
      bucket.push(note);
    } else {
      result.set(voiceNumber, [note]);
    }
  }
  return result;
}

// Synthesizes the run→chord ties of every `<music-arpeggio>` under `root`.
// These are not authored `tie` attributes, so `pairConnectors` never sees them;
// callers concat this with `pairConnectors(collectNoteLikeElements(root))`.
export const collectArpeggioTiePairs = (root: ParentNode): ConnectorPair[] => {
  const pairs: ConnectorPair[] = [];
  for (const element of Array.from(
    root.querySelectorAll(MUSIC_ARPEGGIO)
  ) as ArpeggioElementType[]) {
    const runNotes = element.runElements;
    const target = element.targetElement;
    if (runNotes.length === 0 || target === null) {
      continue;
    }
    const { pairings, warnings } = resolveArpeggioTiePairings(
      runNotes,
      target,
      element.unmatched
    );
    for (const warning of warnings) {
      console.warn(warning);
    }
    const lvLabel = element.lvLabel ? 'l.v.' : undefined;
    for (const pairing of pairings) {
      if (pairing.variant === 'laissez-vibrer') {
        pairs.push({
          kind: 'tie',
          start: pairing.runNote as unknown as NoteLikeElementType,
          end: pairing.runNote as unknown as NoteLikeElementType,
          nestingLevel: 0,
          laissezVibrer: true,
          label: lvLabel,
        });
        continue;
      }
      pairs.push({
        kind: 'tie',
        start: pairing.runNote as unknown as NoteLikeElementType,
        end: target as unknown as NoteLikeElementType,
        nestingLevel: 0,
        arpeggioRun: {
          targetToneIndex: pairing.targetToneIndex,
          runNotes: runNotes as unknown as readonly NoteLikeElementType[],
        },
      });
    }
  }
  return pairs;
};

// One ConnectorPair per consecutive pair of a slur-group, ordered by measure
// then rendered x (x restarts each system). A slur-group lets one note be both
// an end and a start, which `slur`'s single value can't.
export const collectPhraseSlurPairs = (root: ParentNode): ConnectorPair[] => {
  const selector = `${loneNoteSelector('[slur-group]')}, ${chordSelector(
    '[slur-group]'
  )}`;
  const elements = Array.from(
    root.querySelectorAll(selector)
  ) as NoteLikeElementType[];

  const groups = new Map<string, NoteLikeElementType[]>();
  for (const element of elements) {
    const groupId = element.getAttribute('slur-group');
    if (groupId === null) {
      continue;
    }
    const bucket = groups.get(groupId);
    if (bucket) {
      bucket.push(element);
    } else {
      groups.set(groupId, [element]);
    }
  }

  const measureIndex = new Map(
    Array.from(root.querySelectorAll(MUSIC_MEASURE)).map((measure, index) => [
      measure,
      index,
    ])
  );
  const pairs: ConnectorPair[] = [];
  for (const [groupId, members] of groups) {
    if (members.length < 2) {
      console.warn(
        `[connectorsBuilder] slur-group "${groupId}" has only one member; nothing to connect`
      );
      continue;
    }
    const ordered = consecutivePhrasePairs(
      members.map((member) => {
        const measure = member.closest(MUSIC_MEASURE);
        return {
          item: member,
          measureIndex: (measure && measureIndex.get(measure)) ?? 0,
          x: member.getBoundingClientRect().left,
        };
      })
    );
    for (const [start, end] of ordered) {
      pairs.push({
        kind: 'slur',
        start,
        end,
        nestingLevel: 0,
        dotted: isDottedSlur(start),
        phrase: true,
      });
    }
  }
  return pairs;
};

// Every connector pair under `root`: authored ties, slurs and glissandi paired
// per voice, synthesized arpeggio ties, and slur-group phrases. Whichever
// level draws the connectors calls this, and it warns about a breath mark
// a slur carries on past.
export const collectConnectorPairs = (
  root: ParentNode
): { noteLikeElements: NoteLikeElementType[]; pairs: ConnectorPair[] } => {
  const noteLikeElements = collectNoteLikeElements(root);
  const byVoice = partitionByVoice(noteLikeElements);
  const pairs = [
    ...[...byVoice.values()].flatMap((notes) => pairConnectors(notes)),
    ...collectArpeggioTiePairs(root),
    ...collectPhraseSlurPairs(root),
  ];
  nestPhraseSlurs(pairs);
  warnBreathMarksInsideSlurs(byVoice, pairs);
  return { noteLikeElements, pairs };
};

const atOrBefore = (a: Element, b: Element): boolean =>
  a === b ||
  (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

// A `slur-group` segment on one staff is the outer slur over every ordinary
// slur there that starts and ends within it, ends shared, so it is drawn after
// them and keeps outside them.
function nestPhraseSlurs(pairs: readonly ConnectorPair[]): void {
  const slurs = pairs.filter((pair) => pair.kind === 'slur' && !pair.phrase);
  for (const pair of pairs) {
    if (!pair.phrase) {
      continue;
    }
    const start = stemSourceOf(pair.start);
    const end = stemSourceOf(pair.end);
    const staffIndex = staffIndexOf(start);
    if (staffIndexOf(end) !== staffIndex) {
      continue;
    }
    const levels = slurs
      .filter((slur) => {
        const slurStart = stemSourceOf(slur.start);
        const slurEnd = stemSourceOf(slur.end);
        return (
          staffIndexOf(slurStart) === staffIndex &&
          atOrBefore(start, slurStart) &&
          atOrBefore(slurEnd, end)
        );
      })
      .map((slur) => slur.nestingLevel);
    pair.nestingLevel = levels.length === 0 ? 0 : 1 + Math.max(...levels);
  }
}

const breathMarkOf = (note: NoteLikeElementType): BreathMark | null =>
  isChordNodeName(note.parentElement?.tagName ?? '')
    ? null
    : (note as { breathMark?: BreathMark | null }).breathMark ?? null;

// Each redraw re-checks; an element warns again only after it was fixed.
const breathInsideSlurWarned = new WeakSet<NoteLikeElementType>();

const warnBreathMarksInsideSlurs = (
  byVoice: ReadonlyMap<TrackKey, NoteLikeElementType[]>,
  pairs: readonly ConnectorPair[]
): void => {
  const slurs = pairs.filter((pair) => pair.kind === 'slur');
  for (const notes of byVoice.values()) {
    const indexOf = new Map(notes.map((note, index) => [note, index]));
    const spans = slurs.flatMap((pair) => {
      const startIndex = indexOf.get(pair.start);
      const endIndex = indexOf.get(pair.end);
      return startIndex === undefined || endIndex === undefined
        ? []
        : [{ startIndex, endIndex }];
    });
    const flagged = new Set(
      breathMarkIndicesInsideSlurs(
        notes.map((note) => breathMarkOf(note) !== null),
        spans
      ).map((index) => notes[index])
    );
    for (const note of notes) {
      if (!flagged.has(note)) {
        breathInsideSlurWarned.delete(note);
        continue;
      }
      if (!breathInsideSlurWarned.has(note)) {
        breathInsideSlurWarned.add(note);
        console.warn(
          '[connectorsBuilder] breath-mark under a slur: a slur is unbroken legato and a breath mark a break in the sound; end the slur on this note or drop the mark',
          note
        );
      }
    }
  }
};

const readRole = (
  element: HTMLElement,
  attribute: string
): ConnectorRole | null => {
  const raw = element.getAttribute(attribute);
  if (raw === 'start' || raw === 'end') {
    return raw;
  }
  return null;
};

const validateTiePitch = (
  start: NoteLikeElementType,
  end: NoteLikeElementType
): string | undefined => {
  // Only apply to classical music-note elements; guitar notes tie by string/fret
  // match rather than pitch, which we skip here (warning only helps classical).
  if (!isNoteNodeName(start.tagName) || !isNoteNodeName(end.tagName)) {
    return undefined;
  }
  // Unpitched notes tie by where they stand.
  const startPlacement = (start as NoteElementType).unpitched ?? null;
  const endPlacement = (end as NoteElementType).unpitched ?? null;
  if (
    startPlacement !== null &&
    startPlacement !== 'written' &&
    startPlacement === endPlacement
  ) {
    return undefined;
  }
  const startValue = (start as NoteElementType).note;
  const endValue = (end as NoteElementType).note;
  if (startValue && endValue && startValue !== endValue) {
    return `tie: start note "${startValue}" and end note "${endValue}" have different pitches`;
  }
  return undefined;
};

const tiePitchOf = (note: NoteLikeElementType): TiePitch | null => {
  if (note.tagName.toLowerCase() === MUSIC_GUITAR_NOTE) {
    const guitar = note as unknown as { string: number; fret: number | string };
    return { kind: 'fret', string: guitar.string, fret: guitar.fret };
  }
  if (!isNoteNodeName(note.tagName)) {
    return null;
  }
  const element = note as NoteElementType;
  const placement = element.unpitched ?? null;
  if (placement !== null && placement !== 'written') {
    return { kind: 'placement', placement };
  }
  return {
    kind: 'pitch',
    note: element.note,
    octave: element.octave ?? null,
    quarterTone: element.quarterTone ?? null,
  };
};

export const pairConnectors = (
  notes: readonly NoteLikeElementType[]
): ConnectorPair[] => {
  const indexedPairs: IndexedPair[] = [];
  const stacks: Record<ConnectorKind, ConnectorEndpoint[]> = {
    tie: [],
    slur: [],
    'hammer-on': [],
    'pull-off': [],
    slide: [],
    glissando: [],
  };

  const kinds = Object.keys(stacks) as ConnectorKind[];

  notes.forEach((note, noteIndex) => {
    for (const kind of kinds) {
      if (kind === 'tie') {
        const raw = note.getAttribute('tie');
        if (raw === 'laissez-vibrer' || raw === 'lv') {
          const label = (note as { lvLabel?: boolean }).lvLabel
            ? 'l.v.'
            : undefined;
          const isChord = isChordNodeName(note.tagName);
          const toneCount = isChord
            ? Math.max(
                1,
                ((note as ChordElementType).staffYCoordinates ?? []).length
              )
            : 1;
          for (let toneIndex = 0; toneIndex < toneCount; toneIndex++) {
            indexedPairs.push({
              kind: 'tie',
              start: note,
              end: note,
              nestingLevel: 0,
              startIndex: noteIndex,
              endIndex: noteIndex,
              laissezVibrer: true,
              lvToneIndex: isChord ? toneIndex : undefined,
              label,
              dotted: isDottedTie(note),
            });
          }
          continue;
        }
      }

      // A chain's middle note ends one tie and starts the next.
      const roles: ConnectorRole[] =
        kind === 'tie' && note.getAttribute('tie') === 'continue'
          ? ['end', 'start']
          : [readRole(note, CONNECTOR_ATTRS[kind])].filter(
              (role): role is ConnectorRole => role !== null
            );
      for (const role of roles) {
        if (role === 'start') {
          stacks[kind].push({
            kind,
            role,
            note,
            id: note.getAttribute('id'),
            forId: null,
            startIndex: noteIndex,
          });
          continue;
        }

        // role === 'end'
        const forId = note.getAttribute('for');
        const stack = stacks[kind];
        let startEntry: ConnectorEndpoint | undefined;

        if (forId) {
          const idx = stack.findIndex((entry) => entry.id === forId);
          if (idx >= 0) {
            startEntry = stack.splice(idx, 1)[0];
          } else {
            console.warn(
              `[connectorsBuilder] ${kind} end with for="${forId}" has no matching start; falling back to stack top`
            );
          }
        }

        if (!startEntry && kind === 'tie' && stack.length > 0) {
          const open = stack.map((entry) => tiePitchOf(entry.note));
          const end = tiePitchOf(note);
          const laterEnds = open.some((start) => tiePitchesMatch(start, end))
            ? []
            : notes
                .slice(noteIndex + 1)
                .filter((later) =>
                  tiedInto(parseTieValue(later.getAttribute('tie')))
                )
                .map(tiePitchOf);
          const index = matchTieStart(open, end, laterEnds);
          startEntry = stack.splice(index, 1)[0];
        }

        if (!startEntry) {
          startEntry = stack.pop();
        }

        if (!startEntry) {
          console.warn(
            `[connectorsBuilder] orphan ${kind} end (no matching start)`
          );
          continue;
        }

        const warning =
          kind === 'tie' ? validateTiePitch(startEntry.note, note) : undefined;
        if (warning) {
          console.warn(`[connectorsBuilder] ${warning}`);
        }

        const glissandoHint =
          kind === 'glissando'
            ? parseGlissandoHint(startEntry.note.getAttribute('glissando-hint'))
            : null;

        indexedPairs.push({
          kind,
          start: startEntry.note,
          end: note,
          nestingLevel: 0,
          startIndex: startEntry.startIndex,
          endIndex: noteIndex,
          label: glissandoHint
            ? GLISSANDO_HINT_LABELS[glissandoHint]
            : undefined,
          dotted:
            kind === 'tie'
              ? isDottedTie(startEntry.note)
              : kind === 'slur'
              ? isDottedSlur(startEntry.note)
              : undefined,
        });
      }
    }
  });

  for (const kind of kinds) {
    for (const leftover of stacks[kind]) {
      console.warn(
        `[connectorsBuilder] unbalanced ${kind} start (no matching end)`,
        leftover.note
      );
    }
  }

  const nestingLevels = computeNestingLevels(indexedPairs);
  return indexedPairs.map((pair, index) => ({
    kind: pair.kind,
    start: pair.start,
    end: pair.end,
    laissezVibrer: pair.laissezVibrer,
    lvToneIndex: pair.lvToneIndex,
    label: pair.label,
    nestingLevel: nestingLevels[index],
    dotted: pair.dotted,
  }));
};

const isDottedTie = (note: NoteLikeElementType): boolean =>
  parseTieStyle(note.getAttribute('tie-style')) === 'dotted';

const isDottedSlur = (note: NoteLikeElementType): boolean =>
  parseSlurStyle(note.getAttribute('slur-style')) === 'dotted';

type Anchor = {
  x: number;
  y: number;
  rowTop: number;
};

const getRowTop = (note: NoteLikeElementType, rootRect: DOMRect): number => {
  // A note's top shifts with pitch, so rows come from the containing
  // <music-measure> (what wraps), or the staff itself when standalone.
  const rowReference =
    (note.closest(MUSIC_MEASURE) as HTMLElement | null) ??
    (note.closest(STAFF_TAGS) as HTMLElement | null) ??
    note;
  return rowReference.getBoundingClientRect().top - rootRect.top;
};

// How far a note's head, or a chord's first, is centred right of an ellipse's
// place.
const headCenterShiftPx = (note: NoteLikeElementType): number => {
  if (isChordNodeName(note.tagName)) {
    const { duration, toneNoteheads, size } =
      note as unknown as ChordElementType;
    return noteHeadCenterShiftPx(
      duration,
      toneNoteheads?.[0],
      noteSizeScale(size ?? 'normal')
    );
  }
  if (!isNoteNodeName(note.tagName)) {
    return 0;
  }
  const { duration, size } = stemSourceOf(note) as unknown as NoteElementType;
  return noteHeadCenterShiftPx(
    duration,
    (note as unknown as NoteElementType).notehead,
    noteSizeScale(size ?? 'normal')
  );
};

const computeAnchorAtSpecificY = (
  note: NoteLikeElementType,
  rootRect: DOMRect,
  bulge: CurveBulge,
  staffY: number,
  noteheadOffsetPx: number
): Anchor => {
  const rect = note.getBoundingClientRect();
  const centerX =
    rect.left + rect.width / 2 + headCenterShiftPx(note) - rootRect.left;
  const edgeOffset = bulge === 'above' ? -noteheadOffsetPx : noteheadOffsetPx;
  return {
    x: centerX,
    y: rect.top - rootRect.top + staffY + edgeOffset,
    rowTop: getRowTop(note, rootRect),
  };
};

// `sideAware` places the anchor on `bulge`'s side of the notehead; otherwise
// a plain note or chord anchors opposite its stem (a tie or same-staff slur,
// whose side already is opposite the stem).
const computeAnchor = (
  note: NoteLikeElementType,
  rootRect: DOMRect,
  bulge: CurveBulge,
  noteheadOffsetPx: number,
  sideAware = false
): Anchor => {
  // Notes inside a chord have no layout box — anchor via parent chord geometry.
  if (
    isNoteNodeName(note.tagName) &&
    isChordNodeName(note.parentElement?.tagName ?? '')
  ) {
    const chord = note.parentElement as unknown as ChordElementType;
    const chordRect = chord.getBoundingClientRect();
    const chordNotes = Array.from(chord.querySelectorAll(NOTE_TAGS));
    const noteIndex = chordNotes.indexOf(note as unknown as Element);
    const yCoords = chord.staffYCoordinates;

    if (yCoords && noteIndex >= 0 && noteIndex < yCoords.length) {
      const edgeOffset =
        bulge === 'above' ? -noteheadOffsetPx : noteheadOffsetPx;
      return {
        x:
          chordRect.left +
          chordRect.width / 2 +
          headCenterShiftPx(note) -
          rootRect.left,
        y: chordRect.top - rootRect.top + yCoords[noteIndex] + edgeOffset,
        rowTop: getRowTop(chord as unknown as NoteLikeElementType, rootRect),
      };
    }
  }

  const rect = note.getBoundingClientRect();
  const centerX =
    rect.left + rect.width / 2 + headCenterShiftPx(note) - rootRect.left;

  // Guitar notes render their fret text at the top of the element box;
  // apply the notehead offset directly from rect.top so the curve clears the number.
  if (note.tagName.toLowerCase() === MUSIC_GUITAR_NOTE) {
    const edgeOffset = bulge === 'above' ? -noteheadOffsetPx : noteheadOffsetPx;
    return {
      x: centerX,
      y: rect.top - rootRect.top + edgeOffset,
      rowTop: getRowTop(note, rootRect),
    };
  }

  let y: number;
  if (isChordNodeName(note.tagName)) {
    const chordElement = note as ChordElementType;
    const yCoords = chordElement.staffYCoordinates;
    if (yCoords && yCoords.length > 0) {
      const noteheadY =
        bulge === 'above' ? Math.min(...yCoords) : Math.max(...yCoords);
      const offsetBelow = sideAware ? bulge === 'below' : chordElement.stemUp;
      const edgeOffset = offsetBelow ? noteheadOffsetPx : -noteheadOffsetPx;
      y = rect.top - rootRect.top + noteheadY + edgeOffset;
    } else {
      y =
        bulge === 'above'
          ? rect.top - rootRect.top
          : rect.bottom - rootRect.top;
    }
  } else {
    const noteEl = note as unknown as NoteElementType;
    // computeYHeadOffset includes NOTE_HEAD_Y_OFFSET_CORRECTION (+10), a CSS
    // positioning fudge that makes rect.top + noteheadY land on the staff line,
    // not the notehead pixel center. Subtract it to get the actual notehead
    // center within the SVG viewport before applying the edge offset.
    const noteheadCenterPx =
      computeYHeadOffset(noteEl.stemUp, noteEl.duration, noteEl.noFlags) -
      NOTE_HEAD_Y_OFFSET_CORRECTION;
    const offsetBelow = sideAware ? bulge === 'below' : noteEl.stemUp;
    const edgeOffset = offsetBelow ? noteheadOffsetPx : -noteheadOffsetPx;
    y = rect.top - rootRect.top + noteheadCenterPx + edgeOffset;
  }

  return {
    x: centerX,
    y,
    rowTop: getRowTop(note, rootRect),
  };
};

// A slur anchor at the stem end, pulled back SLUR_STEM_END_CLEARANCE_PX: for
// an inner-voice beam-group member, or where a double-stemmed beam hides the
// notehead anchor. Null without a stem.
const computeStemEndAnchor = (
  note: NoteLikeElementType,
  rootRect: DOMRect
): Anchor | null => {
  const stem = note.shadowRoot?.querySelector<SVGGraphicsElement>('.stem');
  if (!stem) {
    return null;
  }
  const rect = stem.getBoundingClientRect();
  const stemUp = (note as NoteElementType | ChordElementType).stemUp;
  const tipY = stemUp
    ? rect.top + SLUR_STEM_END_CLEARANCE_PX
    : rect.bottom - SLUR_STEM_END_CLEARANCE_PX;
  return {
    x: rect.left + rect.width / 2 - rootRect.left,
    y: tipY - rootRect.top,
    rowTop: getRowTop(note, rootRect),
  };
};

// A slur end beside an unbeamed stem that points to the slur's side, on the
// side the slur runs to and a little short of the stem's end. Null without a
// stem, or where the note's tail is in the way.
const computeBesideStemAnchor = (
  note: NoteLikeElementType,
  rootRect: DOMRect,
  isStart: boolean
): Anchor | null => {
  const { stemUp, noFlags } = note as NoteElementType | ChordElementType;
  const stem = note.shadowRoot?.querySelector<SVGGraphicsElement>('.stem');
  const tailInTheWay = isStart && note.shadowRoot?.querySelector('.flag');
  if (!stem || noFlags || tailInTheWay) {
    return null;
  }
  const rect = stem.getBoundingClientRect();
  return {
    x:
      (isStart
        ? rect.right + SLUR_BESIDE_STEM_GAP_PX
        : rect.left - SLUR_BESIDE_STEM_GAP_PX) - rootRect.left,
    y:
      (stemUp
        ? rect.top + SLUR_BESIDE_STEM_INSET_PX
        : rect.bottom - SLUR_BESIDE_STEM_INSET_PX) - rootRect.top,
    rowTop: getRowTop(note, rootRect),
  };
};

// A slur anchor past the stem tip, for a stem pointing toward
// the slur's side, so it clears the beam or flag. Null without a stem.
const computeBeyondBeamAnchor = (
  note: NoteLikeElementType,
  rootRect: DOMRect
): Anchor | null => {
  const stem = note.shadowRoot?.querySelector<SVGGraphicsElement>('.stem');
  if (!stem) {
    return null;
  }
  const rect = stem.getBoundingClientRect();
  const stemUp = (note as NoteElementType | ChordElementType).stemUp;
  const tipY = stemUp
    ? rect.top - SLUR_BEYOND_BEAM_CLEARANCE_PX
    : rect.bottom + SLUR_BEYOND_BEAM_CLEARANCE_PX;
  return {
    x: rect.left + rect.width / 2 - rootRect.left,
    y: tipY - rootRect.top,
    rowTop: getRowTop(note, rootRect),
  };
};

// Anchor on a specific tone of a chord, preferring the tone's real rendered
// notehead x (so second-interval / clustered chords with displaced heads tie
// correctly). Falls back to the chord bounding-box centre + staff Y when the
// chord's shadow DOM is not populated (jsdom / standalone-degraded).
const computeChordToneAnchor = (
  chord: NoteLikeElementType,
  toneIndex: number,
  rootRect: DOMRect,
  bulge: CurveBulge,
  noteheadOffsetPx: number
): Anchor => {
  const chordRect = chord.getBoundingClientRect();
  const edgeOffset = bulge === 'above' ? -noteheadOffsetPx : noteheadOffsetPx;
  const rowTop = getRowTop(chord, rootRect);

  const heads = chord.shadowRoot?.querySelectorAll<SVGGraphicsElement>(
    'svg.chord > svg .head'
  );
  const head = heads?.[toneIndex];
  if (head) {
    const rect = head.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2 - rootRect.left,
        y: rect.top + rect.height / 2 - rootRect.top + edgeOffset,
        rowTop,
      };
    }
  }

  const yCoords = (chord as ChordElementType).staffYCoordinates;
  if (yCoords && toneIndex >= 0 && toneIndex < yCoords.length) {
    return {
      x: chordRect.left + chordRect.width / 2 - rootRect.left,
      y: chordRect.top - rootRect.top + yCoords[toneIndex] + edgeOffset,
      rowTop,
    };
  }
  return {
    x: chordRect.left + chordRect.width / 2 - rootRect.left,
    y: chordRect.top - rootRect.top + edgeOffset,
    rowTop,
  };
};

const sameRow = (a: Anchor, b: Anchor): boolean =>
  Math.abs(a.rowTop - b.rowTop) <= ROW_TOLERANCE_PX;

const onDifferentStaves = (
  a: NoteLikeElementType,
  b: NoteLikeElementType
): boolean => {
  const staffA = a.closest(STAFF_TAGS);
  const staffB = b.closest(STAFF_TAGS);
  return staffA !== null && staffB !== null && staffA !== staffB;
};

// Notehead centre (root-rect space) of a note-like element, preferring the real
// rendered `.head` rect over the element's own (tall) layout box.
const noteheadCenter = (
  element: NoteLikeElementType,
  rootRect: DOMRect
): { x: number; y: number } => {
  const head = element.shadowRoot?.querySelector<SVGGraphicsElement>('.head');
  const rect = (head ?? element).getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2 - rootRect.left,
    y: rect.top + rect.height / 2 - rootRect.top,
  };
};

// Notehead centres (root-rect space) of a chord's tones other than `exceptIndex`.
const chordOtherToneCenters = (
  chord: NoteLikeElementType,
  exceptIndex: number,
  rootRect: DOMRect
): { x: number; y: number }[] => {
  const heads = chord.shadowRoot?.querySelectorAll<SVGGraphicsElement>(
    'svg.chord > svg .head'
  );
  if (!heads) {
    return [];
  }
  const centers: { x: number; y: number }[] = [];
  heads.forEach((head, index) => {
    if (index === exceptIndex) {
      return;
    }
    const rect = head.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      centers.push({
        x: rect.left + rect.width / 2 - rootRect.left,
        y: rect.top + rect.height / 2 - rootRect.top,
      });
    }
  });
  return centers;
};

// Nudges a tie's start past dots, a written trilling notehead and trill-finish
// notes, computed from their layout math since neither trill decoration can
// be measured from here. A written notehead deferred to the second tied note
// still nudges the first (a small overshoot).
const tieStartNudgePx = (note: NoteLikeElementType): number => {
  if (!isNoteNodeName(note.tagName) && !isChordNodeName(note.tagName)) {
    return 0;
  }
  const trillCapableNote = note as NoteElementType | ChordElementType;
  let nudge = 0;
  if (trillCapableNote.resolvedTrillPitch?.written === true) {
    // The anchor is the note's centre, but the written notehead starts
    // NOTE_SVG_WIDTH past its left edge.
    nudge +=
      NOTE_SVG_WIDTH / 2 +
      TRILL_WRITTEN_NOTE_GAP_PX +
      computeWrittenTrillNoteWidth(
        trillCapableNote.resolvedTrillPitch.accidental
      );
  }
  // Undefined on an entry not upgraded yet, as a chain's middle note can be.
  const trillFinish = trillCapableNote.trillFinish ?? null;
  if (trillFinish !== null && trillFinish.length > 0) {
    // Same correction; a lone finishing note's stem may reach a couple of px
    // further.
    nudge +=
      NOTE_SVG_WIDTH / 2 +
      computeGraceFootprintWidth(
        trillFinish,
        trillCapableNote.resolvedTrillFinishAccidentals,
        [],
        noteSizeScale(trillCapableNote.size ?? 'normal')
      );
  }
  // A tie from a dotted note starts after its dots; any trill decoration
  // above already starts after them too.
  const dotsRightEdge =
    (stemSourceOf(note) as NoteElementType | ChordElementType)
      .augmentationDotsRightEdgePx ?? null;
  if (dotsRightEdge !== null) {
    nudge =
      nudge > 0
        ? nudge + Math.max(0, dotsRightEdge - NOTE_SVG_WIDTH)
        : dotsRightEdge + AUGMENTATION_DOT_SPACING_GAP_PX - NOTE_SVG_WIDTH / 2;
  }
  return nudge;
};

// For notes inside a chord, stemUp is set on the chord element, not the note.
const stemSourceOf = (note: NoteLikeElementType): NoteLikeElementType =>
  isNoteNodeName(note.tagName) &&
  isChordNodeName(note.parentElement?.tagName ?? '')
    ? (note.parentElement as unknown as NoteLikeElementType)
    : note;

const shadowRects = (
  note: NoteLikeElementType,
  selector: string,
  rootRect: DOMRect
): ObstacleRect[] =>
  Array.from(
    note.shadowRoot?.querySelectorAll<SVGGraphicsElement>(selector) ?? []
  )
    .map((ink) => ink.getBoundingClientRect())
    .filter((rect) => rect.width > 0 || rect.height > 0)
    .map((rect) => toRootSpace(rect, rootRect));

// Root-space rects of an entry's articulation marks, signs and fingering, its
// grace notes' included; with `atHeads`, only the length marks under its
// signs. A fermata on top of the marks is never one: slurs pass under it.
const articulationRectsOf = (
  note: NoteLikeElementType,
  rootRect: DOMRect,
  atHeads = false
): ObstacleRect[] =>
  shadowRects(
    stemSourceOf(note),
    atHeads
      ? '.articulations'
      : '.articulations, .articulations-outside, .signs, .fingering, .fingering-ref',
    rootRect
  );

// Root-space rects of an entry's own heads and accidentals, with its stem and
// tail for a slur that passes on the stem side.
const noteInkRectsOf = (
  note: NoteLikeElementType,
  rootRect: DOMRect,
  includeStems: boolean
): ObstacleRect[] =>
  shadowRects(
    stemSourceOf(note),
    includeStems ? '.head, .accidental, .stem, .flag' : '.head, .accidental',
    rootRect
  );

// A slur encloses the marks on its own endpoints, or with `atHeads` only the
// length marks under its signs.
const clearOwnArticulations = (
  note: NoteLikeElementType,
  anchor: Anchor,
  side: CurveBulge,
  rootRect: DOMRect,
  atHeads = false
): Anchor => ({
  ...anchor,
  y: anchorYClearOfRects(
    anchor,
    side,
    articulationRectsOf(note, rootRect, atHeads),
    SLUR_ARTICULATION_CLEARANCE_PX
  ),
});

const hasSignsAbove = (note: NoteLikeElementType): boolean =>
  ((stemSourceOf(note) as unknown as NoteElementType).marks?.signs.length ??
    0) > 0;

const sameStaffElement = (pair: ConnectorPair): boolean =>
  stemSourceOf(pair.start).closest(STAFF_TAGS) ===
  stemSourceOf(pair.end).closest(STAFF_TAGS);

const SLUR_ENTRY_SELECTOR = `${loneNoteSelector()}, ${CHORD_TAGS}`;

// Notes and chords strictly between a slur's ends, on its staff (by position
// in each measure) and in its voice, across barlines when it crosses one.
// `entriesByRoot` caches each root's entries for one build.
const slurInteriorEntries = (
  pair: ConnectorPair,
  entriesByRoot: Map<Element, Element[]>
): Element[] => {
  const start = stemSourceOf(pair.start);
  const end = stemSourceOf(pair.end);
  const root =
    start.closest(MUSIC_COMPOSITION) ??
    start.closest(MUSIC_MEASURE) ??
    start.closest(STAFF_TAGS);
  if (root === null) {
    return [];
  }
  let entries = entriesByRoot.get(root);
  if (entries === undefined) {
    entries = Array.from(root.querySelectorAll(SLUR_ENTRY_SELECTOR));
    entriesByRoot.set(root, entries);
  }
  const startIndex = entries.indexOf(start);
  const endIndex = entries.indexOf(end);
  if (startIndex < 0 || endIndex < 0) {
    return [];
  }
  const staffIndex = staffIndexOf(start);
  const voice = resolveTrackKey(start);
  return entries
    .slice(Math.min(startIndex, endIndex) + 1, Math.max(startIndex, endIndex))
    .filter(
      (entry) =>
        staffIndexOf(entry) === staffIndex &&
        resolveTrackKey(entry as NoteLikeElementType) === voice
    );
};

// A staff is a separate element in every measure, so across a barline its
// position in the measure identifies it.
const crossesStaves = (pair: ConnectorPair): boolean => {
  if (!onDifferentStaves(pair.start, pair.end)) {
    return false;
  }
  const start = stemSourceOf(pair.start);
  const end = stemSourceOf(pair.end);
  return (
    start.closest(MUSIC_MEASURE) === end.closest(MUSIC_MEASURE) ||
    staffIndexOf(start) !== staffIndexOf(end)
  );
};

const slurStemOf = (entry: Element): SlurStem => {
  const { stemUp, noFlags } = entry as unknown as NoteElementType;
  return { stemUp: Boolean(stemUp), beamed: Boolean(noFlags) };
};

// Every note and chord a slur covers, its ends included.
const slurEntries = (
  pair: ConnectorPair,
  entriesByRoot: Map<Element, Element[]>
): Element[] => [
  stemSourceOf(pair.start),
  ...slurInteriorEntries(pair, entriesByRoot),
  stemSourceOf(pair.end),
];

const pickBulge = (note: NoteLikeElementType): CurveBulge =>
  pickStemSide({
    stemUp: Boolean(
      (stemSourceOf(note) as NoteElementType | ChordElementType).stemUp
    ),
    isGuitarNote: note.tagName.toLowerCase() === MUSIC_GUITAR_NOTE,
  });

const pickChordNoteBulge = (
  chord: NoteLikeElementType,
  yCoords: readonly number[],
  index: number,
  voiceSide: CurveBulge | null
): CurveBulge =>
  pickChordToneSide(yCoords, index, voiceSide ?? pickBulge(chord));

// A chord's tone tied on its own fans out from the chord's middle, as the
// chord's own ties do.
const tieBulgeOf = (
  note: NoteLikeElementType,
  voiceSide: CurveBulge | null
): CurveBulge => {
  const chord = stemSourceOf(note);
  const tone =
    chord === note
      ? -1
      : Array.from(chord.querySelectorAll(NOTE_TAGS)).indexOf(note);
  return tone < 0
    ? voiceSide ?? pickBulge(note)
    : pickChordNoteBulge(
        chord,
        (chord as unknown as ChordElementType).staffYCoordinates ?? [],
        tone,
        voiceSide
      );
};

// The side of a tie's or slur's voice, from whichever of its notes shares its
// staff with another voice (the rest of them may be in bars where it's alone).
// A double-stemmed member's stem follows its shared beam instead.
const voiceSideOf = (notes: readonly Element[]): CurveBulge | null => {
  for (const note of notes) {
    const source = stemSourceOf(note as NoteLikeElementType);
    if (source.hasAttribute('beam-group')) {
      return null;
    }
    const { index, count } = resolveVoicePosition(source);
    const { stemUp } = source as NoteElementType | ChordElementType;
    const side = voiceCurveSide(index, count, stemUp);
    if (side !== null) {
      return side;
    }
  }
  return null;
};

// A tie end beside its head, and beside its stem when that points to the tie's
// side.
const besideHead = (
  note: NoteLikeElementType,
  anchor: Anchor,
  side: CurveBulge,
  isStart: boolean,
  rootRect: DOMRect,
  toneIndex = 0
): Anchor => {
  const source = stemSourceOf(note);
  const stemInTheWay =
    (source as NoteElementType | ChordElementType).stemUp ===
    (side === 'above');
  const head = shadowRects(note, '.head', rootRect)[toneIndex];
  const ink = [
    head ?? {
      left: anchor.x - NOTE_HEAD_RADIUS_PX,
      right: anchor.x + NOTE_HEAD_RADIUS_PX,
    },
    ...(stemInTheWay ? shadowRects(source, '.stem', rootRect) : []),
  ];
  return {
    ...anchor,
    x: isStart
      ? Math.max(...ink.map(({ right }) => right)) + TIE_BESIDE_HEAD_GAP_PX
      : Math.min(...ink.map(({ left }) => left)) - TIE_BESIDE_HEAD_GAP_PX,
  };
};

// True when element is an inner voice of a double-stemmed group: on a staff
// with two or more <music-voice> children, and not voice 1 (the outer
// voice). Shared by measure.ts and composition.ts.
export function isInnerVoiceMember(
  element: NoteOrChordElementType,
  staff: StaffElementBaseType
): boolean {
  const voiceParent = element.closest(MUSIC_VOICE);
  if (!voiceParent) {
    return false;
  }
  const voiceSiblings = Array.from(staff.children).filter(
    (el) => el.nodeName === MUSIC_VOICE_NODE
  );
  return isInnerVoicePosition(
    voiceSiblings.indexOf(voiceParent),
    voiceSiblings.length
  );
}

// Resolves double-stemmed beam-group context for slur placement across one
// or more <music-measure> elements: a standalone measure passes itself, a
// composition passes all of its measures. Rects are converted into the
// caller's `rootRect` space.
export function resolveDoubleStemmedBeamConnectorContext(
  measureElements: readonly Element[],
  rootRect: DOMRect
): {
  beamRects: DOMRect[];
  elementToGroup: Map<NoteChordOrRestElementType, DoubleStemmedBeamGroup>;
  innerVoiceStemAnchorElements: Set<NoteLikeElementType>;
} {
  const beamRects: DOMRect[] = [];
  const elementToGroup = new Map<
    NoteChordOrRestElementType,
    DoubleStemmedBeamGroup
  >();
  const innerVoiceStemAnchorElements = new Set<NoteLikeElementType>();

  const elementSelector = `${loneNoteSelector(':defined')}, ${chordSelector(
    ':defined'
  )}, ${MUSIC_REST}:defined`;

  for (const measureElement of measureElements) {
    const staves = Array.from(measureElement.children).filter((el) =>
      isStaffNodeName(el.nodeName)
    ) as StaffElementBaseType[];
    const perStaffElements: NoteChordOrRestElementType[][] = staves.map(
      (staff) =>
        Array.from(
          staff.querySelectorAll(elementSelector)
        ) as NoteChordOrRestElementType[]
    );
    const entries: DoubleStemmedBeamEntry[] = perStaffElements.flatMap(
      (elements, staffIndex) =>
        elements.map((element, entryIndex) => ({
          staffIndex,
          entryIndex,
          beamGroup: element.beamGroup,
          nodeName: element.nodeName,
        }))
    );
    // #redrawDoubleStemmedBeams already logged the warnings this cycle.
    const { groups } = resolveDoubleStemmedBeamGroups(entries);

    for (const group of groups) {
      for (const member of group.members) {
        if (member.isRest) {
          continue;
        }
        const element = perStaffElements[member.staffIndex][member.entryIndex];
        elementToGroup.set(element, group);
        if (
          isInnerVoiceMember(
            element as NoteOrChordElementType,
            staves[member.staffIndex]
          )
        ) {
          innerVoiceStemAnchorElements.add(
            element as unknown as NoteLikeElementType
          );
        }
      }
    }

    const beamOverlay = measureElement.shadowRoot?.querySelector(
      '.double-stemmed-beams-overlay'
    );
    if (beamOverlay) {
      for (const polygon of Array.from(
        beamOverlay.querySelectorAll('.double-stemmed-beam')
      )) {
        const rect = polygon.getBoundingClientRect();
        beamRects.push(
          new DOMRect(
            rect.left - rootRect.left,
            rect.top - rootRect.top,
            rect.width,
            rect.height
          )
        );
      }
    }
  }

  return { beamRects, elementToGroup, innerVoiceStemAnchorElements };
}

export type SlurGroupStaves = {
  topStaffIndex: number;
  bottomStaffIndex: number;
};

// Slur pairs both of whose endpoints belong to the same resolved
// double-stemmed beam-group. Such a slur is placed over the group's two
// staves like any cross-staff slur, even when both endpoints sit on one
// staff, so the group's own majority decides its side. Keyed by the exact
// pair object the caller then passes to buildConnectorSvgs.
export function resolveSlurGroupPlacement(
  pairs: readonly ConnectorPair[],
  elementToGroup: ReadonlyMap<
    NoteChordOrRestElementType,
    DoubleStemmedBeamGroup
  >
): Map<ConnectorPair, SlurGroupStaves> {
  const groupSlurStaves = new Map<ConnectorPair, SlurGroupStaves>();
  for (const pair of pairs) {
    if (pair.kind !== 'slur') {
      continue;
    }
    const startGroup = elementToGroup.get(
      pair.start as unknown as NoteChordOrRestElementType
    );
    const endGroup = elementToGroup.get(
      pair.end as unknown as NoteChordOrRestElementType
    );
    if (startGroup && startGroup === endGroup) {
      groupSlurStaves.set(pair, {
        topStaffIndex: startGroup.topStaffIndex,
        bottomStaffIndex: startGroup.bottomStaffIndex,
      });
    }
  }
  return groupSlurStaves;
}

export type EntryGeometry = {
  element: Element;
  isRest: boolean;
  centerX: number;
  rowTop: number;
  staffIndex: number;
  glyphRects: ObstacleRect[];
};

// Everything a cross-staff slur must not touch, in root-rect space: each
// note/chord/rest's own rendered glyphs, plus every per-staff and
// double-stemmed beam (sliced so a sloped beam keeps its outline).
export type EntryObstacles = {
  entries: EntryGeometry[];
  beamSlices: PlacedRect[];
  // Marks a staff draws above its stave between entries (breath marks).
  decorationRects: PlacedRect[];
};

/** A rect on one staff of a row; a beam both staves share has none. */
export type PlacedRect = ObstacleRect & {
  staffIndex: number | null;
  rowTop: number;
};

const OBSTACLE_GLYPH_SELECTOR =
  'path, ellipse, line, rect, polygon, polyline, circle, text';

const toRootSpace = (rect: DOMRect, rootRect: DOMRect): ObstacleRect => ({
  left: rect.left - rootRect.left,
  top: rect.top - rootRect.top,
  right: rect.right - rootRect.left,
  bottom: rect.bottom - rootRect.top,
});

const collectGlyphRects = (
  element: Element,
  rootRect: DOMRect,
  excludeGlyphSelector: string | null
): ObstacleRect[] => {
  const shapes = Array.from(
    element.shadowRoot?.querySelectorAll<SVGGraphicsElement>(
      OBSTACLE_GLYPH_SELECTOR
    ) ?? []
  );
  const rects: ObstacleRect[] = [];
  for (const shape of shapes) {
    if (
      shape.classList.contains('head-hit-zone') ||
      (excludeGlyphSelector !== null && shape.matches(excludeGlyphSelector))
    ) {
      continue;
    }
    const rect = shape.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      continue;
    }
    rects.push(toRootSpace(rect, rootRect));
  }
  return rects;
};

const collectBeamSlices = (
  polygon: SVGGraphicsElement,
  rootRect: DOMRect
): ObstacleRect[] => {
  const points = (polygon as SVGPolygonElement).points;
  const matrix =
    typeof polygon.getScreenCTM === 'function' ? polygon.getScreenCTM() : null;
  if (!points || points.numberOfItems === 0 || matrix === null) {
    const rect = polygon.getBoundingClientRect();
    return rect.width === 0 && rect.height === 0
      ? []
      : [toRootSpace(rect, rootRect)];
  }
  const corners: CurvePoint[] = [];
  for (let i = 0; i < points.numberOfItems; i++) {
    const point = points.getItem(i);
    const screen = new DOMPoint(point.x, point.y).matrixTransform(matrix);
    corners.push({
      x: screen.x - rootRect.left,
      y: screen.y - rootRect.top,
    });
  }
  return sliceConvexPolygon(corners, SLUR_BEAM_SLICE_WIDTH_PX);
};

const staffIndexOf = (element: Element): number => {
  const staff = element.closest(STAFF_TAGS);
  const parent = staff?.parentElement;
  if (!staff || !parent) {
    return -1;
  }
  return Array.from(parent.children)
    .filter((child) => isStaffNodeName(child.nodeName))
    .indexOf(staff);
};

// Beams, and tuplet numbers and brackets, of every staff element `entries`
// are in: what a slur on the stem side also passes outside of.
const staffInkRectsOf = (
  entries: readonly Element[],
  rootRect: DOMRect
): { rect: ObstacleRect; rowTop: number; isTuplet: boolean }[] => {
  const staves = new Map<Element, Element>();
  for (const entry of entries) {
    const staff = entry.closest(STAFF_TAGS);
    if (staff !== null && !staves.has(staff)) {
      staves.set(staff, entry);
    }
  }
  return [...staves].flatMap(([staff, entry]) => {
    const rowTop = getRowTop(entry as NoteLikeElementType, rootRect);
    const all = (selector: string): SVGGraphicsElement[] =>
      Array.from(
        staff.shadowRoot?.querySelectorAll<SVGGraphicsElement>(selector) ?? []
      );
    const beams = all('.beam, .tremolo-beam').flatMap((beam) =>
      collectBeamSlices(beam, rootRect)
    );
    const tuplets = all('.tuplet-group > *')
      .map((part) => part.getBoundingClientRect())
      .filter((rect) => rect.width > 0 || rect.height > 0)
      .map((rect) => toRootSpace(rect, rootRect));
    return [
      ...beams.map((rect) => ({ rect, isTuplet: false })),
      ...tuplets.map((rect) => ({ rect, isTuplet: true })),
    ].map(({ rect, isTuplet }) => ({
      rect: inflateRect(rect, SLUR_NOTE_CLEARANCE_PX),
      rowTop,
      isTuplet,
    }));
  });
};

// `measureElements` are the measures whose double-stemmed beam overlays
// belong to this redraw (a <music-measure> is not its own descendant).
// `excludeGlyphSelector` leaves out glyphs a caller may cross, e.g. stems.
export const collectEntryObstacles = (
  root: ParentNode,
  rootRect: DOMRect,
  measureElements: readonly Element[],
  { excludeGlyphSelector = null }: { excludeGlyphSelector?: string | null } = {}
): EntryObstacles => {
  const selector = `${loneNoteSelector()}, ${CHORD_TAGS}, ${MUSIC_REST}:not([hidden])`;
  const entries: EntryGeometry[] = Array.from(
    root.querySelectorAll(selector)
  ).map((element) => {
    const rect = element.getBoundingClientRect();
    return {
      element,
      isRest: element.tagName.toLowerCase() === MUSIC_REST,
      centerX: rect.left + rect.width / 2 - rootRect.left,
      rowTop: getRowTop(element as NoteLikeElementType, rootRect),
      staffIndex: staffIndexOf(element),
      glyphRects: collectGlyphRects(element, rootRect, excludeGlyphSelector),
    };
  });

  const staves = Array.from(root.querySelectorAll(STAFF_TAGS));
  const beamsOf = (
    owner: Element,
    selector: string,
    staffIndex: number | null
  ): PlacedRect[] => {
    const rowTop = getRowTop(owner as NoteLikeElementType, rootRect);
    return Array.from(
      owner.shadowRoot?.querySelectorAll<SVGGraphicsElement>(selector) ?? []
    )
      .flatMap((polygon) => collectBeamSlices(polygon, rootRect))
      .map((rect) => ({ ...rect, staffIndex, rowTop }));
  };
  const beamSlices = [
    ...staves.flatMap((staff) =>
      beamsOf(staff, '.beam, .tremolo-beam', staffIndexOf(staff))
    ),
    ...measureElements.flatMap((measure) =>
      beamsOf(measure, '.double-stemmed-beam, .tremolo-beam', null)
    ),
  ];
  const decorationRects = staves.flatMap((staff) =>
    Array.from(
      staff.shadowRoot?.querySelectorAll<SVGGraphicsElement>('.breath-mark') ??
        []
    ).map((mark) => ({
      ...toRootSpace(mark.getBoundingClientRect(), rootRect),
      staffIndex: staffIndexOf(staff),
      rowTop: getRowTop(staff as NoteLikeElementType, rootRect),
    }))
  );

  return { entries, beamSlices, decorationRects };
};

// Every rendered stem under `root`, in root-rect space.
export const collectStemRects = (
  root: ParentNode,
  rootRect: DOMRect
): ObstacleRect[] =>
  Array.from(
    root.querySelectorAll(`${loneNoteSelector()}, ${CHORD_TAGS}`)
  ).flatMap((element) =>
    Array.from(element.shadowRoot?.querySelectorAll('.stem') ?? []).map(
      (stem) => toRootSpace(stem.getBoundingClientRect(), rootRect)
    )
  );

export type ConnectorsBuildOptions = {
  rootRect: DOMRect;
  // Where a connector that leaves its row starts again on the next row, given
  // its end element; it runs out to the root's right edge.
  rowLeftOf: (end: Element) => number;
  // Double-stemmed beam rects (root-relative), drawn before this runs. A
  // same-staff slur is pushed past them; cross-staff slurs use
  // `entryObstacles`.
  beamRects?: readonly DOMRect[];
  // Slur pairs placed over a double-stemmed beam-group's two staves — see
  // resolveSlurGroupPlacement.
  groupSlurStaves?: ReadonlyMap<ConnectorPair, SlurGroupStaves>;
  // Inner-voice double-stemmed-beam members (see isInnerVoiceMember): their
  // ordinary opposite-of-stem territory is occupied by another voice, so a
  // slur endpoint on one anchors at its stem end instead of its notehead.
  innerVoiceElements?: ReadonlySet<NoteLikeElementType>;
  // Glyph and beam geometry for cross-staff slur placement — see
  // collectEntryObstacles. Without it a cross-staff slur still picks its side
  // and anchors, but has nothing to steer around.
  entryObstacles?: EntryObstacles;
};

const centerXOf = (element: Element, rootRect: DOMRect): number => {
  const rect = element.getBoundingClientRect();
  return rect.left + rect.width / 2 - rootRect.left;
};

const countNotesPerStaffInSpan = (
  pair: ConnectorPair,
  staves: SlurGroupStaves,
  entries: readonly EntryGeometry[],
  rootRect: DOMRect
): { top: number; bottom: number } => {
  const startX = centerXOf(stemSourceOf(pair.start), rootRect);
  const endX = centerXOf(stemSourceOf(pair.end), rootRect);
  const minX = Math.min(startX, endX) - 1;
  const maxX = Math.max(startX, endX) + 1;
  const rowTop = getRowTop(pair.start, rootRect);
  let top = 0;
  let bottom = 0;
  for (const entry of entries) {
    if (
      entry.isRest ||
      entry.centerX < minX ||
      entry.centerX > maxX ||
      Math.abs(entry.rowTop - rowTop) > ROW_TOLERANCE_PX
    ) {
      continue;
    }
    if (entry.staffIndex === staves.topStaffIndex) {
      top++;
    } else if (entry.staffIndex === staves.bottomStaffIndex) {
      bottom++;
    }
  }
  return { top, bottom };
};

// A slur spanning two staves (or a double-stemmed beam-group's two staves),
// placed by the rules in rules/connectorPlacementRules.ts: the majority
// staff's side (above on an even split), both anchors on that side, and the
// shape rules/crossStaffSlurRules.ts gives — switching to the other side only
// when the preferred one would touch an entry and the other keeps clearer.
const buildCrossStaffSlurSvgs = (
  pair: ConnectorPair,
  staves: SlurGroupStaves,
  options: ConnectorsBuildOptions
): SVGGElement[] => {
  const { rootRect, rowLeftOf, innerVoiceElements, entryObstacles } = options;
  const rowRight = rootRect.width;
  const entries = entryObstacles?.entries ?? [];
  const counts = countNotesPerStaffInSpan(pair, staves, entries, rootRect);
  const preferredSide = pickCrossStaffSlurSide(counts.top, counts.bottom);

  const endpointOwners = new Set<Element>([
    stemSourceOf(pair.start),
    stemSourceOf(pair.end),
  ]);
  const rowTop = getRowTop(pair.start, rootRect);
  const isOnRow = (item: { rowTop: number }): boolean =>
    Math.abs(item.rowTop - rowTop) <= ROW_TOLERANCE_PX;
  const obstacles: SlurObstacle[] = [
    ...entries
      .filter((entry) => !endpointOwners.has(entry.element) && isOnRow(entry))
      .flatMap(({ glyphRects, centerX, staffIndex }) =>
        glyphRects.map((rect) => ({ rect, columnX: centerX, staffIndex }))
      ),
    ...[
      ...(entryObstacles?.beamSlices ?? []),
      ...(entryObstacles?.decorationRects ?? []),
    ]
      .filter(isOnRow)
      .map((rect) => ({ rect, columnX: null, staffIndex: rect.staffIndex })),
  ];

  const anchorFor = (note: NoteLikeElementType, side: CurveBulge): Anchor => {
    const stemSource = stemSourceOf(note);
    const kind = slurAnchorKind({
      stemUp: Boolean(
        (stemSource as NoteElementType | ChordElementType).stemUp
      ),
      side,
      isInnerVoice: innerVoiceElements?.has(note) ?? false,
      hasStem: Boolean(stemSource.shadowRoot?.querySelector('.stem')),
    });
    const notehead = () =>
      computeAnchor(note, rootRect, side, SLUR_NOTEHEAD_OFFSET_PX, true);
    const anchor =
      kind === 'stem-end'
        ? computeStemEndAnchor(stemSource, rootRect) ?? notehead()
        : kind === 'beyond-stem'
        ? computeBeyondBeamAnchor(stemSource, rootRect) ?? notehead()
        : notehead();
    return clearOwnArticulations(note, anchor, side, rootRect);
  };

  let chosen: {
    side: CurveBulge;
    start: Anchor;
    end: Anchor;
    shape: CrossStaffSlurShape;
  } | null = null;
  for (const side of [preferredSide, oppositeSide(preferredSide)]) {
    const start = anchorFor(pair.start, side);
    const end = anchorFor(pair.end, side);
    if (!sameRow(start, end)) {
      return [
        createCurveSvg({
          from: { x: start.x, y: start.y },
          to: { x: rowRight, y: start.y },
          bulge: side,
        }),
        createCurveSvg({
          from: { x: rowLeftOf(pair.end), y: end.y },
          to: { x: end.x, y: end.y },
          bulge: side,
        }),
      ];
    }
    const shape = resolveCrossStaffSlurShape(
      { x: start.x, y: start.y, staffIndex: staffIndexOf(pair.start) },
      { x: end.x, y: end.y, staffIndex: staffIndexOf(pair.end) },
      side,
      obstacles
    );
    if (chosen === null || shape.overlap < chosen.shape.overlap) {
      chosen = { side, start, end, shape };
    }
    if (shape.overlap <= SLUR_OBSTACLE_CLEARANCE_PX) {
      break;
    }
  }
  if (chosen === null) {
    return [];
  }
  return [
    createCurveSvg({
      from: { x: chosen.start.x, y: chosen.start.y },
      to: { x: chosen.end.x, y: chosen.end.y },
      bulge: chosen.side,
      controlHeights: chosen.shape.controlHeights,
    }),
  ];
};

type GlissandoEnd = {
  headY: number;
  headLeft: number;
  headRight: number;
  /** The head's staff Y, or null outside a staff. */
  staffY: number | null;
  rowTop: number;
};

// Every head a glissando may start or end at: the tone it is authored on, or
// all of a chord's. A head that isn't drawn yet is placed by its note's box.
const glissandoHeads = (
  note: NoteLikeElementType,
  rootRect: DOMRect
): GlissandoEnd[] => {
  const source = stemSourceOf(note);
  const rowTop = getRowTop(source, rootRect);
  const isChord = isChordNodeName(source.tagName);
  const staffYs = isChord
    ? (source as ChordElementType).staffYCoordinates ?? []
    : [(source as NoteElementType).staffY];
  const heads = Array.from(
    source.shadowRoot?.querySelectorAll<SVGGraphicsElement>('.head') ?? []
  )
    .map((head) => head.getBoundingClientRect())
    .map((rect, tone): GlissandoEnd | null =>
      rect.width === 0 && rect.height === 0
        ? null
        : {
            headY: (rect.top + rect.bottom) / 2 - rootRect.top,
            headLeft: rect.left - rootRect.left,
            headRight: rect.right - rootRect.left,
            staffY: staffYs[tone] ?? null,
            rowTop,
          }
    );
  const toneIndex =
    note === source
      ? null
      : Array.from(source.querySelectorAll(NOTE_TAGS)).indexOf(note);
  const drawn = (
    toneIndex === null ? heads : heads.slice(toneIndex, toneIndex + 1)
  ).filter((head): head is GlissandoEnd => head !== null);
  if (drawn.length > 0) {
    return drawn;
  }
  const center = computeAnchor(note, rootRect, 'above', 0);
  return [
    {
      headY: center.y,
      headLeft: center.x - NOTE_HEAD_RADIUS_PX,
      headRight: center.x + NOTE_HEAD_RADIUS_PX,
      staffY: staffYs[toneIndex ?? 0] ?? null,
      rowTop,
    },
  ];
};

const meanHeadY = (heads: readonly GlissandoEnd[]): number =>
  heads.reduce((sum, { headY }) => sum + headY, 0) / heads.length;

const outerHead = (
  heads: readonly GlissandoEnd[],
  top: boolean
): GlissandoEnd =>
  heads.reduce((outer, head) =>
    (top ? head.headY < outer.headY : head.headY > outer.headY) ? head : outer
  );

// The right edge of what a glissando always starts after: its head, its note's
// dots, and a trill's written note or finishing notes.
const glissandoStartRight = (
  note: NoteLikeElementType,
  head: GlissandoEnd,
  rootRect: DOMRect
): number => {
  const source = stemSourceOf(note) as NoteElementType | ChordElementType;
  const { resolvedTrillPitch } = source;
  const writtenTrillRight = resolvedTrillPitch?.written
    ? source.getBoundingClientRect().left -
      rootRect.left +
      Math.max(NOTE_SVG_WIDTH, source.augmentationDotsRightEdgePx ?? 0) +
      TRILL_WRITTEN_NOTE_GAP_PX +
      computeWrittenTrillNoteWidth(resolvedTrillPitch.accidental)
    : -Infinity;
  return Math.max(
    head.headRight,
    writtenTrillRight,
    ...shadowRects(
      source,
      '.augmentation-dot, .trill-finish-notes',
      rootRect
    ).map(({ right }) => right)
  );
};

// The glyphs a glissando line stops short of when it would cross them.
const GLISSANDO_IGNORED_GLYPHS =
  '.head, .augmentation-dot, .ledger-line, .grace-ledger-line';

/**
 * A glissando's line beside its heads, clear of both notes' dots, accidentals
 * and ornaments; two lines of one slope over a system break.
 */
const buildGlissandoSvgs = (
  pair: ConnectorPair,
  { rootRect, rowLeftOf }: ConnectorsBuildOptions
): SVGGElement[] => {
  const startHeads = glissandoHeads(pair.start, rootRect);
  const endHeads = glissandoHeads(pair.end, rootRect);
  const acrossStaves = crossesStaves(pair);
  const acrossRows =
    Math.abs(startHeads[0].rowTop - endHeads[0].rowTop) > ROW_TOLERANCE_PX;
  // Across a system break only stave positions compare.
  const heightsOf = (heads: readonly GlissandoEnd[]): number =>
    acrossRows
      ? heads.reduce((sum, { staffY }) => sum + (staffY ?? 0), 0) / heads.length
      : meanHeadY(heads);
  const rises = heightsOf(endHeads) <= heightsOf(startHeads);
  const start = outerHead(startHeads, rises);
  const end = outerHead(endHeads, !rises);

  const shape = parseGlissandoShape(pair.start.getAttribute('glissando-shape'));
  const startSource = stemSourceOf(pair.start);
  const endSource = stemSourceOf(pair.end);
  const dotYs = shadowRects(startSource, '.augmentation-dot', rootRect).map(
    ({ top, bottom }) => (top + bottom) / 2
  );
  const startDotY = dotYs.reduce<number | null>(
    (nearest, y) =>
      nearest === null ||
      Math.abs(y - start.headY) < Math.abs(nearest - start.headY)
        ? y
        : nearest,
    null
  );
  // Over a system break heights are measured from the start's row: the end
  // head goes where its stave position would be there.
  const endHeadY =
    acrossRows && start.staffY !== null && end.staffY !== null
      ? start.headY + (end.staffY - start.staffY)
      : end.headY;
  const heights = {
    startHeadY: start.headY,
    endHeadY,
    startDotY,
    startOnLine: start.staffY !== null && isOnStaffLine(start.staffY),
    endOnLine: end.staffY !== null && isOnStaffLine(end.staffY),
    shape,
  };
  const { fromY, toY } = glissandoEndYs(heights);

  const rowRight = rootRect.width;
  const rowLeft = acrossRows ? rowLeftOf(pair.end) : 0;
  const endDropY = end.headY - endHeadY;
  // Where the line runs, one segment a row, for the ink at its ends so far.
  const segmentsFor = (
    startRight: number,
    endLeft: number
  ): { from: LinePoint; to: LinePoint }[] | null => {
    if (!acrossRows) {
      const line = glissandoEndpoints({
        ...heights,
        startInkRight: startRight,
        endInkLeft: endLeft,
      });
      return line === null ? null : [line];
    }
    const fromX = startRight + GLISSANDO_GAP_PX;
    const toX = endLeft - GLISSANDO_GAP_PX;
    const firstLength = Math.max(0, rowRight - fromX);
    const secondLength = Math.max(0, toX - rowLeft);
    const { breakRelY } = splitGlissandoAcrossRows({
      fromRelY: fromY,
      toRelY: toY,
      firstLength,
      secondLength,
    });
    return [
      {
        from: { x: fromX, y: fromY },
        to: { x: rowRight, y: acrossStaves ? fromY : breakRelY },
      },
      {
        from: {
          x: rowLeft,
          y: (acrossStaves ? toY : breakRelY) + endDropY,
        },
        to: { x: toX, y: toY + endDropY },
      },
    ].filter(({ from, to }) => to.x > from.x);
  };

  let startRight = glissandoStartRight(pair.start, start, rootRect);
  let endLeft = Math.min(
    end.headLeft,
    ...shadowRects(endSource, '.grace-notes', rootRect).map(({ left }) => left)
  );
  const inkOf = (source: NoteLikeElementType): ObstacleRect[] =>
    collectGlyphRects(source, rootRect, GLISSANDO_IGNORED_GLYPHS).map(
      ({ left, right, top, bottom }) => ({
        left,
        right,
        top: top - GLISSANDO_INK_CLEARANCE_PX,
        bottom: bottom + GLISSANDO_INK_CLEARANCE_PX,
      })
    );
  const startInk = inkOf(startSource);
  const endInk = inkOf(endSource);
  let segments = segmentsFor(startRight, endLeft);
  // Moving an end changes the slope, and so what the line crosses: repeat until
  // it crosses nothing.
  for (let moved = true; moved && segments !== null && segments.length > 0; ) {
    const [first] = segments;
    const last = segments[segments.length - 1];
    const blockedAfter = startInk
      .filter(
        (rect) =>
          rect.right > first.from.x &&
          segmentIntersectsRect(first.from, first.to, rect)
      )
      .map(({ right }) => right);
    const blockedBefore = endInk
      .filter(
        (rect) =>
          rect.left < last.to.x &&
          segmentIntersectsRect(last.from, last.to, rect)
      )
      .map(({ left }) => left);
    const nextRight = Math.max(startRight, ...blockedAfter);
    const nextLeft = Math.min(endLeft, ...blockedBefore);
    moved = nextRight !== startRight || nextLeft !== endLeft;
    startRight = nextRight;
    endLeft = nextLeft;
    segments = segmentsFor(startRight, endLeft);
  }
  if (segments === null) {
    if (!warnedGlissandoStarts.has(pair.start)) {
      warnedGlissandoStarts.add(pair.start);
      console.warn(
        '[connectorsBuilder] no room between these notes for their glissando line; not drawing it',
        pair.start
      );
    }
    return [];
  }
  warnedGlissandoStarts.delete(pair.start);

  // A dip belongs to the start's own bar.
  const startBar = startSource.closest(MUSIC_MEASURE);
  const barRight =
    startBar !== null && startBar !== endSource.closest(MUSIC_MEASURE)
      ? startBar.getBoundingClientRect().right - rootRect.left
      : Infinity;
  return segments.map(({ from, to }, i) =>
    createGlissandoLineSvg({
      from,
      to,
      shape: i > 0 && shape === 'dip' ? 'straight' : shape,
      dipCenterX: (from.x + Math.min(to.x, barRight)) / 2,
      label: i === 0 ? pair.label : undefined,
    })
  );
};

// Starts already warned about, until they draw again.
const warnedGlissandoStarts = new WeakSet<NoteLikeElementType>();

const MAX_BEAM_AVOIDANCE_STEPS = 6;

// A same-staff slur already drawn, which a slur enclosing it stays outside.
type DrawnSlur = {
  arc: DrawnArc;
  staffIndex: number;
  rowTop: number;
  /** Every note and chord it covers. */
  entries: readonly Element[];
  /** The notes this arc's own ends sit on; null where it runs to a row edge. */
  startNote: Element | null;
  endNote: Element | null;
};

export const buildConnectorSvgs = (
  pairs: readonly ConnectorPair[],
  options: ConnectorsBuildOptions
): SVGGElement[] => {
  const {
    rootRect,
    rowLeftOf,
    beamRects = [],
    groupSlurStaves,
    innerVoiceElements,
  } = options;
  const rowRight = rootRect.width;
  const elements: SVGGElement[] = [];
  const entriesByRoot = new Map<Element, Element[]>();
  const drawnSlurs: DrawnSlur[] = [];
  // A dotted tie is styled once its curves are built: each branch below ends
  // its pair with `continue`, so the previous pair's curves are styled at the
  // top of the next iteration and the last pair's after the loop.
  let dottedPairStart: number | null = null;
  const styleDottedPair = (): void => {
    if (dottedPairStart !== null) {
      elements.slice(dottedPairStart).forEach(setCurveDotted);
    }
  };

  // Nested slurs are drawn first, so each enclosing slur can stay outside them.
  const orderedPairs = [...pairs].sort(
    (a, b) => a.nestingLevel - b.nestingLevel
  );
  for (const pair of orderedPairs) {
    styleDottedPair();
    dottedPairStart = pair.dotted ? elements.length : null;
    if (pair.kind === 'glissando') {
      elements.push(...buildGlissandoSvgs(pair, options));
      continue;
    }
    if (pair.kind === 'slur') {
      const groupStaves = groupSlurStaves?.get(pair);
      if (groupStaves) {
        elements.push(...buildCrossStaffSlurSvgs(pair, groupStaves, options));
        continue;
      }
      if (crossesStaves(pair)) {
        const startStaffIndex = staffIndexOf(pair.start);
        const endStaffIndex = staffIndexOf(pair.end);
        elements.push(
          ...buildCrossStaffSlurSvgs(
            pair,
            {
              topStaffIndex: Math.min(startStaffIndex, endStaffIndex),
              bottomStaffIndex: Math.max(startStaffIndex, endStaffIndex),
            },
            options
          )
        );
        continue;
      }
    }

    // An inner-voice member's stem follows its double-stemmed beam, so it says
    // nothing about the slur's side.
    const isStaffSlur =
      pair.kind === 'slur' &&
      pair.start.tagName.toLowerCase() !== MUSIC_GUITAR_NOTE &&
      ![pair.start, pair.end].some((note) => innerVoiceElements?.has(note));
    const covered = isStaffSlur ? slurEntries(pair, entriesByRoot) : [];
    const coveredStems = covered.map(slurStemOf);
    const voiceSide =
      isStaffSlur || pair.kind === 'tie'
        ? voiceSideOf(isStaffSlur ? covered : [pair.start, pair.end])
        : null;
    // A slur that may have stems on its own side.
    const passesStems =
      isStaffSlur &&
      (voiceSide === null
        ? hasMixedStems(coveredStems)
        : coveredStems.some(
            ({ stemUp }) => stemUp === (voiceSide === 'above')
          ));
    const startBulge = isStaffSlur
      ? pickSlurSide(
          coveredStems,
          drawnSlurs.some(
            ({ arc, entries }) =>
              arc.side === 'below' &&
              entries.every((entry) => covered.includes(entry))
          ),
          voiceSide
        )
      : pair.kind === 'tie'
      ? tieBulgeOf(pair.start, voiceSide)
      : voiceSide ?? pickBulge(pair.start);
    const endBulge =
      pair.kind !== 'tie' || stemSourceOf(pair.start) !== pair.start
        ? startBulge
        : tieBulgeOf(pair.end, voiceSide);
    const style = pair.kind === 'slide' ? 'straight' : 'smooth';
    const label = CONNECTOR_LABELS[pair.kind];
    const atHeads =
      isStaffSlur &&
      !pair.phrase &&
      sameStaffElement(pair) &&
      slurStaysAtHeads({
        entriesBetween: covered.length - 2,
        signsAbove: hasSignsAbove(pair.start) || hasSignsAbove(pair.end),
        side: startBulge,
        passesStems,
      });

    // Laissez-vibrer: an open-ended tie curving forward off the notehead.
    if (pair.laissezVibrer) {
      const isChord = isChordNodeName(pair.start.tagName);
      const coords =
        (pair.start as unknown as ChordElementType).staffYCoordinates ?? [];
      const lvBulge =
        isChord && coords.length > 1 && pair.lvToneIndex !== undefined
          ? pickChordNoteBulge(pair.start, coords, pair.lvToneIndex, voiceSide)
          : startBulge;
      const anchor =
        isChord && pair.lvToneIndex !== undefined
          ? computeChordToneAnchor(
              pair.start,
              pair.lvToneIndex,
              rootRect,
              lvBulge,
              TIE_NOTEHEAD_OFFSET_PX
            )
          : computeAnchor(
              pair.start,
              rootRect,
              lvBulge,
              TIE_NOTEHEAD_OFFSET_PX,
              voiceSide !== null
            );
      elements.push(
        createOpenTieSvg({
          anchor: { x: anchor.x, y: anchor.y },
          direction: 1,
          length: LAISSEZ_VIBRER_CURVE_LENGTH_PX,
          bulge: lvBulge,
          label: pair.label,
        })
      );
      continue;
    }

    // Synthesized `<music-arpeggio>` run→chord tie: run note (real box) to one
    // tone of the target chord, fanned outward by tone position.
    if (pair.arpeggioRun) {
      const toneIndex = pair.arpeggioRun.targetToneIndex;
      const endCoords =
        (pair.end as unknown as ChordElementType).staffYCoordinates ?? [];
      const toneBulge =
        endCoords.length > 1
          ? pickChordNoteBulge(pair.end, endCoords, toneIndex, voiceSide)
          : startBulge;
      const startAnchors = [true, false].map((sideAware) =>
        computeAnchor(
          pair.start,
          rootRect,
          toneBulge,
          TIE_NOTEHEAD_OFFSET_PX,
          sideAware
        )
      );
      const endAnchor = computeChordToneAnchor(
        pair.end,
        toneIndex,
        rootRect,
        toneBulge,
        TIE_NOTEHEAD_OFFSET_PX
      );
      // A `<music-arpeggio>` group is one gesture at a single x position, so its
      // ties never span a system break — always one curve (or two stubs).
      const obstacles = [
        ...chordOtherToneCenters(pair.end, toneIndex, rootRect),
        ...pair.arpeggioRun.runNotes
          .filter((runNote) => runNote !== pair.start)
          .map((runNote) => noteheadCenter(runNote, rootRect)),
      ];

      // From the tie's side of the head, else from the far side where only
      // that keeps the tie whole.
      const unobscured = startAnchors.find(
        (anchor) =>
          !isCurveObscured(
            anchor,
            endAnchor,
            toneBulge,
            DEFAULT_BULGE_HEIGHT,
            obstacles,
            ARPEGGIO_RUN_TIE_OBSCURE_CLEARANCE_PX
          )
      );
      const startAnchor = unobscured ?? startAnchors[0];
      if (unobscured === undefined) {
        const halfSpan = Math.abs(endAnchor.x - startAnchor.x) / 2;
        const stubLength = Math.max(
          2,
          Math.min(
            ARPEGGIO_RUN_TIE_STUB_LENGTH_PX,
            halfSpan - ARPEGGIO_RUN_DIVIDED_TIE_GAP_HALF_PX
          )
        );
        const forward = endAnchor.x >= startAnchor.x ? 1 : -1;
        elements.push(
          createOpenTieSvg({
            anchor: startAnchor,
            direction: forward === 1 ? 1 : -1,
            length: stubLength,
            bulge: toneBulge,
          })
        );
        elements.push(
          createOpenTieSvg({
            anchor: endAnchor,
            direction: forward === 1 ? -1 : 1,
            length: stubLength,
            bulge: toneBulge,
          })
        );
        continue;
      }

      elements.push(
        createCurveSvg({
          from: { x: startAnchor.x, y: startAnchor.y },
          to: { x: endAnchor.x, y: endAnchor.y },
          bulge: toneBulge,
          style,
          nestingLevel: pair.nestingLevel,
        })
      );
      continue;
    }

    const isChordTie =
      pair.kind === 'tie' &&
      isChordNodeName(pair.start.tagName) &&
      isChordNodeName(pair.end.tagName);

    if (isChordTie) {
      const startCoords =
        (pair.start as unknown as ChordElementType).staffYCoordinates ?? [];
      const endCoords =
        (pair.end as unknown as ChordElementType).staffYCoordinates ?? [];
      const count = Math.min(startCoords.length, endCoords.length);

      for (let i = 0; i < count; i++) {
        const noteBulge = pickChordNoteBulge(
          pair.start,
          startCoords,
          i,
          voiceSide
        );
        const noteEndBulge = pickChordNoteBulge(
          pair.end,
          endCoords,
          i,
          voiceSide
        );
        let startAnchor = computeAnchorAtSpecificY(
          pair.start,
          rootRect,
          noteBulge,
          startCoords[i],
          TIE_NOTEHEAD_OFFSET_PX
        );
        let endAnchor = computeAnchorAtSpecificY(
          pair.end,
          rootRect,
          noteEndBulge,
          endCoords[i],
          TIE_NOTEHEAD_OFFSET_PX
        );
        if (noteBulge === voiceSide) {
          startAnchor = besideHead(
            pair.start,
            startAnchor,
            noteBulge,
            true,
            rootRect,
            i
          );
          endAnchor = besideHead(
            pair.end,
            endAnchor,
            noteBulge,
            false,
            rootRect,
            i
          );
        }

        if (sameRow(startAnchor, endAnchor)) {
          elements.push(
            createCurveSvg({
              from: { x: startAnchor.x, y: startAnchor.y },
              to: { x: endAnchor.x, y: endAnchor.y },
              bulge: noteBulge,
              style,
              nestingLevel: pair.nestingLevel,
            })
          );
        } else {
          elements.push(
            createCurveSvg({
              from: { x: startAnchor.x, y: startAnchor.y },
              to: { x: rowRight, y: startAnchor.y },
              bulge: noteBulge,
              style,
              nestingLevel: pair.nestingLevel,
            })
          );
          elements.push(
            createCurveSvg({
              from: { x: rowLeftOf(pair.end), y: endAnchor.y },
              to: { x: endAnchor.x, y: endAnchor.y },
              bulge: noteBulge,
              style,
              nestingLevel: pair.nestingLevel,
            })
          );
        }
      }
      continue;
    }

    const staffInk = passesStems ? staffInkRectsOf(covered, rootRect) : [];
    const noteheadOffsetPx =
      pair.kind === 'slur' ? SLUR_NOTEHEAD_OFFSET_PX : TIE_NOTEHEAD_OFFSET_PX;

    // A same-staff slur endpoint anchors at the real stem tip instead of the
    // notehead when it's an inner-voice double-stemmed-beam member (its
    // ordinary opposite-of-stem territory is occupied by another voice), or
    // when the notehead anchor would land inside a double-stemmed beam.
    const resolveSlurAwareAnchor = (
      note: NoteLikeElementType,
      bulge: CurveBulge
    ): Anchor => {
      const notehead = computeAnchor(
        note,
        rootRect,
        bulge,
        noteheadOffsetPx,
        voiceSide !== null
      );
      if (pair.kind !== 'slur') {
        return notehead;
      }
      const forceStemEnd = innerVoiceElements?.has(note) ?? false;
      const obscured =
        !forceStemEnd &&
        beamRects.some(
          (rect) =>
            notehead.x >= rect.left &&
            notehead.x <= rect.right &&
            notehead.y >= rect.top &&
            notehead.y <= rect.bottom
        );
      const anchor =
        forceStemEnd || obscured
          ? computeStemEndAnchor(note, rootRect) ?? notehead
          : notehead;
      return clearOwnArticulations(note, anchor, bulge, rootRect, atHeads);
    };

    // The end of a slur over mixed stems, which may be on its note's stem side.
    const resolveMixedStemAnchor = (
      note: NoteLikeElementType,
      other: NoteLikeElementType,
      side: CurveBulge
    ): Anchor => {
      const source = stemSourceOf(note);
      const head = computeAnchor(note, rootRect, side, noteheadOffsetPx, true);
      const onStemSide = (element: NoteLikeElementType): boolean =>
        slurStemOf(element).stemUp === (side === 'above');
      let anchor = head;
      if (onStemSide(source)) {
        const beside = computeBesideStemAnchor(
          source,
          rootRect,
          note === pair.start
        );
        if (beside === null) {
          anchor = computeBeyondBeamAnchor(source, rootRect) ?? head;
        } else if (onStemSide(stemSourceOf(other))) {
          anchor = beside;
        } else {
          const otherHead = computeAnchor(
            other,
            rootRect,
            side,
            noteheadOffsetPx,
            true
          );
          anchor = {
            ...beside,
            y: untiltedStemEndY(beside.y, head.y, otherHead.y, side),
          };
        }
      }
      return {
        ...anchor,
        y: anchorYClearOfRects(
          anchor,
          side,
          [
            ...articulationRectsOf(note, rootRect),
            ...staffInk
              .filter(
                ({ isTuplet, rowTop }) =>
                  isTuplet &&
                  Math.abs(rowTop - anchor.rowTop) <= ROW_TOLERANCE_PX
              )
              .map(({ rect }) => rect),
          ],
          SLUR_ARTICULATION_CLEARANCE_PX
        ),
      };
    };
    const resolveAnchor = (
      note: NoteLikeElementType,
      other: NoteLikeElementType,
      bulge: CurveBulge
    ): Anchor =>
      passesStems
        ? resolveMixedStemAnchor(note, other, bulge)
        : resolveSlurAwareAnchor(note, bulge);

    // Every interior note's heads, accidentals and marks, which the slur passes
    // outside of, with the stems, beams and tuplet numbers too over mixed stems;
    // a slur split across rows only answers to those in each half's own row.
    const interiorInk =
      pair.kind === 'slur'
        ? slurInteriorEntries(pair, entriesByRoot).flatMap((entry) => {
            const note = entry as NoteLikeElementType;
            const rowTop = getRowTop(note, rootRect);
            return [
              ...articulationRectsOf(note, rootRect).map((rect) =>
                inflateRect(rect, SLUR_ARTICULATION_CLEARANCE_PX)
              ),
              ...noteInkRectsOf(note, rootRect, passesStems).map((rect) =>
                inflateRect(rect, SLUR_NOTE_CLEARANCE_PX)
              ),
            ].map((rect) => ({ rect, rowTop }));
          })
        : [];
    const pairStaffIndex = staffIndexOf(stemSourceOf(pair.start));
    const nestedSlurs = (rowTop: number, arc: DrawnArc): DrawnSlur[] =>
      pair.kind === 'slur'
        ? drawnSlurs.filter(
            (drawn) =>
              drawn.staffIndex === pairStaffIndex &&
              Math.abs(drawn.rowTop - rowTop) <= ROW_TOLERANCE_PX &&
              arcEncloses(arc, drawn.arc)
          )
        : [];
    const enclosingArc = (
      from: Anchor,
      to: Anchor,
      side: CurveBulge,
      baseBulgeHeight: number
    ): EnclosingArc | undefined =>
      resolveEnclosingArc(
        from,
        to,
        side,
        baseBulgeHeight,
        [
          ...[...interiorInk, ...staffInk]
            .filter(
              ({ rowTop }) => Math.abs(rowTop - from.rowTop) <= ROW_TOLERANCE_PX
            )
            .map(({ rect }) => rect),
          ...nestedSlurs(from.rowTop, {
            from,
            to,
            side,
            bulgeHeight: baseBulgeHeight,
          }).flatMap((drawn) =>
            arcObstacleRects(drawn.arc, SLUR_NESTED_CLEARANCE_PX)
          ),
        ],
        baseBulgeHeight + SLUR_MAX_EXTRA_BULGE_PX,
        beamRects
      );
    const startNote = covered[0] ?? null;
    const endNote = covered[covered.length - 1] ?? null;
    const recordSlur = (
      from: Anchor,
      to: Anchor,
      side: CurveBulge,
      shape: EnclosingArc,
      ends: { start: boolean; end: boolean }
    ): void => {
      if (pair.kind === 'slur') {
        drawnSlurs.push({
          arc: { from, to, side, ...shape },
          staffIndex: pairStaffIndex,
          rowTop: from.rowTop,
          entries: covered,
          startNote: ends.start ? startNote : null,
          endNote: ends.end ? endNote : null,
        });
      }
    };

    let startAnchor = resolveAnchor(pair.start, pair.end, startBulge);
    let endAnchor = resolveAnchor(pair.end, pair.start, endBulge);
    if (pair.kind === 'tie') {
      const nudgedX = startAnchor.x + tieStartNudgePx(pair.start);
      if (voiceSide !== null) {
        startAnchor = besideHead(
          pair.start,
          startAnchor,
          voiceSide,
          true,
          rootRect
        );
        endAnchor = besideHead(pair.end, endAnchor, voiceSide, false, rootRect);
      }
      startAnchor = { ...startAnchor, x: Math.max(startAnchor.x, nudgedX) };
    }
    // An outer slur ending where an inner one ends keeps past its end.
    if (isStaffSlur) {
      for (const drawn of drawnSlurs) {
        if (
          drawn.staffIndex !== pairStaffIndex ||
          drawn.arc.side !== startBulge
        ) {
          continue;
        }
        if (startNote !== null && drawn.startNote === startNote) {
          startAnchor = {
            ...startAnchor,
            y: anchorYPastSharedEnd(
              startAnchor.y,
              drawn.arc.from.y,
              startBulge
            ),
          };
        }
        if (endNote !== null && drawn.endNote === endNote) {
          endAnchor = {
            ...endAnchor,
            y: anchorYPastSharedEnd(endAnchor.y, drawn.arc.to.y, endBulge),
          };
        }
      }
    }

    if (sameRow(startAnchor, endAnchor)) {
      const baseBulgeHeight =
        DEFAULT_BULGE_HEIGHT + pair.nestingLevel * BULGE_STEP_PX;
      const beamClearingBulge =
        pair.kind === 'slur'
          ? resolveRectClearingBulgeHeight(
              startAnchor,
              endAnchor,
              startBulge,
              baseBulgeHeight,
              beamRects,
              { step: BULGE_STEP_PX, maxSteps: MAX_BEAM_AVOIDANCE_STEPS }
            )
          : undefined;
      const enclosing = enclosingArc(
        startAnchor,
        endAnchor,
        startBulge,
        beamClearingBulge ?? baseBulgeHeight
      );
      elements.push(
        createCurveSvg({
          from: { x: startAnchor.x, y: startAnchor.y },
          to: { x: endAnchor.x, y: endAnchor.y },
          bulge: startBulge,
          label,
          style,
          nestingLevel: pair.nestingLevel,
          bulgeHeight: beamClearingBulge,
          ...enclosing,
        })
      );
      recordSlur(
        startAnchor,
        endAnchor,
        startBulge,
        enclosing ?? { bulgeHeight: beamClearingBulge ?? baseBulgeHeight },
        { start: true, end: true }
      );
      continue;
    }

    // Cross-row: split at start-row right edge and end-row left edge.
    const rowBaseBulge =
      DEFAULT_BULGE_HEIGHT + pair.nestingLevel * BULGE_STEP_PX;
    const startRowEnd = { ...startAnchor, x: rowRight };
    const rowLeft = rowLeftOf(pair.end);
    const endRowStart = { ...endAnchor, x: rowLeft };
    const startHalf = enclosingArc(
      startAnchor,
      startRowEnd,
      startBulge,
      rowBaseBulge
    );
    const endHalf = enclosingArc(
      endRowStart,
      endAnchor,
      endBulge,
      rowBaseBulge
    );
    elements.push(
      createCurveSvg({
        from: { x: startAnchor.x, y: startAnchor.y },
        to: { x: rowRight, y: startAnchor.y },
        bulge: startBulge,
        label,
        style,
        nestingLevel: pair.nestingLevel,
        ...startHalf,
      })
    );
    elements.push(
      createCurveSvg({
        from: { x: rowLeft, y: endAnchor.y },
        to: { x: endAnchor.x, y: endAnchor.y },
        bulge: endBulge,
        style,
        nestingLevel: pair.nestingLevel,
        ...endHalf,
      })
    );
    recordSlur(
      startAnchor,
      startRowEnd,
      startBulge,
      startHalf ?? { bulgeHeight: rowBaseBulge },
      { start: true, end: false }
    );
    recordSlur(
      endRowStart,
      endAnchor,
      endBulge,
      endHalf ?? { bulgeHeight: rowBaseBulge },
      { start: false, end: true }
    );
  }

  styleDottedPair();
  return elements;
};
