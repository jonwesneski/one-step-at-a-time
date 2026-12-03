import type { ConnectorRole, TieValue } from '../types/elements';
import type {
  AccidentalReminder,
  ArpeggioType,
  ArticulationType,
  BarlineType,
  BendShape,
  BreathMark,
  ClefType,
  ConventionalAccidentalType,
  DurationType,
  DynamicMarking,
  EndingNumbering,
  FingeringDirection,
  GlissandoHint,
  GlissandoShape,
  GraceDuration,
  GraceSlur,
  GraceType,
  HairpinKind,
  HairpinRole,
  HarmonicSeriesRoot,
  MeasureEndBarline,
  MeasureNumberDisplay,
  Note,
  NoteSize,
  NoteheadType,
  Octave,
  OctaveContinuationMode,
  OctaveDisplayMode,
  OctaveShiftAmount,
  QuarterTone,
  RestStaffSide,
  RomanNumeral,
  SignDirection,
  SignLine,
  SlideDirection,
  SlideStyle,
  SlurStyle,
  StaffGroupType,
  StemDirection,
  StemMark,
  StressType,
  SwellShape,
  TextPlacement,
  TextStyle,
  TieStyle,
  TimeSignature,
  TremoloBeamAttach,
  TremoloBeamPosition,
  TremoloLabel,
  TremoloStrokeCount,
  TremoloValue,
  TrillContinuationMode,
  TrillFinishSlur,
  TrillLineMode,
  TupletBracket,
  UnpitchedPlacement,
} from '../types/theory';
import {
  ACCIDENTAL_REMINDERS,
  ACCIDENTAL_TYPES,
  ARPEGGIOS,
  ARTICULATIONS,
  BARLINE_TYPES,
  BEND_SHAPES,
  BREATH_MARKS,
  CLEFS,
  DURATIONS,
  DYNAMICS,
  ENDING_NUMBERINGS,
  FINGERING_DIRECTIONS,
  GLISSANDO_HINTS,
  GLISSANDO_SHAPES,
  GRACE_DURATIONS,
  GRACE_SLURS,
  GRACE_TYPES,
  MEASURE_END_BARLINES,
  MEASURE_NUMBER_DISPLAYS,
  MUSIC_VOICE,
  NOTEHEADS,
  NOTE_SIZES,
  OCTAVES,
  OCTAVE_CONTINUATION_MODES,
  OCTAVE_DISPLAY_MODES,
  OCTAVE_SHIFT_AMOUNTS,
  QUARTER_TONES,
  REST_STAFF_SIDES,
  ROMAN_NUMERALS,
  SIGN_DIRECTIONS,
  SIGN_LINES,
  SLIDE_DIRECTIONS,
  SLIDE_STYLES,
  SLUR_STYLES,
  STAFF_GROUPS,
  STEM_DIRECTIONS,
  STEM_MARKS,
  STRESSES,
  SWELL_SHAPES,
  TEXT_PLACEMENTS,
  TEXT_STYLES,
  TIE_STYLES,
  TIMES,
  TREMOLO_BEAM_ATTACHES,
  TREMOLO_BEAM_POSITIONS,
  TREMOLO_LABELS,
  TREMOLO_STROKE_COUNTS,
  TREMOLO_VALUES,
  TRILL_CONTINUATION_MODES,
  TRILL_FINISH_SLURS,
  TRILL_LINE_MODES,
  TUPLET_BRACKETS,
  UNPITCHED_PLACEMENTS,
} from './consts';

