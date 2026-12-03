import type {
  AccidentalReminder,
  ArpeggioType,
  ArticulationType,
  BarlineType,
  BaseDurationType,
  BendShape,
  BreathMark,
  ClefType,
  ConventionalAccidentalType,
  DurationType,
  DynamicMarking,
  EndingNumbering,
  FingeringDirection,
  GlissandoHint,
  GlissandoLabel,
  GlissandoShape,
  GraceDuration,
  GraceSlur,
  GraceType,
  HairpinKind,
  MeasureEndBarline,
  MeasureNumberDisplay,
  Mode,
  Note,
  NoteheadType,
  NoteSign,
  NoteSize,
  Octave,
  OctaveContinuationMode,
  OctaveDisplayMode,
  OctaveShiftAmount,
  PercussionInstrument,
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
  TupletPlacement,
  TupletRatio,
  UnpitchedPlacement,
  VocalType,
} from '../types/theory';

export const SVG_NS = 'http://www.w3.org/2000/svg';

export const MUSIC_NOTE = 'music-note';
export const MUSIC_DRUM_NOTE = 'music-drum-note';
export const MUSIC_REST = 'music-rest';
export const MUSIC_CHORD = 'music-chord';
export const MUSIC_DRUM_CHORD = 'music-drum-chord';
export const MUSIC_TUPLET = 'music-tuplet';
export const MUSIC_ARPEGGIO = 'music-arpeggio';
export const MUSIC_TREMOLO = 'music-tremolo';
export const MUSIC_VOICE = 'music-voice';
export const MUSIC_RHYTHM_LINE = 'music-rhythm-line';
export const MUSIC_GUITAR_NOTE = 'music-guitar-note';
export const MUSIC_GUITAR_CHORD = 'music-guitar-chord';
export const MUSIC_MEASURE = 'music-measure';
export const MUSIC_COMPOSITION = 'music-composition';
export const MUSIC_STAFF = 'music-staff';
export const MUSIC_CLEF = 'music-clef';
export const MUSIC_BARLINE = 'music-barline';
export const MUSIC_STAFF_GUITAR_TAB = 'music-staff-guitar-tab';
export const MUSIC_STAFF_VOCAL = 'music-staff-vocal';
export const MUSIC_STAFF_PERCUSSION = 'music-staff-percussion';
export const MUSIC_LYRICS = 'music-lyrics';

export const STAFF_TAGS = [
  MUSIC_STAFF,
  MUSIC_STAFF_GUITAR_TAB,
  MUSIC_STAFF_VOCAL,
  MUSIC_STAFF_PERCUSSION,
].join(', ');

/** The five-line notation staves, i.e. every staff tag except guitar tab. */
export const NOTATION_STAFF_TAGS = [
  MUSIC_STAFF,
  MUSIC_STAFF_VOCAL,
  MUSIC_STAFF_PERCUSSION,
].join(', ');

export const isStaffNodeName = (nodeName: string): boolean =>
  nodeName === MUSIC_STAFF_NODE || nodeName.startsWith('MUSIC-STAFF-');

// Uppercase variants for nodeName comparisons (DOM nodeName is always uppercase)
export const MUSIC_NOTE_NODE = MUSIC_NOTE.toUpperCase();
export const MUSIC_DRUM_NOTE_NODE = MUSIC_DRUM_NOTE.toUpperCase();
export const MUSIC_REST_NODE = MUSIC_REST.toUpperCase();
export const MUSIC_CHORD_NODE = MUSIC_CHORD.toUpperCase();
export const MUSIC_DRUM_CHORD_NODE = MUSIC_DRUM_CHORD.toUpperCase();

/**
 * The note and chord elements the engine lays out: the pitched ones and their
 * drum subclasses. Match on these, never on one tag.
 */
const NOTE_TAG_LIST = [MUSIC_NOTE, MUSIC_DRUM_NOTE];
const CHORD_TAG_LIST = [MUSIC_CHORD, MUSIC_DRUM_CHORD];

export const NOTE_TAGS = NOTE_TAG_LIST.join(', ');
export const CHORD_TAGS = CHORD_TAG_LIST.join(', ');

