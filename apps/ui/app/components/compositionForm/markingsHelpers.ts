import type {
  AccidentalReminder,
  ArpeggioType,
  ArticulationType,
  BaseDurationType,
  BreathMark,
  ConnectorRole,
  ConventionalAccidentalType,
  DurationType,
  DynamicMarking,
  FingeringDirection,
  HairpinKind,
  Note,
  NoteheadType,
  NoteSize,
  QuarterTone,
  StemMark,
  SwellShape,
  TextPlacement,
  TextStyle,
  TieStyle,
  TremoloLabel,
  TremoloValue,
  TrillContinuationMode,
  TrillFinishSlur,
  TrillLineMode,
} from '@one-step-at-a-time/web-components';
import {
  durationToBase,
  FLUTTER_TONGUE_LABELS,
  TREMOLO_VALUES,
} from '@one-step-at-a-time/web-components';
import { isBeamableDuration } from './beamGroupHelpers';
import { joinAligned } from './graceHelpers';
import type {
  ChordEntry,
  ChordNote,
  CompositionStructure,
  NoteEntry,
  ToneMarks,
} from './types';
import {
  serializeSigns,
  serializeTechniqueText,
  serializeToneMarks,
  type ToneAttributes,
} from './windsHelpers';

// Note/chord markings beyond the basics (noteheads, single-note tremolo,
// trills, the arpeggio sign, reminders): serialised to their `<music-note>` /
// `<music-chord>` attributes, and sanitised so the editor never stores a
// combination the library warns about and ignores. The rules mirror
// packages/web-components' rules/tremoloRules.ts, rules/noteheadRules.ts and
// rules/arpeggioRules.ts; this app is the only writer, so it only has to keep
// its own data well formed.

type MarkedEntry = NoteEntry | ChordEntry;

const FLAG_COUNTS: Partial<Record<BaseDurationType, number>> = {
  eighth: 1,
  sixteenth: 2,
  thirtysecond: 3,
  sixtyfourth: 4,
  hundredtwentyeighth: 5,
};

// Tails or beams a value carries: a tremolo's strokes add to them.
function flagCount(duration: DurationType): number {
  return FLAG_COUNTS[durationToBase[duration]] ?? 0;
}

// No note value is shorter than a 128th (five beams).
const MAX_BEAMS = 5;
const UNMEASURED_BEAMS = 3;

function strokesFor(value: TremoloValue, duration: DurationType): number {
  return value === 'unmeasured'
    ? Math.max(1, UNMEASURED_BEAMS - flagCount(duration))
    : value;
}

export function allowedTremoloValues(duration: DurationType): TremoloValue[] {
  return TREMOLO_VALUES.filter(
    (value) => strokesFor(value, duration) + flagCount(duration) <= MAX_BEAMS
  );
}

export function isTriangle(notehead: NoteheadType | null | undefined): boolean {
  return notehead === 'triangle-up' || notehead === 'triangle-down';
}

export function isRolledArpeggio(
  arpeggio: ArpeggioType | null | undefined
): boolean {
  return arpeggio === 'up' || arpeggio === 'up-arrow' || arpeggio === 'down';
}

const REPEATABLE_LENGTHS = new Set([
  'staccato',
  'staccatissimo',
  'tenuto',
  'portato',
  'tenuto-staccatissimo',
]);

// `articulation-repeat` repeats a length mark; an accent or marcato prefix
// stays single.
export function hasRepeatableLength(
  articulation: ArticulationType | null | undefined
): boolean {
  const length = articulation?.replace(/^(accent|marcato)-?/, '') ?? '';
  return REPEATABLE_LENGTHS.has(length);
}

function isMeasuredTremolo(value: TremoloValue | null | undefined): boolean {
  return value !== null && value !== undefined && value !== 'unmeasured';
}

function withoutTriangle(
  notehead: NoteheadType | null | undefined
): NoteheadType | null {
  return isTriangle(notehead) ? null : notehead ?? null;
}

const ORDINARY_LABELS: readonly TremoloLabel[] = ['ord', 'nat', 'norm'];