const VALID_ACCIDENTAL_TYPES = new Set<string>(ACCIDENTAL_TYPES);
const VALID_QUARTER_TONES = new Set<string>(QUARTER_TONES);
const VALID_DURATIONS = new Set<string>(DURATIONS);
const VALID_TIMES = new Set<string>(TIMES);
const VALID_DYNAMICS = new Set<string>(DYNAMICS);
const VALID_ARTICULATIONS = new Set<string>(ARTICULATIONS);
const VALID_STRESSES = new Set<string>(STRESSES);
const VALID_NOTEHEADS = new Set<string>(NOTEHEADS);
const VALID_ARPEGGIOS = new Set<string>(ARPEGGIOS);
const VALID_GRACE_TYPES = new Set<string>(GRACE_TYPES);
const VALID_GRACE_DURATIONS = new Set<string>(GRACE_DURATIONS);
const VALID_GRACE_SLURS = new Set<string>(GRACE_SLURS);
const VALID_OCTAVES = new Set<number>(OCTAVES);
const VALID_CLEFS = new Set<string>(CLEFS);
const VALID_STAFF_GROUPS = new Set<string>(STAFF_GROUPS);
const VALID_TRILL_LINE_MODES = new Set<string>(TRILL_LINE_MODES);
const VALID_TRILL_CONTINUATION_MODES = new Set<string>(
  TRILL_CONTINUATION_MODES
);
const VALID_TRILL_FINISH_SLURS = new Set<string>(TRILL_FINISH_SLURS);
const VALID_OCTAVE_SHIFT_AMOUNTS = new Set<string>(OCTAVE_SHIFT_AMOUNTS);
const VALID_OCTAVE_DISPLAY_MODES = new Set<string>(OCTAVE_DISPLAY_MODES);
const VALID_REST_STAFF_SIDES = new Set<string>(REST_STAFF_SIDES);
const VALID_STEM_DIRECTIONS = new Set<string>(STEM_DIRECTIONS);
const VALID_TREMOLO_VALUES = new Set<string>(TREMOLO_VALUES.map(String));
const VALID_TREMOLO_LABELS = new Set<string>(TREMOLO_LABELS);
const VALID_BREATH_MARKS = new Set<string>(BREATH_MARKS);
const VALID_TIE_STYLES = new Set<string>(TIE_STYLES);
const VALID_SLUR_STYLES = new Set<string>(SLUR_STYLES);
const VALID_TREMOLO_STROKE_COUNTS = new Set<string>(
  TREMOLO_STROKE_COUNTS.map(String)
);
const VALID_TREMOLO_BEAM_ATTACHES = new Set<string>(TREMOLO_BEAM_ATTACHES);
const VALID_TREMOLO_BEAM_POSITIONS = new Set<string>(TREMOLO_BEAM_POSITIONS);
const VALID_OCTAVE_CONTINUATION_MODES = new Set<string>(
  OCTAVE_CONTINUATION_MODES
);
const VALID_GLISSANDO_HINTS = new Set<string>(GLISSANDO_HINTS);
const VALID_BEND_SHAPES = new Set<string>(BEND_SHAPES);
const VALID_GLISSANDO_SHAPES = new Set<string>(GLISSANDO_SHAPES);
const VALID_MEASURE_NUMBER_DISPLAYS = new Set<string>(MEASURE_NUMBER_DISPLAYS);
const VALID_BARLINE_TYPES = new Set<string>(BARLINE_TYPES);
const VALID_MEASURE_END_BARLINES = new Set<string>(MEASURE_END_BARLINES);