// Selector lists over every note/chord tag; `suffix` is appended to each
// compound (e.g. `[slur-group]`, `:defined`).
export const noteSelector = (suffix = ''): string =>
  NOTE_TAG_LIST.map((tag) => `${tag}${suffix}`).join(', ');

export const chordSelector = (suffix = ''): string =>
  CHORD_TAG_LIST.map((tag) => `${tag}${suffix}`).join(', ');

/** Notes that aren't a chord's tones. */
export const loneNoteSelector = (suffix = ''): string =>
  NOTE_TAG_LIST.map(
    (note) =>
      `${note}${CHORD_TAG_LIST.map((chord) => `:not(${chord} ${note})`).join(
        ''
      )}${suffix}`
  ).join(', ');

/** Notes that are a chord's tones. */
export const chordToneSelector = (suffix = ''): string =>
  CHORD_TAG_LIST.flatMap((chord) =>
    NOTE_TAG_LIST.map((note) => `${chord} ${note}${suffix}`)
  ).join(', ');

export const isNoteNodeName = (nodeName: string): boolean =>
  nodeName === MUSIC_NOTE_NODE || nodeName === MUSIC_DRUM_NOTE_NODE;

export const isChordNodeName = (nodeName: string): boolean =>
  nodeName === MUSIC_CHORD_NODE || nodeName === MUSIC_DRUM_CHORD_NODE;

export const isDrumNodeName = (nodeName: string): boolean =>
  nodeName === MUSIC_DRUM_NOTE_NODE || nodeName === MUSIC_DRUM_CHORD_NODE;
export const MUSIC_TUPLET_NODE = MUSIC_TUPLET.toUpperCase();
export const MUSIC_ARPEGGIO_NODE = MUSIC_ARPEGGIO.toUpperCase();
export const MUSIC_TREMOLO_NODE = MUSIC_TREMOLO.toUpperCase();
export const MUSIC_VOICE_NODE = MUSIC_VOICE.toUpperCase();
export const MUSIC_RHYTHM_LINE_NODE = MUSIC_RHYTHM_LINE.toUpperCase();
export const MUSIC_GUITAR_NOTE_NODE = MUSIC_GUITAR_NOTE.toUpperCase();
export const MUSIC_GUITAR_CHORD_NODE = MUSIC_GUITAR_CHORD.toUpperCase();
export const MUSIC_MEASURE_NODE = MUSIC_MEASURE.toUpperCase();
export const MUSIC_COMPOSITION_NODE = MUSIC_COMPOSITION.toUpperCase();
export const MUSIC_STAFF_NODE = MUSIC_STAFF.toUpperCase();
export const MUSIC_CLEF_NODE = MUSIC_CLEF.toUpperCase();
export const MUSIC_BARLINE_NODE = MUSIC_BARLINE.toUpperCase();
export const MUSIC_STAFF_GUITAR_TAB_NODE = MUSIC_STAFF_GUITAR_TAB.toUpperCase();
export const MUSIC_STAFF_VOCAL_NODE = MUSIC_STAFF_VOCAL.toUpperCase();
export const MUSIC_STAFF_PERCUSSION_NODE = MUSIC_STAFF_PERCUSSION.toUpperCase();
export const MUSIC_LYRICS_NODE = MUSIC_LYRICS.toUpperCase();

export const NOTE_EVENTS = {
  CONNECTOR_ATTRIBUTE_CHANGE: 'connector-attribute-change',
  NOTE_Y_CHANGE: 'note-y-change',
  DYNAMIC_ATTRIBUTE_CHANGE: 'dynamic-attribute-change',
  ARPEGGIO_ATTRIBUTE_CHANGE: 'arpeggio-attribute-change',
  TRILL_ATTRIBUTE_CHANGE: 'trill-attribute-change',
  OCTAVE_ATTRIBUTE_CHANGE: 'octave-attribute-change',
  BEAM_GROUP_ATTRIBUTE_CHANGE: 'beam-group-attribute-change',
  REST_STAFF_SIDE_ATTRIBUTE_CHANGE: 'rest-staff-side-attribute-change',
  SHARED_STEM_ATTRIBUTE_CHANGE: 'shared-stem-attribute-change',
  CLICK: 'note-click',
  POINTERDOWN: 'note-pointerdown',
  POINTERUP: 'note-pointerup',
} as const;

