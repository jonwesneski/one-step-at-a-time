/** Undotted note/rest value, from `double-whole` (breve) down to `hundredtwentyeighth`. */
export type BaseDurationType =
  | 'double-whole'
  | 'whole'
  | 'half'
  | 'quarter'
  | 'eighth'
  | 'sixteenth'
  | 'thirtysecond'
  | 'sixtyfourth'
  | 'hundredtwentyeighth';

/** Number of augmentation dots a duration carries. */
export type DotCount = 0 | 1 | 2 | 3;

/** A base value lengthened by one, two or three augmentation dots. */
export type DottedDurationType =
  | `dotted-${BaseDurationType}`
  | `double-dotted-${BaseDurationType}`
  | `triple-dotted-${BaseDurationType}`;

/**
 * Note/rest value: a base value, optionally dotted (up to three dots), e.g.
 * `quarter`, `dotted-quarter`, `double-dotted-half`.
 */
export type DurationType = BaseDurationType | DottedDurationType;

export type NoteLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
/** Scientific-pitch octave number supported by the staves. */
export type Octave = 2 | 3 | 4 | 5 | 6;
export type Sharp = '#';
export type Flat = 'b';

/** An accidental without a quarter-tone arrow. */
export type ConventionalAccidentalType =
  | 'sharp'
  | 'flat'
  | 'natural'
  | 'double-sharp'
  | 'double-flat';

/** Raises or lowers a written pitch by a quarter-tone. */
export type QuarterTone = 'up' | 'down';

/** A drawn accidental glyph, with or without a quarter-tone arrow. */
export type AccidentalType =
  | ConventionalAccidentalType
  | `${ConventionalAccidentalType}-${QuarterTone}`;

/** Pitch letter `A`–`G` with an optional accidental suffix (`#`, `b`, `##`, `bb`). */
export type Note =
  | 'A'
  | 'A#'
  | 'Abb'
  | 'A##'
  | 'Bb'
  | 'Bbb'
  | 'B'
  | 'B#'
  | 'B##'
  | 'Cb'
  | 'Cbb'
  | 'C'
  | 'C#'
  | 'C##'
  | 'D'
  | 'Db'
  | 'Dbb'
  | 'D#'
  | 'D##'
  | 'Eb'
  | 'Ebb'
  | 'E'
  | 'E#'
  | 'E##'
  | 'F'
  | 'Fb'
  | 'Fbb'
  | 'F#'
  | 'F##'
  | 'Gb'
  | 'Gbb'
  | 'G'
  | 'G#'
  | 'G##'
  | 'Ab';

type MinorType =
  | 'min'
  | 'min(add9)'
  | 'min6'
  | 'min7'
  | 'min7b5'
  | 'min(maj7)'
  | 'min9'
  | 'min11';
type MajorType = '' | 'maj' | '6' | 'maj7' | 'maj9' | 'add9' | 'maj7#11';

type PowerType = '5';
type DominantType = '7' | '7sus4' | '7b5' | '9' | '7#9' | '11' | '13';
type SuspendedType = 'sus2' | 'sus4';
type AugmentedType = 'aug' | '+' | '7#5';
type DimineshedType = 'dim' | 'dim7';
/** Chord-quality suffix that follows the root, e.g. `''` (major), `min7`, `sus4`, `dim`. */
export type ChordType =
  | MinorType
  | MajorType
  | PowerType
  | DominantType
  | SuspendedType
  | AugmentedType
  | DimineshedType;

type NormalChord = `${Note}${ChordType}`;

type SlashChord<Bass extends Note, Root extends Note> = Bass extends Root
  ? never
  : `${Bass}/${Root}${ChordType}`;

// Helper to generate all slash chords
type AllSlashChords = {
  [B in Note]: {
    [R in Note]: SlashChord<B, R>;
  }[Note];
}[Note];

/** A chord name: a root plus `ChordType`, optionally over a slash bass (`G/B`). */
export type Chord = NormalChord | AllSlashChords;

/** Numerator of a time signature (beats per measure). */
export type BeatsInMeasure = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 9 | 12;
/** Denominator of a time signature (which note value gets the beat). */
export type BeatTypeInMeasure = 2 | 4 | 8;