// Letter A–G, optional accidental suffix — e.g. 'F#', no octave.
const NOTE_NAME_PATTERN = /^[A-G](##|bb|#|b)?$/;

export const parseDuration = (value: string | null): DurationType | null =>
  value !== null && VALID_DURATIONS.has(value) ? (value as DurationType) : null;

export const warnIfInvalidDuration = (
  tagName: string,
  value: string | null
): void => {
  if (value !== null && parseDuration(value) === null) {
    console.warn(
      `[${tagName}] duration="${value}" is not a valid duration; drawing a quarter`
    );
  }
};

export const parseTimeSignature = (
  value: string | null
): TimeSignature | null =>
  value !== null && VALID_TIMES.has(value) ? (value as TimeSignature) : null;

export const parseConnectorRole = (
  value: string | null
): ConnectorRole | HairpinRole | null => {
  if (value === 'start' || value === 'end') {
    return value;
  }
  return null;
};

// `arpeggio-hairpin` accepts `crescendo` / `decrescendo`, plus `diminuendo` as
// an alias for `decrescendo` (mirrors the note/chord hairpin attributes).
export const parseHairpinKind = (value: string | null): HairpinKind | null => {
  if (value === 'crescendo') {
    return 'crescendo';
  }
  if (value === 'decrescendo' || value === 'diminuendo') {
    return 'decrescendo';
  }
  return null;
};

// `tie` accepts `start` / `end` plus `laissez-vibrer` (alias `lv`).
export const parseTieValue = (value: string | null): TieValue | null => {
  if (
    value === 'start' ||
    value === 'continue' ||
    value === 'end' ||
    value === 'laissez-vibrer'
  ) {
    return value;
  }
  if (value === 'lv') {
    return 'laissez-vibrer';
  }
  return null;
};

export const parseDynamicMarking = (
  value: string | null
): DynamicMarking | null => {
  if (value !== null && VALID_DYNAMICS.has(value)) {
    return value as DynamicMarking;
  }
  return null;
};

export const parseArticulation = (
  value: string | null
): ArticulationType | null => {
  if (value !== null && VALID_ARTICULATIONS.has(value)) {
    return value as ArticulationType;
  }
  return null;
};

export const parseClef = (value: string | null): ClefType | null => {
  if (value !== null && VALID_CLEFS.has(value)) {
    return value as ClefType;
  }
  return null;
};

export const parseStaffGroup = (
  value: string | null
): StaffGroupType | null => {
  if (value !== null && VALID_STAFF_GROUPS.has(value)) {
    return value as StaffGroupType;
  }
  return null;
};

export const parseGlissandoShape = (value: string | null): GlissandoShape =>
  value !== null && VALID_GLISSANDO_SHAPES.has(value)
    ? (value as GlissandoShape)
    : 'straight';

export const parseBendShape = (value: string | null): BendShape | null =>
  value !== null && VALID_BEND_SHAPES.has(value) ? (value as BendShape) : null;

/** One pitch name: a letter with an optional accidental. */
export const parseNote = (value: string | null): Note | null =>
  value !== null && NOTE_NAME_PATTERN.test(value) ? (value as Note) : null;

export const parseGlissandoHint = (
  value: string | null
): GlissandoHint | null => {
  if (value !== null && VALID_GLISSANDO_HINTS.has(value)) {
    return value as GlissandoHint;
  }
  return null;
};

export const parseBarlineType = (value: string | null): BarlineType | null =>
  value !== null && VALID_BARLINE_TYPES.has(value)
    ? (value as BarlineType)
    : null;

export const parseMeasureEndBarline = (
  value: string | null
): MeasureEndBarline | null =>
  value !== null && VALID_MEASURE_END_BARLINES.has(value)
    ? (value as MeasureEndBarline)
    : null;

const VALID_ENDING_NUMBERINGS = new Set<string>(ENDING_NUMBERINGS);

export const parseEndingNumbering = (
  value: string | null
): EndingNumbering | null =>
  value !== null && VALID_ENDING_NUMBERINGS.has(value)
    ? (value as EndingNumbering)
    : null;

/**
 * The passes an ending is played on: comma-separated positive integers,
 * sorted and de-duplicated. Null for an unset or malformed value.
 */
export const parseEnding = (value: string | null): number[] | null => {
  if (value === null) {
    return null;
  }
  const parts = value.split(',').map((part) => part.trim());
  if (parts.some((part) => !/^[1-9]\d*$/.test(part))) {
    return null;
  }
  return [...new Set(parts.map(Number))].sort((a, b) => a - b);
};

export const parseMeasureNumberDisplay = (
  value: string | null
): MeasureNumberDisplay | null => {
  if (value !== null && VALID_MEASURE_NUMBER_DISPLAYS.has(value)) {
    return value as MeasureNumberDisplay;
  }
  return null;
};

export const parseStress = (value: string | null): StressType | null => {
  if (value !== null && VALID_STRESSES.has(value)) {
    return value as StressType;
  }
  return null;
};

export const parseNotehead = (value: string | null): NoteheadType | null => {
  if (value !== null && VALID_NOTEHEADS.has(value)) {
    return value as NoteheadType;
  }
  return null;
};

export const parseArpeggio = (value: string | null): ArpeggioType | null => {
  if (value !== null && VALID_ARPEGGIOS.has(value)) {
    return value as ArpeggioType;
  }
  return null;
};

export const parseAccidentalType = (
  value: string | null
): ConventionalAccidentalType | null => {
  if (value !== null && VALID_ACCIDENTAL_TYPES.has(value)) {
    return value as ConventionalAccidentalType;
  }
  return null;
};

export const parseQuarterTone = (value: string | null): QuarterTone | null => {
  if (value !== null && VALID_QUARTER_TONES.has(value)) {
    return value as QuarterTone;
  }
  return null;
};

export const parseTrillLineMode = (value: string | null): TrillLineMode => {
  if (value !== null && VALID_TRILL_LINE_MODES.has(value)) {
    return value as TrillLineMode;
  }
  return 'auto';
};

export const parseTrillContinuationMode = (
  value: string | null
): TrillContinuationMode => {
  if (value !== null && VALID_TRILL_CONTINUATION_MODES.has(value)) {
    return value as TrillContinuationMode;
  }
  return 'bracketed';
};

export const parseTrillFinishSlur = (value: string | null): TrillFinishSlur => {
  if (value !== null && VALID_TRILL_FINISH_SLURS.has(value)) {
    return value as TrillFinishSlur;
  }
  return 'to-main';
};

// No default: unlike parseTrillLineMode's 'auto', there is no sensible
// fallback amount for an unset/invalid octave-shift value.
export const parseOctaveShiftAmount = (
  value: string | null
): OctaveShiftAmount | null => {
  if (value !== null && VALID_OCTAVE_SHIFT_AMOUNTS.has(value)) {
    return value as OctaveShiftAmount;
  }
  return null;
};

// No default: the 'sign' fallback is applied at span-open time in
// rules/octaveRules.ts, not here — an element with no octaveShift of its own
// has no span to default the mode of.
export const parseOctaveDisplayMode = (
  value: string | null
): OctaveDisplayMode | null => {
  if (value !== null && VALID_OCTAVE_DISPLAY_MODES.has(value)) {
    return value as OctaveDisplayMode;
  }
  return null;
};

// No default: null means "no author override," resolved separately by the
// ancestor <music-measure> auto-classifying by beat position when this rest
// is a member of an active beam-group (see rules/doubleStemmedBeamRules.ts).
export const parseRestStaffSide = (
  value: string | null
): RestStaffSide | null => {
  if (value !== null && VALID_REST_STAFF_SIDES.has(value)) {
    return value as RestStaffSide;
  }
  return null;
};

// No default: null means no author override.
export const parseStemDirection = (
  value: string | null
): StemDirection | null => {
  if (value !== null && VALID_STEM_DIRECTIONS.has(value)) {
    return value as StemDirection;
  }
  return null;
};

// Stroke counts arrive as attribute strings (`"2"`); `unmeasured` stays a word.
export const parseTremolo = (value: string | null): TremoloValue | null => {
  if (value === null || !VALID_TREMOLO_VALUES.has(value)) {
    return null;
  }
  return value === 'unmeasured' ? value : (Number(value) as TremoloValue);
};

// A whole number of at least 2, written as an attribute string.
export const parseTremoloTuplet = (value: string | null): number | null => {
  if (value === null || !/^\d+$/.test(value.trim())) {
    return null;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 2 ? parsed : null;
};

const VALID_UNPITCHED_PLACEMENTS = new Set<string>(UNPITCHED_PLACEMENTS);

/** A bare attribute is `written`; null for an unknown value. */
export const parseUnpitched = (
  value: string | null
): UnpitchedPlacement | null =>
  value === ''
    ? 'written'
    : value !== null && VALID_UNPITCHED_PLACEMENTS.has(value)
    ? (value as UnpitchedPlacement)
    : null;

export const parseNoteSize = (value: string | null): NoteSize | null =>
  value !== null && (NOTE_SIZES as string[]).includes(value)
    ? (value as NoteSize)
    : null;

export const parseTupletBracket = (
  value: string | null
): TupletBracket | null =>
  value !== null && (TUPLET_BRACKETS as string[]).includes(value)
    ? (value as TupletBracket)
    : null;

/** An element's own `size`, else its closest `<music-voice>`'s. */
export const resolveNoteSize = (
  own: string | null,
  element: Element
): NoteSize =>
  parseNoteSize(own) ??
  parseNoteSize(element.closest(MUSIC_VOICE)?.getAttribute('size') ?? null) ??
  'normal';

export const parseStemMark = (value: string | null): StemMark | null =>
  value !== null && (STEM_MARKS as string[]).includes(value)
    ? (value as StemMark)
    : null;

/**
 * A bare attribute is `bracketed`; so is an unknown value, which the element
 * warns about (`isAccidentalReminder`).
 */
export const parseAccidentalReminder = (
  value: string | null
): AccidentalReminder | null =>
  value === null
    ? null
    : (ACCIDENTAL_REMINDERS as string[]).includes(value)
    ? (value as AccidentalReminder)
    : 'bracketed';

export const isAccidentalReminder = (value: string | null): boolean =>
  value === null ||
  value === '' ||
  (ACCIDENTAL_REMINDERS as string[]).includes(value);

export const parseTextPlacement = (
  value: string | null
): TextPlacement | null =>
  value !== null && (TEXT_PLACEMENTS as string[]).includes(value)
    ? (value as TextPlacement)
    : null;

export const parseFingeringDirection = (
  value: string | null
): FingeringDirection | null =>
  value !== null && (FINGERING_DIRECTIONS as string[]).includes(value)
    ? (value as FingeringDirection)
    : null;

export const parseSignLine = (value: string | null): SignLine | null =>
  value !== null && (SIGN_LINES as string[]).includes(value)
    ? (value as SignLine)
    : null;

export const parseHarmonicSeriesRoot = (
  value: string | null
): HarmonicSeriesRoot | null => {
  const trimmed = value?.trim() ?? null;
  return (
    parseNote(trimmed) ??
    (trimmed !== null && (ROMAN_NUMERALS as string[]).includes(trimmed)
      ? (trimmed as RomanNumeral)
      : null)
  );
};

export const parseSlideDirection = (
  value: string | null
): SlideDirection | null =>
  value !== null && (SLIDE_DIRECTIONS as string[]).includes(value)
    ? (value as SlideDirection)
    : null;

export const parseSlideStyle = (value: string | null): SlideStyle | null =>
  value !== null && (SLIDE_STYLES as string[]).includes(value)
    ? (value as SlideStyle)
    : null;

export const parseSignDirection = (
  value: string | null
): SignDirection | null =>
  value !== null && (SIGN_DIRECTIONS as string[]).includes(value)
    ? (value as SignDirection)
    : null;

export const parseTextStyle = (value: string | null): TextStyle | null =>
  value !== null && (TEXT_STYLES as string[]).includes(value)
    ? (value as TextStyle)
    : null;

// A bare `swell` is `both`.
export const parseSwellShape = (value: string | null): SwellShape | null => {
  if (value === null) {
    return null;
  }
  if (value === '') {
    return 'both';
  }
  return (SWELL_SHAPES as string[]).includes(value)
    ? (value as SwellShape)
    : null;
};

export const parseBreathMark = (value: string | null): BreathMark | null =>
  value !== null && VALID_BREATH_MARKS.has(value)
    ? (value as BreathMark)
    : null;

export const parseTremoloLabel = (value: string | null): TremoloLabel | null =>
  value !== null && VALID_TREMOLO_LABELS.has(value)
    ? (value as TremoloLabel)
    : null;

// A two-note tremolo's beam count; null when unset or not 1–4.
export const parseTremoloStrokes = (
  value: string | null
): TremoloStrokeCount | null =>
  value !== null && VALID_TREMOLO_STROKE_COUNTS.has(value)
    ? (Number(value) as TremoloStrokeCount)
    : null;

export const parseTremoloBeamAttach = (
  value: string | null
): TremoloBeamAttach | null =>
  value !== null && VALID_TREMOLO_BEAM_ATTACHES.has(value)
    ? (value as TremoloBeamAttach)
    : null;

export const parseTremoloBeamPosition = (
  value: string | null
): TremoloBeamPosition | null =>
  value !== null && VALID_TREMOLO_BEAM_POSITIONS.has(value)
    ? (value as TremoloBeamPosition)
    : null;

// Defaults to a solid tie.
export const parseTieStyle = (value: string | null): TieStyle =>
  value !== null && VALID_TIE_STYLES.has(value) ? (value as TieStyle) : 'solid';

// Defaults to a solid slur.
export const parseSlurStyle = (value: string | null): SlurStyle =>
  value !== null && VALID_SLUR_STYLES.has(value)
    ? (value as SlurStyle)
    : 'solid';

export const parseOctaveContinuationMode = (
  value: string | null
): OctaveContinuationMode => {
  if (value !== null && VALID_OCTAVE_CONTINUATION_MODES.has(value)) {
    return value as OctaveContinuationMode;
  }
  return 'bracketed';
};

export const parseGraceType = (value: string | null): GraceType | null => {
  if (value !== null && VALID_GRACE_TYPES.has(value)) {
    return value as GraceType;
  }
  return null;
};

export const parseGraceDuration = (
  value: string | null
): GraceDuration | null => {
  if (value !== null && VALID_GRACE_DURATIONS.has(value)) {
    return value as GraceDuration;
  }
  return null;
};

export const parseGraceSlur = (value: string | null): GraceSlur | null => {
  if (value !== null && VALID_GRACE_SLURS.has(value)) {
    return value as GraceSlur;
  }
  return null;
};

// Parses a comma-separated grace note-letter list (e.g. "F#,G"). Any invalid
// token rejects the entire list — rendering a partial grace run would be more
// misleading than rendering none.
export const parseGraceNotes = (value: string | null): Note[] | null => {
  if (value === null) {
    return null;
  }
  const tokens = value
    .split(',')
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
  if (tokens.length === 0) {
    return null;
  }
  for (const token of tokens) {
    if (!NOTE_NAME_PATTERN.test(token)) {
      console.warn(
        `invalid grace note "${token}" — expected letter A-G with an optional accidental (e.g. "F#")`
      );
      return null;
    }
  }
  return tokens as Note[];
};

// Parses a comma-separated grace octave list (e.g. "4,4,5"). Unlike
// parseGraceNotes, an invalid or missing token does not reject the whole
// list — it resolves to null for that position, and callers fall back to the
// main element's own octave.
export const parseGraceOctaves = (
  value: string | null
): (Octave | null)[] | null => {
  if (value === null) {
    return null;
  }
  const tokens = value.split(',').map((token) => token.trim());
  return tokens.map((token) => {
    const parsed = Number(token) as Octave;
    return VALID_OCTAVES.has(parsed) ? parsed : null;
  });
};

// Parses a comma-separated per-grace-note articulation list (e.g.
// "staccato,,accent"). Like parseGraceOctaves (and unlike parseGraceNotes),
// an invalid or missing token does not reject the whole list — it resolves
// to null for that position, so the other grace notes in the group keep
// their own marks.
export const parseGraceArticulations = (
  value: string | null
): (ArticulationType | null)[] | null => {
  if (value === null) {
    return null;
  }
  const tokens = value.split(',').map((token) => token.trim());
  return tokens.map((token) =>
    VALID_ARTICULATIONS.has(token) ? (token as ArticulationType) : null
  );
};

export const parseGraceNoteheads = (
  value: string | null
): (NoteheadType | null)[] | null => {
  if (value === null) {
    return null;
  }
  const tokens = value.split(',').map((token) => token.trim());
  return tokens.map((token) =>
    VALID_NOTEHEADS.has(token) ? (token as NoteheadType) : null
  );
};

// Parses a comma-separated quarter-tone list (e.g. "up,,down"), one slot per
// grace note; an empty or invalid slot is an ordinary pitch.
export const parseGraceQuarterTones = (
  value: string | null
): (QuarterTone | null)[] | null => {
  if (value === null) {
    return null;
  }
  return value.split(',').map((token) => parseQuarterTone(token.trim()));
};

// Setter body for the array-valued grace properties, which accept a
// comma-separated string (as React and Storybook set them) or an array.
// Returns the attribute string, or null to remove it; a string is validated
// by `parse` first.
export const graceListToAttr = (
  value: readonly (string | number | null)[] | string | null,
  parse: (value: string | null) => readonly (string | number | null)[] | null
): string | null => {
  const list = typeof value === 'string' ? parse(value) : value;
  if (list === null || list.length === 0) {
    return null;
  }
  return list.map((entry) => entry ?? '').join(',');
};