export const CHORD_EVENTS = {
  CLICK: 'chord-click',
  POINTERDOWN: 'chord-pointerdown',
  POINTERUP: 'chord-pointerup',
} as const;

export const CLEF_EVENTS = {
  ATTRIBUTE_CHANGE: 'clef-attribute-change',
} as const;

export const BARLINE_EVENTS = {
  ATTRIBUTE_CHANGE: 'barline-attribute-change',
} as const;

export const MEASURE_EVENTS = {
  REPEAT_ATTRIBUTE_CHANGE: 'measure-repeat-attribute-change',
} as const;

export const TUPLET_EVENTS = {
  ATTRIBUTE_CHANGE: 'tuplet-attribute-change',
} as const;

export const TREMOLO_EVENTS = {
  ATTRIBUTE_CHANGE: 'tremolo-attribute-change',
} as const;

export const LYRICS_EVENTS = {
  CHANGE: 'lyrics-change',
} as const;

export const STAFF_EVENTS = {
  NOTES_POSITIONED: 'staff-notes-positioned',
  STAFF_MIN_WIDTH: 'staff-min-width',
  GROUP_ATTRIBUTE_CHANGE: 'staff-group-attribute-change',
  LABEL_ATTRIBUTE_CHANGE: 'staff-label-attribute-change',
  TAB_LINK_ATTRIBUTE_CHANGE: 'staff-tab-link-attribute-change',
  VERTICAL_SPACE_CHANGE: 'staff-vertical-space-change',
} as const;

export const COMMON_ATTRIBUTES = {
  KEY_SIG: 'key-sig',
  MODE: 'mode',
  TIME: 'time',
  //todo
  //TEMPO: tempo,
} as const;

/** Undotted durations, longest first. */
export const BASE_DURATIONS: BaseDurationType[] = [
  'double-whole',
  'whole',
  'half',
  'quarter',
  'eighth',
  'sixteenth',
  'thirtysecond',
  'sixtyfourth',
  'hundredtwentyeighth',
];

/** Prefix for each dot count; index = number of dots. */
export const DOT_PREFIXES = [
  '',
  'dotted-',
  'double-dotted-',
  'triple-dotted-',
] as const;

/**
 * Every duration, longest first. A dotted value is 1.5–1.875× its base, so it
 * sorts between its base and the next longer base value.
 */
export const DURATIONS: DurationType[] = BASE_DURATIONS.flatMap((base) =>
  [3, 2, 1, 0].map((dots) => `${DOT_PREFIXES[dots]}${base}` as DurationType)
);

export const NOTES: Note[] = [
  'A',
  'A#',
  'Bb',
  'B',
  'C',
  'C#',
  'Db',
  'D',
  'D#',
  'Eb',
  'E',
  'F',
  'F#',
  'Gb',
  'G',
  'G#',
  'Ab',
];

const PITCH_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
const PITCH_SUFFIXES = ['bb', 'b', '', '#', '##'] as const;

// Every pitch spelling a note can take. NOTES is the key-signature option list
// and omits the spellings that are not keys, so pickers for a note's own
// pitch use this one.
export const PITCH_NOTES: Note[] = PITCH_LETTERS.flatMap((letter) =>
  PITCH_SUFFIXES.map((suffix) => `${letter}${suffix}` as Note)
);

export const OCTAVES: Octave[] = [2, 3, 4, 5, 6];

export const MODES: Mode[] = ['major', 'minor'];

export const TIMES: TimeSignature[] = [
  '2/2',
  '3/2',
  '4/2',
  '1/4',
  '2/4',
  '3/4',
  '4/4',
  '5/4',
  '6/4',
  '7/4',
  '3/8',
  '5/8',
  '6/8',
  '7/8',
  '9/8',
  '12/8',
];

export const VOICES: VocalType[] = [
  'soprano',
  'mezzo',
  'alto',
  'tenor',
  'baritone',
  'bass',
];

export const DYNAMICS: DynamicMarking[] = [
  'ppp',
  'pp',
  'p',
  'mp',
  'mf',
  'f',
  'ff',
  'fff',
  'sfz',
  'sf',
  'fz',
  'rfz',
  'fp',
];