/** Time signature as a `"beats/beatType"` string, e.g. `4/4`, `6/8`. */
export type TimeSignature =
  | '1/4'
  | '2/2'
  | '2/4'
  | '3/2'
  | '3/4'
  | '3/8'
  | '4/2'
  | '4/4'
  | '5/4'
  | '5/8'
  | '6/4'
  | '6/8'
  | '7/4'
  | '7/8'
  | '9/8'
  | '12/8';

export type Mode = 'major' | 'minor';

/** The six standard vocal types for `<music-staff-vocal>`. */
export type VocalType =
  | 'soprano'
  | 'mezzo'
  | 'alto'
  | 'tenor'
  | 'baritone'
  | 'bass';

/**
 * Drumset instrument a `<music-note instrument="…">` stands for. Each maps to
 * a fixed staff position and notehead on `<music-staff-percussion>`.
 */
export type PercussionInstrument =
  | 'kick'
  | 'floor-tom'
  | 'snare'
  | 'mid-tom'
  | 'high-tom'
  | 'ride'
  | 'hi-hat'
  | 'crash'
  | 'hi-hat-pedal';

/**
 * Contrapuntal voice on a staff (not the vocal-range `VocalType`), from the
 * `<music-voice>`'s position: 1 stems up, 2 down, 3 (only with 1 and 2)
 * by context.
 */
export type VoiceNumber = 1 | 2 | 3;

/**
 * Clef available on a staff. `alto` and `tenor` are the C clefs, marking
 * middle C on the middle line and on the fourth line from the bottom.
 */
export type ClefType = 'treble' | 'bass' | 'alto' | 'tenor';

/**
 * Kind of connector joining grouped staves: `grand` draws a brace (piano/harp),
 * `bracket` draws a bracket (choir/section). See a staff's `group` attribute.
 */
export type StaffGroupType = 'grand' | 'bracket';

/** Dynamic marking drawn under a note/chord. */
export type DynamicMarking =
  | 'ppp'
  | 'pp'
  | 'p'
  | 'mp'
  | 'mf'
  | 'f'
  | 'ff'
  | 'fff'
  | 'sfz'
  | 'sf'
  | 'fz'
  | 'rfz'
  | 'fp';

/** Which end of a hairpin (or tie/slur) an element marks. */
export type HairpinRole = 'start' | 'end';

export type HairpinKind = 'crescendo' | 'decrescendo';

export type AccentType = 'accent' | 'marcato';

// Length/hold family — internal helper; the token following the accent prefix.
export type ArticulationLength =
  | 'staccato'
  | 'staccatissimo'
  | 'tenuto'
  | 'portato'
  | 'tenuto-staccatissimo'
  | 'fermata';

/**
 * Articulation mark on a note/chord. Combines an optional accent prefix
 * (`accent-` / `marcato-`) with a length/hold token (`staccato`, `tenuto`, …).
 */
export type ArticulationType =
  // length / hold only (no accent)
  | 'staccato'
  | 'staccatissimo'
  | 'tenuto'
  | 'portato'
  | 'tenuto-staccatissimo'
  | 'fermata'
  // accent only
  | 'accent'
  | 'marcato'
  // standard accent + length/hold
  | 'accent-staccato'
  | 'accent-staccatissimo'
  | 'accent-tenuto'
  | 'accent-portato'
  | 'accent-tenuto-staccatissimo'
  | 'accent-fermata'
  // strong accent (marcato) + length/hold
  | 'marcato-staccato'
  | 'marcato-staccatissimo'
  | 'marcato-tenuto'
  | 'marcato-portato'
  | 'marcato-tenuto-staccatissimo'
  | 'marcato-fermata';

/** Schoenberg stress family. */
export type StressType = 'stressed' | 'unstressed';

/**
 * Notehead shape, named by shape because one shape carries different
 * meanings on different instruments.
 * - `normal`         the oval.
 * - `x`              crossed head ("x-head"), circled at half-note length and
 *                    longer. Read as a dead / muted (ghost) note, a cymbal or
 *                    cross-stick, spoken text, or indefinite pitch.
 * - `x-plain`        a cross at every duration, never circled: multiphonics,
 *                    and any cross that must not read as a circled one.
 * - `diamond`        black or white by duration: guitar harmonics, silently
 *                    depressed piano keys.
 * - `diamond-white`  white at every duration: the "harmonic" notehead for
 *                    bowed strings and woodwinds; also multiphonics and
 *                    unvoiced vocal sounds.
 * - `triangle-up` /
 *   `triangle-down`  "highest / lowest possible note". The staff places it
 *                    outside the stave and forces the stem away from the tip.
 * - `none`           no head: the stem alone, from where the head would stand
 *                    (key clicks, clapped keys). Not on drums or grace notes.
 */