export function isTremoloOnlyLabel(label: TremoloLabel): boolean {
  return (
    !FLUTTER_TONGUE_LABELS.includes(label) && !ORDINARY_LABELS.includes(label)
  );
}

// The pitch marks the library would ignore, cleared from a note or a chord's
// tone; null when it keeps them all.
function sanitizedToneMarks<T extends ToneMarks>(
  tone: T,
  {
    notehead,
    canBend,
  }: { notehead: NoteheadType | null | undefined; canBend: boolean }
): T | null {
  const patch: ToneMarks = {};
  if (!canBend || isTriangle(notehead)) {
    if (tone.bend || tone.bendTo || tone.bendContour) {
      Object.assign(patch, { bend: null, bendTo: null, bendContour: null });
    }
  } else if (tone.bendContour && tone.bend) {
    patch.bend = null;
  }
  if (tone.unpitched && isTriangle(notehead)) {
    patch.unpitched = null;
  }
  const unpitched = tone.unpitched && !isTriangle(notehead);
  if (unpitched && tone.bendTo) {
    patch.bendTo = null;
  }
  if (tone.quarterTone && (unpitched || notehead === 'none')) {
    patch.quarterTone = null;
  }
  const bendTo = patch.bendTo === null ? null : tone.bendTo;
  if (tone.bendToQuarterTone && !bendTo) {
    patch.bendToQuarterTone = null;
  }
  return Object.keys(patch).length > 0 ? { ...tone, ...patch } : null;
}

// Clears whatever another edit has left meaningless (a reminder with no
// dynamic, strokes a shorter value can no longer carry, …). Returns the same
// object when nothing changes.
export function sanitizeMarkings<T extends MarkedEntry>(
  entry: T,
  { startsGlissando = false }: { startsGlissando?: boolean } = {}
): T {
  const next: T = { ...entry };
  let changed = false;
  const clear = <K extends keyof T>(key: K, value: T[K]) => {
    next[key] = value;
    changed = true;
  };

  if (next.dynamicReminder && !next.dynamic) {
    clear('dynamicReminder', false);
  }
  if (
    next.tremolo !== null &&
    next.tremolo !== undefined &&
    !allowedTremoloValues(next.duration).includes(next.tremolo)
  ) {
    clear('tremolo', null);
  }
  if (next.tremoloTuplet && !isMeasuredTremolo(next.tremolo)) {
    clear('tremoloTuplet', null);
  }
  if (
    next.articulationRepeat &&
    (!isMeasuredTremolo(next.tremolo) ||
      !hasRepeatableLength(next.articulation))
  ) {
    clear('articulationRepeat', false);
  }
  if (
    !isRolledArpeggio(next.arpeggio) &&
    (next.arpeggioHairpin || next.arpeggioHairpinFrom || next.arpeggioHairpinTo)
  ) {
    clear('arpeggioHairpin', null);
    clear('arpeggioHairpinFrom', null);
    clear('arpeggioHairpinTo', null);
  }
  // A triangle is one undefined extreme pitch: never a chord or chord tone,
  // never a grace note, and never inside a cross-staff beam.
  if (
    isTriangle(next.notehead) &&
    (next.type === 'chord' || next.beamGroupId)
  ) {
    clear('notehead', null);
  }
  if (next.type === 'chord' && next.notes.some((t) => isTriangle(t.notehead))) {
    (next as ChordEntry).notes = next.notes.map((tone: ChordNote) =>
      isTriangle(tone.notehead) ? { ...tone, notehead: null } : tone
    );
    changed = true;
  }
  if (next.grace?.noteheads?.some(isTriangle)) {
    clear('grace', {
      ...next.grace,
      noteheads: next.grace.noteheads.map(withoutTriangle),
    });
  }
  const trill = next.trill;
  if (trill && trill.note && trill.accidental) {
    clear('trill', { ...trill, accidental: null });
  }
  if (next.trill?.finish && next.trill.finish.notes.length === 0) {
    clear('trill', { ...next.trill, finish: null });
  }
  if (next.dynamicText && !next.dynamic) {
    clear('dynamicText', null);
  }
  if (
    next.tremolo &&
    next.tremoloLabel &&
    ORDINARY_LABELS.includes(next.tremoloLabel)
  ) {
    clear('tremoloLabel', null);
  }
  const canBend = !startsGlissando && !next.tremoloId;
  if (next.type === 'note') {
    const note = sanitizedToneMarks(next as NoteEntry, {
      notehead: next.notehead,
      canBend,
    });
    if (note) {
      return sanitizeMarkings(note as T, { startsGlissando });
    }
  } else {
    if (next.bend && !canBend) {
      clear('bend', null);
    }
    const tones = next.notes.map((tone: ChordNote) =>
      sanitizedToneMarks(tone, {
        notehead: tone.notehead ?? next.notehead,
        canBend,
      })
    );
    if (tones.some(Boolean)) {
      (next as ChordEntry).notes = next.notes.map(
        (tone: ChordNote, i: number) => tones[i] ?? tone
      );
      changed = true;
    }
  }
  return changed ? next : entry;
}