export const ARTICULATIONS: ArticulationType[] = [
  // length / hold only
  'staccato',
  'staccatissimo',
  'tenuto',
  'portato',
  'tenuto-staccatissimo',
  'fermata',
  // accent only
  'accent',
  'marcato',
  // standard accent + length/hold
  'accent-staccato',
  'accent-staccatissimo',
  'accent-tenuto',
  'accent-portato',
  'accent-tenuto-staccatissimo',
  'accent-fermata',
  // strong accent (marcato) + length/hold
  'marcato-staccato',
  'marcato-staccatissimo',
  'marcato-tenuto',
  'marcato-portato',
  'marcato-tenuto-staccatissimo',
  'marcato-fermata',
];

export const STRESSES: StressType[] = ['stressed', 'unstressed'];

export const NOTEHEADS: NoteheadType[] = [
  'normal',
  'x',
  'x-plain',
  'diamond',
  'diamond-white',
  'triangle-up',
  'triangle-down',
  'none',
];

export const PERCUSSION_INSTRUMENTS: PercussionInstrument[] = [
  'kick',
  'floor-tom',
  'snare',
  'mid-tom',
  'high-tom',
  'ride',
  'hi-hat',
  'crash',
  'hi-hat-pedal',
];

/** Hairpin directions — used by the `arpeggio-hairpin` attribute (a dynamic
 * change drawn as a vertical wedge through the arpeggiated chord). */
export const HAIRPIN_KINDS: HairpinKind[] = ['crescendo', 'decrescendo'];

export const ARPEGGIOS: ArpeggioType[] = [
  'up',
  'up-arrow',
  'down',
  'non-arpeggiate',
];

/** `<music-arpeggio>` `unmatched` attribute — what to do with a run note whose
 * pitch is not in the target chord. */
export const ARPEGGIO_UNMATCHED_MODES = ['lv', 'skip'] as const;

/** Note value drawn for `<music-arpeggio>` run notes that set no `duration`. */
export const ARPEGGIO_RUN_DEFAULT_DURATION: DurationType = 'thirtysecond';

/** Accepted values of the `tie` attribute on `<music-note>` / `<music-chord>`. */
export const TIE_VALUES = [
  'start',
  'continue',
  'end',
  'laissez-vibrer',
] as const;

export const GRACE_TYPES: GraceType[] = [
  'acciaccatura',
  'appoggiatura',
  'trill',
];

export const GRACE_DURATIONS: GraceDuration[] = [
  'half',
  'quarter',
  'eighth',
  'sixteenth',
  'thirtysecond',
  'sixtyfourth',
];

export const GRACE_SLURS: GraceSlur[] = ['auto', 'none'];

export const TRILL_LINE_MODES: TrillLineMode[] = ['auto', 'none', 'double'];

export const OCTAVE_SHIFT_AMOUNTS: OctaveShiftAmount[] = [
  '8va',
  '8vb',
  '15ma',
  '15mb',
  '22ma',
  '22mb',
];

export const OCTAVE_DISPLAY_MODES: OctaveDisplayMode[] = ['sign', 'col'];

export const GLISSANDO_HINTS: GlissandoHint[] = [
  'white-key',
  'black-key',
  'gliss',
];

export const GLISSANDO_SHAPES: GlissandoShape[] = ['straight', 'dip', 'wave'];

export const GLISSANDO_LABELS: GlissandoLabel[] = [
  'gliss',
  'quasi-gliss',
  'chrom',
  'chromatic',
  'lip',
  'bend',
  'half-valve',
  'harm',
  'harmonic',
  'overtone',
];

export const BEND_SHAPES: BendShape[] = ['up', 'down', 'dip', 'wave'];

export const REST_STAFF_SIDES: RestStaffSide[] = ['above', 'below', 'centered'];

export const STEM_DIRECTIONS: StemDirection[] = ['up', 'down'];

export const TREMOLO_STROKE_COUNTS: TremoloStrokeCount[] = [1, 2, 3, 4];

export const TREMOLO_VALUES: TremoloValue[] = [
  ...TREMOLO_STROKE_COUNTS,
  'unmeasured',
];

export const FLUTTER_TONGUE_LABELS: TremoloLabel[] = ['flz', 'flt', 'frull'];