export type NoteheadType =
  | 'normal'
  | 'x'
  | 'x-plain'
  | 'diamond'
  | 'diamond-white'
  | 'triangle-up'
  | 'triangle-down'
  | 'none';

/**
 * Arpeggio (rolled / spread chord) sign, drawn as a vertical wavy line left of
 * the chord — left of any accidentals — spanning the top-to-bottom notehead
 * range, not the stems.
 * - `up`             plain wavy line: arpeggiate bottom→top (the default reading)
 * - `up-arrow`       wavy line with an arrowhead at the top: explicit upward roll
 *                    (disambiguates from a nearby downward one)
 * - `down`           wavy line with an arrowhead at the bottom: arpeggiate top→bottom
 * - `non-arpeggiate` vertical square bracket, no wave: a chord NOT to be spread,
 *                    inside an otherwise-arpeggiated passage
 */
export type ArpeggioType = 'up' | 'up-arrow' | 'down' | 'non-arpeggiate';

/**
 * Grace-note style. Grace notes never consume beat budget. `'trill'` is a
 * plain unslashed notehead, distinct from `'acciaccatura'`'s crossed-through
 * slash — used for a leading grace note that introduces a trill rather than
 * ornamenting a main pitch.
 */
export type GraceType = 'acciaccatura' | 'appoggiatura' | 'trill';

/** Note value a grace note is drawn with. */
export type GraceDuration = Extract<
  BaseDurationType,
  'half' | 'quarter' | 'eighth' | 'sixteenth' | 'thirtysecond' | 'sixtyfourth'
>;

/** Whether the slur from a grace group to its main note is drawn (`auto`) or not (`none`). */
export type GraceSlur = 'auto' | 'none';

/**
 * Text above a `glissando` line: "gliss.", or which keys it slides across
 * ("white-note gliss." / "black-note gliss.").
 */
export type GlissandoHint = 'white-key' | 'black-key' | 'gliss';

/**
 * A `glissando` line's contour: straight, straight with a short dip, or wavy.
 */
export type GlissandoShape = 'straight' | 'dip' | 'wave';
/**
 * The named `glissando-label`s; any other text is drawn as written, `_…_`
 * in italics.
 */
export type GlissandoLabel =
  | 'gliss'
  | 'quasi-gliss'
  | 'chrom'
  | 'chromatic'
  | 'lip'
  | 'bend'
  | 'half-valve'
  | 'harm'
  | 'harmonic'
  | 'overtone';
/** The contour of a pitch bend after one note. */
export type BendShape = 'up' | 'down' | 'dip' | 'wave';

/**
 * Which measures of a `<music-composition>` show their own `number` —
 * `'none'` (default) shows none, `'all'` shows every numbered measure,
 * `'row-start'`/`'row-end'` show only the first/last measure of each visual
 * row (the common engraving default, here opt-in rather than assumed), and
 * `'odd'`/`'even'` filter by the `number` value's own parity.
 */
export type MeasureNumberDisplay =
  | 'none'
  | 'all'
  | 'row-start'
  | 'row-end'
  | 'odd'
  | 'even';

/**
 * How bars inside first-/second-time endings are numbered: `'consecutive'`
 * (default) counts straight through every ending; `'duplicate'` numbers each
 * ending's bars from the same start with a letter per ending (19a, 19b).
 */
export type EndingNumbering = 'consecutive' | 'duplicate';

/**
 * `'auto'` (default) draws the wavy extension line, matching standard
 * engraving practice; `'none'` suppresses it for the rare case an engraver
 * wants the bare sign only on an isolated, untied note-value; `'double'` draws
 * two lines after the one sign, a double trill (two keys alternating).
 */
export type TrillLineMode = 'auto' | 'none' | 'double';

/**
 * Controls how a trill's line restates itself after a system break, once its
 * tie chain has already carried it into the new row: `'bracketed'` (default)
 * redraws the sign in parentheses at the start of the new row; `'line-only'`
 * lets the line resume with no restated sign. Ignored at a same-row barline.
 */
export type TrillContinuationMode = 'bracketed' | 'line-only';

/**
 * Controls the slur(s) drawn from a trill's finishing grace note(s)
 * (`trill-finish`) — grace notes placed *after* the main note rather than
 * before it. `'to-main'` (default) slurs back to the note they finish;
 * `'to-next'` slurs forward to the following note/chord instead; `'both'`
 * draws both; `'none'` draws neither.
 */