export type MarkingAttributes = ToneAttributes & {
  notehead?: NoteheadType;
  'breath-mark'?: BreathMark;
  swell?: SwellShape;
  'dynamic-end'?: DynamicMarking;
  'dynamic-text'?: string;
  'glissando-label'?: string;
  'technique-text'?: string;
  'technique-text-placement'?: TextPlacement;
  'technique-text-style'?: TextStyle;
  'stem-mark'?: StemMark;
  size?: NoteSize;
  phonemes?: string;
  sign?: string;
  fingering?: string;
  'fingering-direction'?: FingeringDirection;
  'fingering-placement'?: TextPlacement;
  'fingering-ref'?: string;
  'trill-quarter-tone'?: QuarterTone;
  'trill-finish-quarter-tone'?: string;
  'dynamic-reminder'?: boolean;
  'accidental-reminder'?: AccidentalReminder;
  tremolo?: TremoloValue;
  'tremolo-tuplet'?: number;
  'tremolo-label'?: TremoloLabel;
  'articulation-repeat'?: boolean;
  trill?: boolean;
  'trill-line'?: TrillLineMode;
  'trill-stop'?: boolean;
  'trill-accidental'?: ConventionalAccidentalType;
  'trill-note'?: Note;
  'trill-continuation'?: TrillContinuationMode;
  'trill-finish'?: string;
  'trill-finish-octave'?: string;
  'trill-finish-slur'?: TrillFinishSlur;
  arpeggio?: ArpeggioType;
  'arpeggio-hairpin'?: HairpinKind;
  'arpeggio-hairpin-from'?: DynamicMarking;
  'arpeggio-hairpin-to'?: DynamicMarking;
  arpeggiate?: ConnectorRole;
  'arpeggio-for'?: string;
};