export const ORDINARY_LABELS: TremoloLabel[] = ['ord', 'nat', 'norm'];

export const TREMOLO_LABELS: TremoloLabel[] = [
  'trem',
  'non-trem',
  'valve-trem',
  ...FLUTTER_TONGUE_LABELS,
  ...ORDINARY_LABELS,
];

export const BREATH_MARKS: BreathMark[] = ['tick', 'comma'];

export const UNPITCHED_PLACEMENTS: UnpitchedPlacement[] = [
  'top',
  'bottom',
  'written',
];

export const STEM_MARKS: StemMark[] = ['cross', 'multiphonic'];

export const FINGERING_DIRECTIONS: FingeringDirection[] = [
  'vertical',
  'horizontal',
];

export const NOTE_SIGNS: NoteSign[] = [
  'circle',
  'filled',
  'half',
  'plus',
  'cross',
  'circle-plus',
];

export const SIGN_LINES: SignLine[] = ['start', 'end'];

export const SIGN_DIRECTIONS: SignDirection[] = ['vertical', 'horizontal'];

export const SLIDE_DIRECTIONS: SlideDirection[] = ['up', 'down'];

export const SLIDE_STYLES: SlideStyle[] = ['curved', 'wavy'];

export const ROMAN_NUMERALS: RomanNumeral[] = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
];

export const NOTE_SIZES: NoteSize[] = ['normal', 'cue'];

export const ACCIDENTAL_REMINDERS: AccidentalReminder[] = [
  'bracketed',
  'plain',
];

export const TEXT_PLACEMENTS: TextPlacement[] = ['above', 'below'];

export const TEXT_STYLES: TextStyle[] = ['normal', 'italic'];

export const SWELL_SHAPES: SwellShape[] = ['both', 'crescendo', 'diminuendo'];

export const TREMOLO_BEAM_ATTACHES: TremoloBeamAttach[] = ['all', 'outer'];

export const TREMOLO_BEAM_POSITIONS: TremoloBeamPosition[] = ['between'];

export const TIE_STYLES: TieStyle[] = ['solid', 'dotted'];

export const SLUR_STYLES: SlurStyle[] = ['solid', 'dotted'];

export const TUPLET_PLACEMENTS: TupletPlacement[] = ['above', 'below'];

export const TUPLET_BRACKETS: TupletBracket[] = ['auto', 'always'];

export const BARLINE_TYPES: BarlineType[] = [
  'single',
  'double',
  'final',
  'repeat-start',
  'repeat-end',
  'repeat-both',
];

export const MEASURE_END_BARLINES: MeasureEndBarline[] = [
  'single',
  'double',
  'final',
  'repeat-end',
];

export const ENDING_NUMBERINGS: EndingNumbering[] = [
  'consecutive',
  'duplicate',
];

export const MEASURE_NUMBER_DISPLAYS: MeasureNumberDisplay[] = [
  'none',
  'all',
  'row-start',
  'row-end',
  'odd',
  'even',
];

export const TRILL_CONTINUATION_MODES: TrillContinuationMode[] = [
  'bracketed',
  'line-only',
];

export const OCTAVE_CONTINUATION_MODES: OctaveContinuationMode[] = [
  'bracketed',
  'line-only',
];

export const TRILL_FINISH_SLURS: TrillFinishSlur[] = [
  'none',
  'to-main',
  'to-next',
  'both',
];

export const ACCIDENTAL_TYPES: ConventionalAccidentalType[] = [
  'sharp',
  'flat',
  'natural',
  'double-sharp',
  'double-flat',
];

export const QUARTER_TONES: QuarterTone[] = ['up', 'down'];

export const CLEFS: ClefType[] = ['treble', 'bass', 'alto', 'tenor'];

export const STAFF_GROUPS: StaffGroupType[] = ['grand', 'bracket'];

// The everyday bare-count ratios. `TupletRatio` also accepts explicit
// `actual:normal` forms (e.g. `3:2`); those are left for callers that need
// them rather than listed here.
export const TUPLET_RATIOS: TupletRatio[] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
];

/** Hard cap on distinct `<music-voice>` siblings a staff supports. */
export const MAX_VOICES = 3;