export type TrillFinishSlur = 'none' | 'to-main' | 'to-next' | 'both';

/**
 * Octave-transposition span amount: `8va`/`15ma`/`22ma` shift the written
 * pitch up one/two/three octaves; `8vb`/`15mb`/`22mb` shift it down by the
 * same amounts.
 */
export type OctaveShiftAmount =
  | '8va'
  | '8vb'
  | '15ma'
  | '15mb'
  | '22ma'
  | '22mb';

/**
 * Display mode for an octave-transposition span's label: `sign` (default)
 * renders the bare numeral; `col` renders prose text ("col 8va"/"col 8va
 * bassa") instead.
 */
export type OctaveDisplayMode = 'sign' | 'col';

/**
 * A rest's placement relative to a double-stemmed beam it's a member of
 * (meaningless outside an active `beam-group`): `above`/`below` sit just
 * above/below the shared beam itself (not a position within either staff's
 * own line system); `centered` sits at the real vertical center of the gap
 * between the two staves.
 */
export type RestStaffSide = 'above' | 'below' | 'centered';

/**
 * Author override for which side of the notes a tuplet's bracket/numeral
 * sits on. Unset = the stem-direction majority vote (or, for a cross-staff
 * `tuplet-group`, the side nearest its outer notes).
 */
export type TupletPlacement = 'above' | 'below';

/**
 * Whether a tuplet draws its bracket: `auto` leaves it off a fully beamed
 * group, `always` draws it there too, along the beam.
 */
export type TupletBracket = 'auto' | 'always';

/**
 * Author override for a note/chord's stem direction, independent of its
 * pitch-driven default. Unset leaves pitch, voice or beam-group policy to
 * decide. A beamed group draws one direction, so set it on every member.
 */
export type StemDirection = 'up' | 'down';

/** Number of tremolo strokes drawn through a stem (or over a stemless head). */
export type TremoloStrokeCount = 1 | 2 | 3 | 4;

/**
 * A single-note tremolo: a stroke count, or `'unmeasured'` for the standard
 * unmeasured indication (three beams' worth, counting the note's own tails or
 * beams, never fewer than one stroke).
 */
export type TremoloValue = TremoloStrokeCount | 'unmeasured';

/**
 * Technique label above the stave. `trem.` marks the start of an unmeasured
 * passage, `non trem.` the first measured or plain note after one.
 * `flz.` / `flt.` / `frull.` mark a flutter-tongued tremolo, and `ord.` /
 * `nat.` / `norm.` the ordinary note that cancels it. `valve trem.` marks a
 * tremolo between fingerings of one pitch.
 */
export type TremoloLabel =
  | 'trem'
  | 'non-trem'
  | 'valve-trem'
  | 'flz'
  | 'flt'
  | 'frull'
  | 'ord'
  | 'nat'
  | 'norm';

/**
 * A breath mark after a note: `tick` (✓), a break in the sound, or `comma`
 * ('), a short pause or lift within a phrase.
 */
export type BreathMark = 'tick' | 'comma';

/**
 * Where an unpitched sound is drawn: in the space above the stave (`top`),
 * below it (`bottom`), or at its `written` note.
 */
export type UnpitchedPlacement = 'top' | 'bottom' | 'written';

/**
 * A mark through a note's stem: `cross`, air through the instrument;
 * `multiphonic`, an M asking for a multiphonic on the written pitch.
 */
export type StemMark = 'cross' | 'multiphonic';

/**
 * A sign above a note, by shape: `circle` ○ (a harmonic, two for a double
 * harmonic; horn open; a bright timbre), `filled` ● (a dark timbre), `half` ◑, its
 * right half filled (between the two), `plus` + (a key slap or clapped key; horn stopped),
 * `cross` × (a key slap), `circle-plus` ⊕ (horn half-stopped).
 */
export type NoteSign =
  | 'circle'
  | 'filled'
  | 'half'
  | 'plus'
  | 'cross'
  | 'circle-plus';

/**
 * A line after a note's signs that holds them over a passage: `start` opens
 * it, `end` on a later entry of the voice closes it with a hook.
 */
export type SignLine = 'start' | 'end';

/**
 * A note's signs stacked outward from the note (`vertical`), or side by side
 * in one row, read left to right (`horizontal`, a sudden change).
 */