// `undefined` (never `false`/`null`) for an absent value, so React removes
// the attribute instead of writing `"false"`.
export function serializeMarkings(entry: MarkedEntry): MarkingAttributes {
  const trill = entry.trill;
  const finish = trill?.finish;
  return {
    ...(entry.type === 'note'
      ? serializeToneMarks(entry)
      : { bend: entry.bend ?? undefined }),
    'breath-mark': entry.breathMark ?? undefined,
    swell: entry.swell ?? undefined,
    'dynamic-end': entry.dynamicEnd ?? undefined,
    'dynamic-text': entry.dynamicText || undefined,
    'glissando-label': entry.glissandoLabel || undefined,
    ...serializeTechniqueText(entry.techniqueText),
    'stem-mark': entry.stemMark ?? undefined,
    size: entry.size ?? undefined,
    phonemes: entry.phonemes || undefined,
    sign: serializeSigns(entry.signs),
    fingering: entry.fingering || undefined,
    'fingering-direction': entry.fingering
      ? entry.fingeringDirection ?? undefined
      : undefined,
    'fingering-placement': entry.fingering
      ? entry.fingeringPlacement ?? undefined
      : undefined,
    'fingering-ref': entry.fingeringRef || undefined,
    'trill-quarter-tone': trill?.quarterTone ?? undefined,
    'trill-finish-quarter-tone': finish
      ? joinAligned(finish.quarterTones, finish.notes.length)
      : undefined,
    notehead: entry.notehead ?? undefined,
    'dynamic-reminder': entry.dynamicReminder || undefined,
    'accidental-reminder': entry.accidentalReminder ?? undefined,
    tremolo: entry.tremolo ?? undefined,
    'tremolo-tuplet': entry.tremoloTuplet ?? undefined,
    'tremolo-label': entry.tremoloLabel ?? undefined,
    'articulation-repeat': entry.articulationRepeat || undefined,
    trill: trill ? true : undefined,
    'trill-line': trill?.line ?? undefined,
    'trill-stop': trill?.stop || undefined,
    'trill-accidental': trill?.accidental ?? undefined,
    'trill-note': trill?.note ?? undefined,
    'trill-continuation': trill?.continuation ?? undefined,
    'trill-finish': finish ? finish.notes.join(',') : undefined,
    'trill-finish-octave': finish
      ? joinAligned(finish.octaves, finish.notes.length)
      : undefined,
    'trill-finish-slur': finish?.slur ?? undefined,
    arpeggio: entry.arpeggio ?? undefined,
    'arpeggio-hairpin': entry.arpeggioHairpin ?? undefined,
    'arpeggio-hairpin-from': entry.arpeggioHairpinFrom ?? undefined,
    'arpeggio-hairpin-to': entry.arpeggioHairpinTo ?? undefined,
    arpeggiate: entry.arpeggiate ?? undefined,
    'arpeggio-for': entry.arpeggioWithEntryId ?? undefined,
  };
}

// Per-tone attributes for a chord's child `<music-note>`s.
export function serializeChordTone(tone: ChordNote): ToneAttributes & {
  notehead?: NoteheadType;
  'accidental-reminder'?: AccidentalReminder;
} {
  return {
    ...serializeToneMarks(tone),
    notehead: tone.notehead ?? undefined,
    'accidental-reminder': tone.accidentalReminder ?? undefined,
  };
}

// sanitizeMarkings over every note and chord; the same structure when none
// changes. Part of pruneInvalidNotationLinks, since a move or re-time (a
// shorter value, a new beam group) can invalidate a marking.
export function sanitizeEntryMarkings(
  structure: CompositionStructure
): CompositionStructure {
  let entriesById: CompositionStructure['entriesById'] | null = null;
  const glissandoStarts = new Set(
    Object.values(structure.connectorsById)
      .filter((connector) => connector.kind === 'glissando')
      .map((connector) => connector.startEntryId)
  );
  for (const entry of Object.values(structure.entriesById)) {
    if (entry.type === 'rest') {
      // Only a flagged value, outside a cross-staff beam, can be beamed over.
      if (
        entry.beamOver &&
        (entry.beamGroupId || !isBeamableDuration(entry.duration))
      ) {
        entriesById ??= { ...structure.entriesById };
        entriesById[entry.id] = { ...entry, beamOver: false };
      }
      continue;
    }
    if (entry.type !== 'note' && entry.type !== 'chord') {
      continue;
    }
    const sanitized = sanitizeMarkings(entry, {
      startsGlissando: glissandoStarts.has(entry.id),
    });
    if (sanitized !== entry) {
      entriesById ??= { ...structure.entriesById };
      entriesById[entry.id] = sanitized;
    }
  }
  return entriesById ? { ...structure, entriesById } : structure;
}

// `tie="laissez-vibrer"` and its label/style. The caller gives a real tie role
// precedence, though the editor never stores both on one entry.
export function serializeLaissezVibrer(entry: MarkedEntry): {
  tie?: 'laissez-vibrer';
  'lv-label'?: boolean;
  'tie-style'?: TieStyle;
} {
  const lv = entry.laissezVibrer;
  if (!lv) {
    return {};
  }
  return {
    tie: 'laissez-vibrer',
    'lv-label': lv.label || undefined,
    'tie-style': lv.style ?? undefined,
  };
}