export type SignDirection = 'vertical' | 'horizontal';

/** A trombone slide position, `I` (closed) to `VII`. */
export type RomanNumeral = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII';

/**
 * The root of the harmonic series a passage is played on: a pitch letter
 * (a horn's fundamental) or a slide position.
 */
export type HarmonicSeriesRoot = Note | RomanNumeral;

/**
 * A jazz slide's direction: into a note from below (`up`) or above (`down`),
 * or out of it upward (`up`) or downward (`down`).
 */
export type SlideDirection = 'up' | 'down';

/** A jazz slide's line: a short curve, or a wavy sawtooth (a rip or fall). */
export type SlideStyle = 'curved' | 'wavy';

/** A key or hole in a fingering diagram: written `o`, `x` and `h`. */
export type FingeringKey = 'open' | 'closed' | 'half';

/**
 * A fingering diagram's keys stacked top to bottom (`vertical`, most
 * instruments) or left to right (`horizontal`, the flute).
 */
export type FingeringDirection = 'vertical' | 'horizontal';

/** A note's size: `cue` draws it at ¾, as sung or optional notes. */
export type NoteSize = 'normal' | 'cue';

/**
 * How a reminder accidental is drawn: `bracketed` (in parentheses) or `plain`.
 */
export type AccidentalReminder = 'bracketed' | 'plain';

/** Which side of the stave text goes: `above` or `below`. */
export type TextPlacement = 'above' | 'below';

/** How text is set: `normal` (upright) or `italic`. */
export type TextStyle = 'normal' | 'italic';

/**
 * Which wedges a `swell` draws over its tie chain: `both` (`< >`), or the
 * `crescendo` or `diminuendo` alone.
 */
export type SwellShape = 'both' | 'crescendo' | 'diminuendo';

/**
 * Which of a minim two-note tremolo's beams join its stems: `all` of them, or
 * only the `outer` one. Unset leaves every beam detached.
 */
export type TremoloBeamAttach = 'all' | 'outer';

/**
 * `between` places a two-note tremolo's beams between the noteheads, each
 * note keeping its own stem direction; only for notes an octave or more
 * apart.
 */
export type TremoloBeamPosition = 'between';

/**
 * How a tie is drawn. A `dotted` tie is the less literal form some editions
 * use for unmeasured tremolos; it repeats the tied note's accidental across
 * a barline.
 */
export type TieStyle = 'solid' | 'dotted';

/**
 * How a slur is drawn. A `dotted` slur marks phrase structure apart from a
 * legato slur.
 */
export type SlurStyle = 'solid' | 'dotted';

/**
 * A barline's design: `single`, a thin `double`, a thin–thick `final`, or a
 * repeat barline (`repeat-start` ‖:, `repeat-end` :‖, `repeat-both` :‖:).
 */
export type BarlineType =
  | 'single'
  | 'double'
  | 'final'
  | 'repeat-start'
  | 'repeat-end'
  | 'repeat-both';

/**
 * The barline that ends a `<music-measure>`. A start repeat is the measure's
 * own `repeat-start` attribute instead.
 */
export type MeasureEndBarline = 'single' | 'double' | 'final' | 'repeat-end';

/**
 * Controls how an octave-transposition span's numeral restates itself after
 * a system break: `'bracketed'` (default) redraws it in parentheses at the
 * start of the new row; `'line-only'` lets the line resume with no restated
 * numeral. Ignored at a same-row barline.
 */
export type OctaveContinuationMode = 'bracketed' | 'line-only';

/**
 * Tuplet ratio: either a bare actual count (`'3'` → triplet) or a full
 * `actual:normal` form (`'3:2'`).
 */
export type TupletRatio =
  // Simple form (numeral only — normal count inferred by defaultNormalCount)
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'
  | '13'
  | '15'
  | '16'
  | '17'
  | '32'
  // Full form (actual:normal) — simple-time quarter-note beat
  | '3:2'
  | '5:4'
  | '6:4'
  | '7:4'
  | '9:8'
  | '10:8'
  | '11:8'
  | '17:16'
  | '17:32'
  // Full form — compound-time dotted-quarter-note beat
  | '4:3'
  | '5:3'
  | '7:6'
  | '8:6'
  | '10:6'
  | '11:6'
  | '13:12'
  // Full form — no literal ratio equivalents
  | '8:5'
  | '6:5'
  | '8:7'
  | '9:7';
