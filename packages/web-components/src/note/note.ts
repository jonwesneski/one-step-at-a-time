import {
  accidentalInkRect,
  accidentalReach,
  accidentalSymbolWidth,
  pitchAccidental,
} from '../rules/accidentalRules';
import {
  computeArpeggioFootprintWidth,
  computeArpeggioHairpinFootprintWidth,
} from '../rules/arpeggioRules';
import {
  bendContourWarning,
  parseBendContour,
} from '../rules/bendContourRules';
import { slurStyleWarning } from '../rules/connectorPlacementRules';
import { swellAttributeWarning } from '../rules/dynamicsRules';
import { fingeringWarning, parseFingeringRef } from '../rules/fingeringRules';
import { resolveGlissandoLabel } from '../rules/glissandoLabelRules';
import {
  bendConsistencyWarning,
  bendTargetDirection,
  glissandoShapeWarning,
  resolveBend,
  type ResolvedBend,
} from '../rules/glissandoRules';
import {
  applyGraceHeadOverhangs,
  applyResolvedGraceAccidentals,
  buildGraceNoteDescriptors,
  computeGraceFootprintWidth,
  flattenUnpitchedGraces,
  rebaseGraceSteps,
  type GraceNoteDescriptor,
} from '../rules/graceRules';
import {
  HARMONIC_SERIES_ATTRIBUTES,
  harmonicSeriesValueWarning,
} from '../rules/harmonicSeriesRules';
import {
  markPlacementEquals,
  resolveNoteMarks,
  type NoteMarks,
} from '../rules/markStackRules';
import {
  forcedStemUp,
  graceNoteheadWarning,
  headlessDurationWarning,
  isTriangle,
  suppressesAccidental,
  suppressesLedgerLines,
  triangleDurationWarning,
  triangleUnsupportedWarning,
  unpitchedWarnings,
} from '../rules/noteheadRules';
import { parsePhonemes, phonemesWarning } from '../rules/phonemeRules';
import { rhythmLineDraws } from '../rules/rhythmLineRules';
import {
  drawsSignTrill,
  parseSigns,
  SIGN_LAYOUT_ATTRIBUTES,
  signTrillWarnings,
  signValueWarning,
  signWarning,
} from '../rules/signRules';
import {
  resolveSlides,
  SLIDE_ATTRIBUTES,
  slideValueWarning,
  type Slide,
} from '../rules/slideRules';
import { textAttributeWarning } from '../rules/techniqueTextRules';
import {
  articulationRepeatCount,
  drawnTremoloTuplet,
  resolveStrokeCount,
  tremoloConsistencyWarnings,
  unbeamedTremoloStemExtensionPx,
} from '../rules/tremoloRules';
import type { ResolvedTrillPitch } from '../rules/trillRules';
import type {
  ConnectorRole,
  GraceArticulationsType,
  GraceNoteheadsType,
  GraceNotesType,
  GraceOctavesType,
  GraceQuarterTonesType,
  INoteElement,
  MarkPlacement,
  StaffPosition,
  TieValue,
  UnisonPart,
} from '../types/elements';
import type {
  AccidentalReminder,
  AccidentalType,
  ArpeggioType,
  ArticulationType,
  BendShape,
  BreathMark,
  ConventionalAccidentalType,
  DurationType,
  DynamicMarking,
  FingeringDirection,
  GlissandoHint,
  GlissandoShape,
  GraceDuration,
  GraceSlur,
  GraceType,
  HairpinKind,
  HairpinRole,
  HarmonicSeriesRoot,
  Note,
  NoteheadType,
  NoteLetter,
  NoteSign,
  NoteSize,
  Octave,
  OctaveContinuationMode,
  OctaveDisplayMode,
  OctaveShiftAmount,
  QuarterTone,
  SignDirection,
  SignLine,
  SlideDirection,
  SlideStyle,
  SlurStyle,
  StemDirection,
  StemMark,
  StressType,
  SwellShape,
  TextPlacement,
  TextStyle,
  TieStyle,
  TremoloLabel,
  TremoloValue,
  TrillContinuationMode,
  TrillFinishSlur,
  TrillLineMode,
  UnpitchedPlacement,
} from '../types/theory';
import {
  ACCIDENTAL_NOTE_GAP,
  addLedgerLines,
  createGraceNotesSvg,
  createNoteSvg,
  createSempreArpeggiandoText,
  createTrillFinishNotesSvg,
  GRACE_MAIN_GAP_PX,
  graceHeadLeftOverhangsPx,
  graceListToAttr,
  NOTE_HEAD_Y_OFFSET_CORRECTION,
  NOTE_SCALE,
  noteHeadCenter,
  noteHeadGeometry,
  noteHeadLeftOverhangPx,
  parseAccidentalType,
  parseArpeggio,
  parseArticulation,
  parseBendShape,
  parseBreathMark,
  parseConnectorRole,
  parseDynamicMarking,
  parseGlissandoHint,
  parseGlissandoShape,
  parseGraceArticulations,
  parseGraceDuration,
  parseGraceNoteheads,
  parseGraceNotes,
  parseGraceOctaves,
  parseGraceQuarterTones,
  parseGraceSlur,
  parseGraceType,
  parseHairpinKind,
  parseNote,
  parseNotehead,
  parseOctaveContinuationMode,
  parseOctaveDisplayMode,
  parseOctaveShiftAmount,
  parseQuarterTone,
  parseSlurStyle,
  parseStemDirection,
  parseStress,
  parseSwellShape,
  parseTieStyle,
  parseTieValue,
  parseTremolo,
  parseTremoloLabel,
  parseTremoloTuplet,
  parseTrillContinuationMode,
  parseTrillFinishSlur,
  parseTrillLineMode,
} from '../utils';
import {
  CHORD_TAGS,
  isChordNodeName,
  MUSIC_NOTE,
  MUSIC_TREMOLO,
  MUSIC_TREMOLO_NODE,
  NOTE_EVENTS,
  OCTAVES,
  STAFF_TAGS,
  STEM_MARKS,
  TREMOLO_LABELS,
} from '../utils/consts';
import { MaybeHTMLElement } from '../utils/maybeHTMLElement';
import {
  isAccidentalReminder,
  parseAccidentalReminder,
  parseDuration,
  parseFingeringDirection,
  parseHarmonicSeriesRoot,
  parseNoteSize,
  parseSignDirection,
  parseSignLine,
  parseSlideDirection,
  parseSlideStyle,
  parseStemMark,
  parseTextPlacement,
  parseTextStyle,
  parseUnpitched,
  resolveNoteSize,
  warnIfInvalidDuration,
} from '../utils/parsers';
import {
  cueLeftShiftPx,
  NOTE_SVG_WIDTH,
  noteAugmentationDotLayout,
  noteSizeScale,
  stemTipPosition,
} from '../utils/svgCreator/note';
import { techniqueTextLabel } from '../utils/svgCreator/techniqueLabel';
import { upgradeShadowedProperties } from '../utils/upgradeShadowedProperties';

/**
 * A single note: notehead, stem, flag, ledger lines, plus optional
 * articulations, dynamics, hairpins, ties/slurs and grace notes. Renders
 * standalone or, inside a `<music-staff>`, is positioned and beamed by the
 * staff.
 *
 * @customElement music-note
 * @attr {Note} note - Pitch letter with optional accidental, e.g. `C`, `F#`, `Bb`.
 * @attr {QuarterTone} quarter-tone - `up` / `down`: raises or lowers `note` by a quarter-tone, drawn as an arrow on its accidental (on a natural for a plain letter). On a note slotted in a chord it marks just that tone.
 * @attr {Octave} octave - Scientific-pitch octave (2–6). Falls back to the staff's clef range when unset.
 * @attr {DurationType} duration - Note value: `whole`, `half`, `quarter`, `eighth`, `sixteenth`, …, optionally dotted with a `dotted-`, `double-dotted-` or `triple-dotted-` prefix (`dotted-quarter`). Defaults to `quarter`.
 * @attr {'start' | 'continue' | 'end' | 'laissez-vibrer'} tie - Start or end of a tie to the same pitch, `continue` for the middle of a tie chain (tied into and on to the next), or `laissez-vibrer` (alias `lv`) for an open-ended "let ring" tie.
 * @attr {boolean} lv-label - Draw an `l.v.` label on a `tie="laissez-vibrer"` tie.
 * @attr {'start' | 'end'} slur - Marks this note as the start or end of a slur.
 * @attr {'start' | 'end'} glissando - Marks this note as the start or end of a glissando or pitch bend: a line between two pitches, beside their noteheads.
 * @attr {'white-key' | 'black-key' | 'gliss'} glissando-hint - Text above the line of a `glissando="start"`: which keys it slides across ("white-note gliss." / "black-note gliss."), or plain "gliss.".
 * @attr {'straight' | 'dip' | 'wave'} glissando-shape - Contour of the line a `glissando="start"` draws: `dip` sinks a little and returns, `wave` oscillates. Defaults to `straight`.
 * @attr {string} glissando-label - Text above the stave over this note: `gliss` ("gliss.", for a passage with no line), `quasi-gliss` ("quasi gliss."), `chrom` / `chromatic` (above the first grace note when there are grace notes), `lip`, `bend`, `half-valve` ("half-valve gliss."), `harm` / `harmonic` / `overtone` ("harm. gliss." etc., in italics), or any other text drawn as written, `|` starting a new line and `_…_` in italics. It shifts left rather than run past the bar.
 * @attr {string} technique-text - Technique text over the note (`sing`, `hum`, `key slaps`, any instruction), `|` starting a new line and `_…_` switching style (italic in upright text, upright in italic text; `\_` is a literal underscore). It starts at the head (the first grace note's, with grace notes) and may run on over later bars of its row, up to the next technique text of the staff; past the row's end it shifts left, then wraps. In text of several lines an opening quote or bracket hangs left of the margin.
 * @attr {TextPlacement} technique-text-placement - `below` draws the technique text under the stave, beneath what is drawn there but above the dynamics (and a vocal staff's lyrics). Defaults to `above`.
 * @attr {TextStyle} technique-text-style - `italic` sets the technique text in italics. Defaults to `normal` (upright).
 * @attr {string} dynamic-text - Italic text straight after the dynamic, on its baseline (", ma distinto"). It moves with the marking and runs on over later bars of its row. Needs `dynamic`.
 * @attr {'up' | 'down' | 'dip' | 'wave'} bend - A pitch bend: a line after this note, ending inside its own duration. `up` / `down` slide away, `dip` sinks a little and returns, `wave` oscillates. Ignored, with a warning, beside `glissando="start"`, on a `<music-tremolo>` member and on a triangle notehead. On a note slotted in a chord it bends just that tone, whatever the chord's own `bend`.
 * @attr {Note} bend-to - The pitch the bend runs to, in the octave nearest this note: a small notehead in parentheses at the end of the line. Alone, it draws a straight line there.
 * @attr {string} bend-contour - Approximate pitches a free line passes through after the note, comma-separated with their octaves (`G5,B4,D6`; an accidental is ignored): evenly spaced along the line, the last at its end, joined by a smooth curve that is level at each peak and trough. One pitch draws a straight line. `bend` beside it is ignored, with a warning; `bend-to` becomes its last point, drawn in parentheses. On a note slotted in a chord it bends just that tone. Allowed on an unpitched note.
 * @attr {QuarterTone} bend-to-quarter-tone - `up` / `down`: raises or lowers `bend-to` by a quarter-tone.
 * @attr {string} for - `id` of the matching start element, to disambiguate interleaved same-kind ties/slurs/glissandi.
 * @attr {DynamicMarking} dynamic - Dynamic marking under the note (`p`, `mf`, `ff`, `sfz`, …).
 * @attr {SwellShape} swell - A swell under this note over its tie chain (just its own value when untied): bare or `both` draws `< >`, louder to the middle and softer after it; `crescendo` or `diminuendo` draws that wedge alone. On a note tied into, it covers the rest of the chain; with swells on two notes of one chain, the earlier wins. Inside a `<music-composition>` it crosses barlines and system breaks. A hairpin starting, ending or running over any note of the chain wins.
 * @attr {string} phonemes - Vowels or phonemes to form while the note sounds, below the stave in square brackets: `,` separates them (`i,u`), `>` (or `→`) joins them with an arrow (`oo>ah`), and a trailing `>` leads to the next note's first phoneme, over a barline too. The first stands under the head; with an arrow out they are spaced evenly toward the next phoneme, else the last ends with the note's value.
 * @attr {DynamicMarking} dynamic-end - A second dynamic at the end of the note's span (its tie chain's, with `swell`), just before the next entry or the barline. A `swell` ends before it.
 * @attr {boolean} dynamic-shared - Marks `dynamic`, and any hairpin this note starts, as applying to both hands: the ancestor `<music-measure>` draws them centered in the gap between this staff and its next/previous sibling staff, clear of any beam, instead of at this staff's own local placement. The hairpin may end on either staff. Requires a `<music-measure>` ancestor with an adjacent staff; on a lone staff the marking is not drawn and the hairpin keeps the staff's own placement.
 * @attr {boolean} dynamic-reminder - Draws `dynamic` in brackets, "(f)", as a reminder, e.g. at the start of a repeated section. Needs `dynamic`.
 * @attr {AccidentalReminder} accidental-reminder - Shows the accidental already in force as a reminder, e.g. at the start of a repeated section: bare or `bracketed` in parentheses, "(♮)", `plain` without. An accidental that is required anyway draws plainly.
 * @attr {UnpitchedPlacement} unpitched - Marks an unpitched sound (breath, key or valve noise): no accidental or ledger line, and no effect on later accidentals. `top` draws it in the space above the stave, `bottom` below it, and bare or `written` at its `note`/`octave` (which `top` and `bottom` don't need). Ignored on a triangle notehead. Its grace notes stand at the same place.
 * @attr {string} sign - Comma-separated signs above the note, stacked upward in that order: `circle` ○ (a harmonic, two for a double harmonic; horn open; a bright timbre), `filled` ● (a dark timbre), `half` ◑ (between them), `plus` + (a key slap or clapped key; horn stopped), `cross` × (a key slap), `circle-plus` ⊕ (horn half-stopped). Always above, outside an articulation there (`articulation="tenuto" sign="plus"` draws ±), clear of the stave; the signs of neighbouring notes line up level. Unknown entries are dropped with a warning; on a chord's own note it is ignored (set it on the chord). The property is a `NoteSign[]`.
 * @attr {HarmonicSeriesRoot} harmonic-series - The root of the harmonic series a passage is played on, above the stave from the note's leftmost ink: a pitch letter (`Eb`, `F`, a horn's fundamental, its accidental drawn small) or a slide position `I`–`VII`. Closed by `harmonic-series-stop`, a dashed line runs from it to a hook after the stop, over barlines and system breaks too (the label is restated in brackets on a new system); with no stop it is a label alone, ending at the next one.
 * @attr {boolean} harmonic-series-stop - Ends the open `harmonic-series` passage on this note (inclusive), drawing its dashed line. One with nothing open warns.
 * @attr {SlideDirection} slide-in - A jazz slide into the note: `up` from below (a scoop or rip), `down` from above (a plop), ending just before the note's leftmost ink. On a chord's note it leads into that tone alone. Dropped, with a warning, on a note tied into or ending a glissando.
 * @attr {SlideDirection} slide-out - A jazz slide out of the note: `down` (a fall or fall off) or `up` (a doit), leaving just after the head, dots and flag. It shortens to fit before the next entry, down to 60% of its length, past which it is dropped with a warning; also dropped beside a bend or glissando, or where a tie runs on.
 * @attr {SlideStyle} slide-in-style - `curved` (default) or `wavy`, a sawtooth along a longer diagonal (a rip).
 * @attr {SlideStyle} slide-out-style - `curved` (default) or `wavy`, a sawtooth along a longer diagonal (a long fall off).
 * @attr {SignLine} sign-line - `start` (on a note with signs) holds its top sign over a passage with a line after it; `end` on a later note of the voice closes the line with a hook, over barlines and system breaks too (the sign is drawn again on a new system). A line with no end stops on the last note, with a warning.
 * @attr {boolean} sign-arrow - An arrow from this note's signs (or from over its head, with none) to the next note's signs in the voice, past rests: a gradual change of hand position. A next note without signs draws no arrow, with a warning.
 * @attr {SignDirection} sign-direction - `vertical` (default) stacks the signs upward; `horizontal` sets them side by side in list order (`circle,plus` draws ○+, a sudden change), and the note keeps room for the row's width.
 * @attr {boolean} sign-trill - A wavy line after the signs to the end of the note's tie chain: a trill between the hand positions they show. Needs a sign; with `trill` only the trill is drawn.
 * @attr {string} fingering - A fingering diagram at the note: keys `o` (open ○), `x` (closed ●) and `h` (half open ◑), comma-separated, `|` starting a new group (e.g. left hand | right hand): `fingering="x,x,o|x,h,o"`. Drawn above the note, over its signs, or below the stave with `fingering-placement="below"`; a short rule separates the groups. Unknown keys and empty groups are dropped with a warning.
 * @attr {FingeringDirection} fingering-direction - `vertical` (default) stacks the keys top to bottom; `horizontal` runs them left to right (the flute), and the note keeps room for the diagram's width.
 * @attr {TextPlacement} fingering-placement - `above` (default) or `below` the note.
 * @attr {string} fingering-ref - A label in a circle (an ellipse when long) above the note, over its signs and diagram: a fingering numbered in a chart elsewhere.
 * @attr {StemMark} stem-mark - `cross` draws a small × through the stem, near its end: air blown through the instrument with the given fingering. `multiphonic` draws an M there: a multiphonic on the written pitch. With tremolo strokes either stands between them and the head.
 * @attr {NoteSize} size - `cue` draws the note at ¾ size (head, stem, tails, beams, dots, accidental and marks), e.g. for sung or hummed pitches; the head keeps its place on the stave. Unset, a note takes its `<music-voice>`'s `size`. A cue note never beams with a full-size one. On a chord's own note it is ignored: set it on the chord.
 * @attr {'start' | 'end'} crescendo - Start or end of a crescendo hairpin spanning to another note.
 * @attr {'start' | 'end'} decrescendo - Start or end of a decrescendo hairpin.
 * @attr {'start' | 'end'} diminuendo - Alias of `decrescendo`.
 * @attr {ArticulationType} articulation - Articulation/accent mark, e.g. `staccato`, `accent`, `marcato-tenuto`, `fermata`.
 * @attr {'stressed' | 'unstressed'} stress - Schoenberg stress mark.
 * @attr {ArpeggioType} arpeggio - Arpeggio sign left of the note: `up`, `up-arrow`, `down`, or `non-arpeggiate` (square bracket).
 * @attr {string} arpeggio-for - `id` of the upper-staff element this note continues an unbroken cross-staff arpeggio from.
 * @attr {'crescendo' | 'diminuendo'} arpeggio-hairpin - A dynamic change during the roll: a vertical hairpin drawn left of the arpeggio sign. Honoured only with a rolled `arpeggio` (`up` / `up-arrow` / `down`).
 * @attr {DynamicMarking} arpeggio-hairpin-from - Dynamic letter at the start of the roll (bottom end for an upward roll), placed outside the staff.
 * @attr {DynamicMarking} arpeggio-hairpin-to - Dynamic letter at the end of the roll (top end for an upward roll), placed outside the staff.
 * @attr {'start' | 'end'} arpeggiate - Marks the start or end of a `sempre arpeggiando` passage (every chord in it rolls unless it sets its own `arpeggio`).
 * @attr {string} grace - Comma-separated grace-note pitches preceding this note, e.g. `"F#,G"`. The property also accepts a `Note[]`.
 * @attr {string} grace-octave - Comma-separated octaves aligned by index with `grace`; empty slots use this note's octave. The property also accepts an `(Octave | null)[]`.
 * @attr {string} grace-quarter-tone - Comma-separated quarter-tones (`up` / `down`) aligned by index with `grace`, e.g. `"up,,down"`; an empty slot is an ordinary pitch. The property also accepts a `(QuarterTone | null)[]`.
 * @attr {string} grace-articulation - Comma-separated per-grace articulation aligned by index with `grace`; empty slots mean none. The property also accepts an `(ArticulationType | null)[]`.
 * @attr {'acciaccatura' | 'appoggiatura' | 'trill'} grace-type - Grace-note style. `trill` is a plain unslashed notehead (unlike `acciaccatura`'s crossed-through slash), for a leading grace note that introduces a trill. Defaults to `acciaccatura`.
 * @attr {GraceDuration} grace-duration - Note value drawn for the grace notes.
 * @attr {'auto' | 'none'} grace-slur - Whether to draw the slur from the grace group to the main note. Defaults to `auto`.
 * @attr {DynamicMarking} grace-dynamic - A single dynamic for the whole grace group, independent of `dynamic`.
 * @attr {boolean} trill - Marks a trill start: draws the "tr" sign above the stave. Requires a staff (absent on a standalone note). The wavy line spans forward through this note's own `tie` chain — set `trill` once, not on every tied note.
 * @attr {TrillLineMode} trill-line - `auto` (default) draws the wavy extension line, matching standard practice; `none` suppresses it (e.g. bare sign only on an isolated, untied note-value); `double` draws two lines after the sign, a double trill.
 * @attr {boolean} trill-stop - Draws a vertical end-notch here instead of letting the line run to the next notehead.
 * @attr {ConventionalAccidentalType} trill-accidental - Overrides only the accidental of the trilling (auxiliary) pitch — normally the diatonic upper neighbor as modified by the key signature. Never changes the letter itself. Ignored (with a warning) when `trill-note` is also set.
 * @attr {Note} trill-note - Full override of the trilling pitch (letter + accidental), rendered as a small written notehead in parentheses after the main notehead — required when the trilling pitch shares this note's own letter (a chromatic/semitone trill) or otherwise isn't the plain diatonic neighbor. Wins over `trill-accidental` when both are set.
 * @attr {QuarterTone} trill-quarter-tone - `up` / `down`: raises or lowers the trilling pitch by a quarter-tone, whether it comes from `trill-note`, `trill-accidental` or the diatonic neighbor.
 * @attr {'bracketed' | 'line-only'} trill-continuation - Controls a trill's line restatement after a system break, once its tie chain has carried it there. `bracketed` (default) redraws the sign in parentheses; `line-only` resumes with no restated sign. Ignored at an ordinary same-row barline (always resumes silently there). Meaningful only on the note that started the trill.
 * @attr {string} trill-finish - Comma-separated grace-note pitch(es) placed *after* this note (a trill's finishing/closing figure), e.g. `"F#,G"`. The property also accepts a `Note[]`. Always a plain unslashed notehead (no `grace-type` equivalent).
 * @attr {string} trill-finish-octave - Comma-separated octaves aligned by index with `trill-finish`; empty slots use this note's octave. The property also accepts an `(Octave | null)[]`.
 * @attr {string} trill-finish-quarter-tone - Comma-separated quarter-tones aligned by index with `trill-finish`, as `grace-quarter-tone`.
 * @attr {'none' | 'to-main' | 'to-next' | 'both'} trill-finish-slur - Which slur(s) the finishing grace note(s) draw: back to this note (`to-main`, default), forward to the next note/chord (`to-next`), `both`, or `none`.
 * @attr {OctaveShiftAmount} octave-shift - Starts (or, if the same value as an already-open span, continues) an octave-transposition span at this note: `8va`/`15ma`/`22ma` shift the written pitch up, `8vb`/`15mb`/`22mb` shift it down. Requires a staff (absent on a standalone note).
 * @attr {OctaveDisplayMode} octave-mode - Set on the note that starts an octave-transposition span: `col` renders the span's label as prose ("col 8va"/"col 8va bassa" for the matching amount) instead of a bare numeral. Defaults to `sign`. Meaningless without a matching `octave-shift`.
 * @attr {boolean} octave-stop - Closes the currently open octave-transposition span at this note (inclusive).
 * @attr {boolean} loco - Closes the currently open octave-transposition span at this note, adding a "loco" label alongside the closing corner. With no open span, renders a standalone "(loco)" reminder instead.
 * @attr {'bracketed' | 'line-only'} octave-continuation - Controls an octave-transposition span's numeral restatement after a system break. `bracketed` (default) redraws it in parentheses; `line-only` resumes with no restated numeral. Ignored at an ordinary same-row barline (always resumes silently there). Meaningful only on the note that started the span.
 * @attr {string} beam-group - `id` shared by every note/chord/rest across a measure's two adjacent grand-staff staves that joins one cross-staff double-stemmed beam group. Requires a `<music-measure>` ancestor with an adjacent staff (absent on a standalone note). Ignored, with a warning, on a `triangle-up`/`triangle-down` note.
 * @attr {string} shared-stem-for - `id` of the other-staff note/chord this one shares a single stem with (both hands occasionally playing the same beat simultaneously in otherwise single-part writing). Requires a `<music-measure>` ancestor with an adjacent staff (absent on a standalone note).
 * @attr {string} slur-group - `id` shared by every breakpoint note of one continuous multi-leg cross-staff phrase slur (only the first/last note of each leg — never the notes still covered by their own staff's ordinary beam); consecutive members, ordered by real rendered position, are each connected by their own slur curve. Requires a `<music-measure>` or `<music-composition>` ancestor (absent on a standalone note).
 * @attr {NoteheadType} notehead - Notehead shape: `normal` (default); `x` ("x-head", circled at half-note length and longer — a dead / muted (ghost) note, cymbal or cross-stick, spoken text, indefinite pitch); `x-plain` (a cross never circled, for multiphonics); `diamond` (black or white by duration — guitar harmonics, silently depressed piano keys); `diamond-white` (white at every duration — the "harmonic" notehead for bowed strings and woodwinds, also multiphonics and unvoiced vocal sounds); `triangle-up` / `triangle-down` ("highest / lowest possible note"). A triangle ignores `note`/`octave`: inside a staff it is placed outside the stave (or beyond the run of notes it follows), never takes ledger lines, an accidental or a beam, and its stem always points away from its tip. Standalone, a triangle draws at the note's own position. `none` draws the stem alone, from where the head would stand (key clicks, clapped keys): no head, ledger line, accidental, dot or arpeggio, while the pitch still sets the stem and beam; it needs a stem, so a semibreve warns.
 * @attr {string} grace-notehead - Comma-separated `NoteheadType` per grace note, aligned by index with `grace`; empty slots are `normal`. Triangles and `none` are not supported on grace notes. The property also accepts a `(NoteheadType | null)[]`.
 * @attr {TremoloValue} tremolo - Single-note tremolo: `1`–`4` strokes through the stem (each stroke halves the repeated value, on top of the note's own tails or beams), or `unmeasured` for the standard unmeasured indication (three beams' worth, counting the note's own). A semibreve takes them above or below its head. The stem lengthens to carry them. Ignored on a `<music-tremolo>` member.
 * @attr {number} tremolo-tuplet - Tuplet numeral for a measured tremolo, drawn beyond the stem's end: the number of notes the note stands for (`3`, `5`, `6`, …). Needs a `tremolo` stroke count.
 * @attr {TremoloLabel} tremolo-label - Technique label above the stave: `trem` ("trem.") marks the start of an unmeasured tremolo passage, `non-trem` ("non trem.") the first measured or plain note after one; `valve-trem` ("valve trem.") a tremolo between fingerings of one pitch; `flz` / `flt` / `frull` mark a flutter-tongued single-note tremolo and run on over later tremolos until `ord` / `nat` / `norm` ("ord.") or another label, which goes on the ordinary note a flutter-tongued tie runs into.
 * @attr {BreathMark} breath-mark - A breath after this note: `tick` (✓, a break in the sound) or `comma` (a short pause or lift). Drawn above the stave in the gap before the next entry; standalone, just after the note.
 * @attr {boolean} articulation-repeat - Draws the articulation's length mark (staccato, staccatissimo, tenuto, portato, tenuto-staccatissimo) once per repetition of a measured tremolo, in a row centred on the head; a row of more than 32 draws the mark once. Accents, fermatas and stress marks stay single.
 * @attr {TieStyle} tie-style - `dotted` draws the tie this note starts as a dotted line, as some editions do for unmeasured tremolos; the tied-in note then repeats its accidental across a barline. Defaults to `solid`.
 * @attr {SlurStyle} slur-style - `dotted` draws the slur this note starts as a dotted line, to mark phrase structure apart from a legato slur. Defaults to `solid`.
 * @attr {StemDirection} stem-direction - Forces this note's stem direction (`up`/`down`), overriding the pitch-driven default. Unset (default) leaves the pitch, voice or beam-group default. On a beamed note, it applies to every note of that same-staff beam, since one beam has one stem direction; if notes of one beam force different directions, the first wins and a warning is logged.
 *
 * @example
 * <music-staff clef="treble" time="4/4">
 *   <music-note note="C" octave="5" duration="quarter" articulation="staccato"></music-note>
 *   <music-note note="E" octave="5" duration="eighth"></music-note>
 * </music-staff>
 */
export class NoteElement extends MaybeHTMLElement implements INoteElement {
  static get observedAttributes(): string[] {
    return [
      'duration',
      'note',
      'octave',
      'for',
      'tie',
      'lv-label',
      'slur',
      'glissando',
      'glissando-hint',
      'glissando-shape',
      'glissando-label',
      'technique-text',
      'technique-text-placement',
      'technique-text-style',
      'dynamic-text',
      'dynamic-end',
      'bend',
      'bend-to',
      'bend-to-quarter-tone',
      'bend-contour',
      'dynamic',
      'dynamic-shared',
      'dynamic-reminder',
      'accidental-reminder',
      'quarter-tone',
      'crescendo',
      'decrescendo',
      'diminuendo',
      'articulation',
      'stress',
      'arpeggio',
      'arpeggio-for',
      'arpeggio-hairpin',
      'arpeggio-hairpin-from',
      'arpeggio-hairpin-to',
      'arpeggiate',
      'grace',
      'grace-octave',
      'grace-quarter-tone',
      'grace-articulation',
      'grace-type',
      'grace-duration',
      'grace-slur',
      'grace-dynamic',
      'trill',
      'trill-line',
      'trill-stop',
      'trill-accidental',
      'trill-note',
      'trill-quarter-tone',
      'trill-continuation',
      'trill-finish',
      'trill-finish-octave',
      'trill-finish-quarter-tone',
      'trill-finish-slur',
      'octave-shift',
      'octave-mode',
      'octave-stop',
      'loco',
      'octave-continuation',
      'beam-group',
      'shared-stem-for',
      'slur-group',
      'stem-direction',
      'notehead',
      'unpitched',
      'stem-mark',
      'sign',
      ...SIGN_LAYOUT_ATTRIBUTES,
      ...HARMONIC_SERIES_ATTRIBUTES,
      ...SLIDE_ATTRIBUTES,
      'fingering',
      'fingering-direction',
      'fingering-placement',
      'fingering-ref',
      'size',
      'grace-notehead',
      'tremolo',
      'tremolo-tuplet',
      'tremolo-label',
      'articulation-repeat',
      'tie-style',
      'slur-style',
      'breath-mark',
      'swell',
      'phonemes',
    ];
  }

  #stemUp = true;
  #stemExtension = 0;
  #dottedTieAcrossBarline = false;
  #trillSignExtraLift = 0;
  #markPlacement: MarkPlacement | null = null;
  #articulationStemAnchorBeamLevels: number | null = null;
  #augmentationDotRows: number[] | null = null;
  #unisonPart: UnisonPart | null = null;
  #augmentationDotShiftPx = 0;
  #noFlags = false;
  #nominalStaffY: number | null = null;
  #lastNoteheadWarning: string | null = null;
  #noStem = false;
  #renderArpeggioSign = true;
  #impliedArpeggio: ArpeggioType | null = null;
  // undefined = no override, infer accidental from the `note` suffix;
  // null = explicit override, suppress the accidental; value = explicit override, force this symbol
  #showAccidental: AccidentalType | null | undefined = undefined;
  #accidentalParenthesized = false;
  #staffY: number | null = null;
  #pitchless = false;
  #resolvedGraceAccidentals: (AccidentalType | null)[] | null = null;
  #resolvedTrillFinishAccidentals: (AccidentalType | null)[] | null = null;
  #resolvedTrillPitch: ResolvedTrillPitch | null = null;
  #batchDepth = 0;
  #renderPending = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // Every read of this element's own attributes goes through these, so a
  // subclass can withhold attributes it doesn't support.
  // A rhythm line's note reads only what the line draws.
  protected readAttribute(name: string): string | null {
    return this.#ignores(name) ? null : this.getAttribute(name);
  }

  protected readsAttribute(name: string): boolean {
    return !this.#ignores(name) && this.hasAttribute(name);
  }

  #ignores(name: string): boolean {
    return (
      this.#pitchless &&
      !rhythmLineDraws(name, (other) => this.getAttribute(other))
    );
  }

  get duration(): DurationType {
    return parseDuration(this.readAttribute('duration')) ?? 'quarter';
  }

  set duration(value: DurationType) {
    this.setAttribute('duration', value);
  }

  get note(): Note {
    return (
      (this.readAttribute('note') as Note | null) ??
      this.staffPosition?.note ??
      'C'
    );
  }

  set note(value: Note | null | undefined) {
    if (value == null || value === undefined) {
      this.removeAttribute('note');
    } else {
      this.setAttribute('note', value);
    }
  }

  get quarterTone(): QuarterTone | null {
    return parseQuarterTone(this.readAttribute('quarter-tone'));
  }
  set quarterTone(value: QuarterTone | null) {
    if (value === null) {
      this.removeAttribute('quarter-tone');
    } else {
      this.setAttribute('quarter-tone', value);
    }
  }

  get octave(): Octave | null {
    const attribute = this.readAttribute('octave');
    if (attribute === null) {
      return this.staffPosition?.octave ?? null;
    }
    const parsed = Number(attribute) as Octave;
    return OCTAVES.includes(parsed) ? parsed : null;
  }

  set octave(val: Octave | null | undefined) {
    if (val === null || val === undefined) {
      this.removeAttribute('octave');
    } else {
      this.setAttribute('octave', String(val));
    }
  }

  // A fixed position used where `note`/`octave`/`notehead` aren't authored;
  // a drum note supplies its instrument's.
  protected get staffPosition(): StaffPosition | null {
    return null;
  }

  get stemUp(): boolean {
    return forcedStemUp(this.notehead) ?? this.#stemUp;
  }
  set stemUp(v: boolean) {
    this.#stemUp = v;
    this.#scheduleRender();
  }

  get stemExtension(): number {
    return this.#stemExtension;
  }
  set stemExtension(v: number) {
    if (v === this.#stemExtension) {
      return;
    }
    this.#stemExtension = v;
    this.#scheduleRender();
  }

  get trillSignExtraLift(): number {
    return this.#trillSignExtraLift;
  }
  set trillSignExtraLift(v: number) {
    if (v === this.#trillSignExtraLift) {
      return;
    }
    this.#trillSignExtraLift = v;
    this.#scheduleRender();
  }

  // Where the staff puts this element's signs and fingering; null standalone.
  get markPlacement(): MarkPlacement | null {
    return this.#markPlacement;
  }
  set markPlacement(v: MarkPlacement | null) {
    const current = this.#markPlacement;
    if (
      v === current ||
      (v !== null && current !== null && markPlacementEquals(v, current))
    ) {
      return;
    }
    this.#markPlacement = v;
    this.#scheduleRender();
  }

  get articulationStemAnchorBeamLevels(): number | null {
    return this.#articulationStemAnchorBeamLevels;
  }
  set articulationStemAnchorBeamLevels(v: number | null) {
    if (v === this.#articulationStemAnchorBeamLevels) {
      return;
    }
    this.#articulationStemAnchorBeamLevels = v;
    this.#scheduleRender();
  }

  get augmentationDotRows(): number[] | null {
    return this.#augmentationDotRows;
  }
  set augmentationDotRows(v: number[] | null) {
    const current = this.#augmentationDotRows;
    if (
      v === current ||
      (v !== null &&
        current !== null &&
        v.length === current.length &&
        v.every((row, i) => row === current[i]))
    ) {
      return;
    }
    this.#augmentationDotRows = v;
    this.#scheduleRender();
  }

  get augmentationDotShiftPx(): number {
    return this.#augmentationDotShiftPx;
  }
  set augmentationDotShiftPx(v: number) {
    if (v === this.#augmentationDotShiftPx) {
      return;
    }
    this.#augmentationDotShiftPx = v;
    this.#scheduleRender();
  }

  get unisonPart(): UnisonPart | null {
    return this.#unisonPart;
  }
  set unisonPart(v: UnisonPart | null) {
    const current = this.#unisonPart;
    if (
      v === current ||
      (v !== null && current !== null && v.omitsHead === current.omitsHead)
    ) {
      return;
    }
    this.#unisonPart = v;
    this.#scheduleRender();
  }

  get noFlags(): boolean {
    return this.#noFlags;
  }
  set noFlags(v: boolean) {
    this.#noFlags = v;
    this.#scheduleRender();
  }

  get noStem(): boolean {
    return this.#noStem;
  }
  set noStem(v: boolean) {
    this.#noStem = v;
    this.#scheduleRender();
  }

  get tie(): TieValue | null {
    return parseTieValue(this.readAttribute('tie'));
  }
  set tie(value: TieValue | null) {
    if (value == null) {
      this.removeAttribute('tie');
    } else {
      this.setAttribute('tie', value);
    }
  }

  get lvLabel(): boolean {
    return this.readsAttribute('lv-label');
  }
  set lvLabel(value: boolean) {
    if (value) {
      this.setAttribute('lv-label', '');
    } else {
      this.removeAttribute('lv-label');
    }
  }

  // see #showAccidental declaration for explanation of the three possible types.
  get showAccidental(): AccidentalType | null | undefined {
    return this.#showAccidental;
  }
  set showAccidental(value: AccidentalType | null | undefined) {
    this.#showAccidental = value;
    this.#scheduleRender();
  }

  get accidentalParenthesized(): boolean {
    return this.#accidentalParenthesized;
  }
  set accidentalParenthesized(value: boolean) {
    this.#accidentalParenthesized = value;
    this.#scheduleRender();
  }

  get staffY(): number | null {
    return this.#staffY;
  }
  set staffY(value: number | null) {
    this.#staffY = value;
    this.#scheduleRender();
  }

  /**
   * Set by a staff for its rhythm line's note: it has no pitch, so no
   * accidental or ledger line, and the staff draws its signs under the line.
   */
  get pitchless(): boolean {
    return this.#pitchless;
  }
  set pitchless(value: boolean) {
    if (value !== this.#pitchless) {
      this.#pitchless = value;
      this.#scheduleRender();
    }
  }

  get nominalStaffY(): number | null {
    return this.#nominalStaffY;
  }
  set nominalStaffY(value: number | null) {
    this.#nominalStaffY = value;
    this.#scheduleRender();
  }

  get slur(): ConnectorRole | null {
    return parseConnectorRole(this.readAttribute('slur'));
  }
  set slur(value: ConnectorRole | null) {
    if (value == null) {
      this.removeAttribute('slur');
    } else {
      this.setAttribute('slur', value);
    }
  }

  get glissando(): ConnectorRole | null {
    return parseConnectorRole(this.readAttribute('glissando'));
  }
  set glissando(value: ConnectorRole | null) {
    if (value == null) {
      this.removeAttribute('glissando');
    } else {
      this.setAttribute('glissando', value);
    }
  }

  get glissandoHint(): GlissandoHint | null {
    return parseGlissandoHint(this.readAttribute('glissando-hint'));
  }
  set glissandoHint(value: GlissandoHint | null) {
    if (value === null) {
      this.removeAttribute('glissando-hint');
    } else {
      this.setAttribute('glissando-hint', value);
    }
  }

  get glissandoShape(): GlissandoShape {
    return parseGlissandoShape(this.readAttribute('glissando-shape'));
  }
  set glissandoShape(value: GlissandoShape) {
    if (value === 'straight') {
      this.removeAttribute('glissando-shape');
    } else {
      this.setAttribute('glissando-shape', value);
    }
  }

  get glissandoLabel(): string | null {
    return this.readAttribute('glissando-label');
  }
  set glissandoLabel(value: string | null) {
    if (value === null) {
      this.removeAttribute('glissando-label');
    } else {
      this.setAttribute('glissando-label', value);
    }
  }

  get techniqueText(): string | null {
    return this.readAttribute('technique-text');
  }
  set techniqueText(value: string | null) {
    if (value === null) {
      this.removeAttribute('technique-text');
    } else {
      this.setAttribute('technique-text', value);
    }
  }

  get techniqueTextPlacement(): TextPlacement {
    return (
      parseTextPlacement(this.readAttribute('technique-text-placement')) ??
      'above'
    );
  }
  set techniqueTextPlacement(value: TextPlacement) {
    this.setAttribute('technique-text-placement', value);
  }

  get techniqueTextStyle(): TextStyle {
    return (
      parseTextStyle(this.readAttribute('technique-text-style')) ?? 'normal'
    );
  }
  set techniqueTextStyle(value: TextStyle) {
    this.setAttribute('technique-text-style', value);
  }

  get dynamicText(): string | null {
    const value = this.readAttribute('dynamic-text')?.trim() ?? '';
    return value === '' ? null : value;
  }
  set dynamicText(value: string | null) {
    if (value === null) {
      this.removeAttribute('dynamic-text');
    } else {
      this.setAttribute('dynamic-text', value);
    }
  }

  get bend(): BendShape | null {
    return parseBendShape(this.readAttribute('bend'));
  }
  set bend(value: BendShape | null) {
    if (value == null) {
      this.removeAttribute('bend');
    } else {
      this.setAttribute('bend', value);
    }
  }

  get bendTo(): Note | null {
    return this.unpitched === null
      ? parseNote(this.readAttribute('bend-to'))
      : null;
  }
  set bendTo(value: Note | null) {
    if (value === null) {
      this.removeAttribute('bend-to');
    } else {
      this.setAttribute('bend-to', value);
    }
  }

  get bendContour(): string | null {
    return this.readAttribute('bend-contour');
  }
  set bendContour(value: string | null) {
    if (value === null) {
      this.removeAttribute('bend-contour');
    } else {
      this.setAttribute('bend-contour', value);
    }
  }

  get bendToQuarterTone(): QuarterTone | null {
    return parseQuarterTone(this.readAttribute('bend-to-quarter-tone'));
  }
  set bendToQuarterTone(value: QuarterTone | null) {
    if (value === null) {
      this.removeAttribute('bend-to-quarter-tone');
    } else {
      this.setAttribute('bend-to-quarter-tone', value);
    }
  }

  get dynamic(): DynamicMarking | null {
    return parseDynamicMarking(this.readAttribute('dynamic'));
  }
  set dynamic(value: DynamicMarking | null) {
    if (value == null) {
      this.removeAttribute('dynamic');
    } else {
      this.setAttribute('dynamic', value);
    }
  }

  get dynamicShared(): boolean {
    return this.readsAttribute('dynamic-shared');
  }
  set dynamicShared(value: boolean) {
    if (value) {
      this.setAttribute('dynamic-shared', '');
    } else {
      this.removeAttribute('dynamic-shared');
    }
  }

  get dynamicReminder(): boolean {
    return this.readsAttribute('dynamic-reminder');
  }
  set dynamicReminder(value: boolean) {
    this.toggleAttribute('dynamic-reminder', value);
  }

  get accidentalReminder(): AccidentalReminder | null {
    return parseAccidentalReminder(this.readAttribute('accidental-reminder'));
  }
  set accidentalReminder(value: AccidentalReminder | boolean | null) {
    if (value === null || value === false) {
      this.removeAttribute('accidental-reminder');
    } else {
      this.setAttribute(
        'accidental-reminder',
        value === true || value === 'bracketed' ? '' : value
      );
    }
  }

  // Null on a triangle, which places itself.
  get unpitched(): UnpitchedPlacement | null {
    return isTriangle(this.notehead)
      ? null
      : parseUnpitched(this.readAttribute('unpitched'));
  }
  set unpitched(value: UnpitchedPlacement | boolean | null) {
    if (value == null || value === false) {
      this.removeAttribute('unpitched');
    } else {
      this.setAttribute(
        'unpitched',
        value === true || value === 'written' ? '' : value
      );
    }
  }

  get stemMark(): StemMark | null {
    return parseStemMark(this.readAttribute('stem-mark'));
  }
  set stemMark(value: StemMark | null) {
    if (value === null) {
      this.removeAttribute('stem-mark');
    } else {
      this.setAttribute('stem-mark', value);
    }
  }

  get sign(): NoteSign[] | null {
    return parseSigns(this.readAttribute('sign'));
  }
  // React sets the property, so the attribute's own string form is taken too.
  set sign(value: NoteSign[] | string | null) {
    if (value == null || value.length === 0) {
      this.removeAttribute('sign');
    } else {
      this.setAttribute(
        'sign',
        typeof value === 'string' ? value : value.join(',')
      );
    }
  }

  get signLine(): SignLine | null {
    return parseSignLine(this.readAttribute('sign-line'));
  }
  set signLine(value: SignLine | null) {
    if (value === null) {
      this.removeAttribute('sign-line');
    } else {
      this.setAttribute('sign-line', value);
    }
  }

  get signArrow(): boolean {
    return this.readsAttribute('sign-arrow');
  }
  set signArrow(value: boolean) {
    this.toggleAttribute('sign-arrow', value);
  }

  get signDirection(): SignDirection {
    return (
      parseSignDirection(this.readAttribute('sign-direction')) ?? 'vertical'
    );
  }
  set signDirection(value: SignDirection | null) {
    if (value === null) {
      this.removeAttribute('sign-direction');
    } else {
      this.setAttribute('sign-direction', value);
    }
  }

  get signTrill(): boolean {
    return this.readsAttribute('sign-trill');
  }
  set signTrill(value: boolean) {
    this.toggleAttribute('sign-trill', value);
  }

  // A sign trill drawn: one with signs and no trill.
  get drawnSignTrill(): boolean {
    return drawsSignTrill({
      signTrill: this.signTrill,
      signed: (this.sign?.length ?? 0) > 0,
      trill: this.trill,
    });
  }

  get harmonicSeries(): HarmonicSeriesRoot | null {
    return parseHarmonicSeriesRoot(this.readAttribute('harmonic-series'));
  }
  set harmonicSeries(value: HarmonicSeriesRoot | null) {
    if (value === null) {
      this.removeAttribute('harmonic-series');
    } else {
      this.setAttribute('harmonic-series', value);
    }
  }

  get slideIn(): SlideDirection | null {
    return parseSlideDirection(this.readAttribute('slide-in'));
  }
  set slideIn(value: SlideDirection | null) {
    if (value === null) {
      this.removeAttribute('slide-in');
    } else {
      this.setAttribute('slide-in', value);
    }
  }

  get slideOut(): SlideDirection | null {
    return parseSlideDirection(this.readAttribute('slide-out'));
  }
  set slideOut(value: SlideDirection | null) {
    if (value === null) {
      this.removeAttribute('slide-out');
    } else {
      this.setAttribute('slide-out', value);
    }
  }

  get slideInStyle(): SlideStyle {
    return parseSlideStyle(this.readAttribute('slide-in-style')) ?? 'curved';
  }
  set slideInStyle(value: SlideStyle | null) {
    if (value === null) {
      this.removeAttribute('slide-in-style');
    } else {
      this.setAttribute('slide-in-style', value);
    }
  }

  get slideOutStyle(): SlideStyle {
    return parseSlideStyle(this.readAttribute('slide-out-style')) ?? 'curved';
  }
  set slideOutStyle(value: SlideStyle | null) {
    if (value === null) {
      this.removeAttribute('slide-out-style');
    } else {
      this.setAttribute('slide-out-style', value);
    }
  }

  // Its slides, and why any it asks for isn't drawn (see slideDrops).
  get #resolvedSlides(): ReturnType<typeof resolveSlides> {
    if (!this.hasAttribute('slide-in') && !this.hasAttribute('slide-out')) {
      return { slides: [], warnings: [] };
    }
    const inTremolo = (element: Element | null) =>
      element?.parentElement?.nodeName === MUSIC_TREMOLO_NODE;
    return resolveSlides({
      slideIn: this.slideIn,
      slideOut: this.slideOut,
      slideInStyle: this.slideInStyle,
      slideOutStyle: this.slideOutStyle,
      bend:
        this.bend !== null || this.bendTo !== null || this.bendContour !== null,
      glissando: this.glissando,
      tie: this.tie,
      inTremolo: inTremolo(this) || inTremolo(this.parentElement),
      headless: this.notehead === 'none',
    });
  }

  get drawnSlides(): Slide[] {
    return this.#resolvedSlides.slides;
  }

  get harmonicSeriesStop(): boolean {
    return this.readsAttribute('harmonic-series-stop');
  }
  set harmonicSeriesStop(value: boolean) {
    this.toggleAttribute('harmonic-series-stop', value);
  }

  get fingering(): string | null {
    return this.readAttribute('fingering');
  }
  set fingering(value: string | null) {
    if (value == null) {
      this.removeAttribute('fingering');
    } else {
      this.setAttribute('fingering', value);
    }
  }

  get fingeringDirection(): FingeringDirection {
    return (
      parseFingeringDirection(this.readAttribute('fingering-direction')) ??
      'vertical'
    );
  }
  set fingeringDirection(value: FingeringDirection | null) {
    if (value === null) {
      this.removeAttribute('fingering-direction');
    } else {
      this.setAttribute('fingering-direction', value);
    }
  }

  get fingeringPlacement(): TextPlacement {
    return (
      parseTextPlacement(this.readAttribute('fingering-placement')) ?? 'above'
    );
  }
  set fingeringPlacement(value: TextPlacement | null) {
    if (value === null) {
      this.removeAttribute('fingering-placement');
    } else {
      this.setAttribute('fingering-placement', value);
    }
  }

  get fingeringRef(): string | null {
    return parseFingeringRef(this.readAttribute('fingering-ref'));
  }
  set fingeringRef(value: string | null) {
    if (value === null) {
      this.removeAttribute('fingering-ref');
    } else {
      this.setAttribute('fingering-ref', value);
    }
  }

  // Signs and fingering, stacked outside the ink; null with none.
  get marks(): NoteMarks | null {
    if (this.#pitchless) {
      return null;
    }
    return resolveNoteMarks({
      sign: this.sign,
      signDirection: this.signDirection,
      fingering: this.fingering,
      fingeringDirection: this.fingeringDirection,
      fingeringPlacement: this.fingeringPlacement,
      fingeringRef: this.fingeringRef,
    });
  }

  // The note's own `size`, else its voice's.
  get size(): NoteSize {
    return resolveNoteSize(this.readAttribute('size'), this);
  }
  set size(value: NoteSize | null) {
    if (value == null) {
      this.removeAttribute('size');
    } else {
      this.setAttribute('size', value);
    }
  }

  #scale(): number {
    return noteSizeScale(this.size);
  }

  get crescendo(): HairpinRole | null {
    return parseConnectorRole(this.readAttribute('crescendo'));
  }
  set crescendo(value: HairpinRole | null) {
    if (value == null) {
      this.removeAttribute('crescendo');
    } else {
      this.setAttribute('crescendo', value);
    }
  }

  get decrescendo(): HairpinRole | null {
    return parseConnectorRole(this.readAttribute('decrescendo'));
  }
  set decrescendo(value: HairpinRole | null) {
    if (value == null) {
      this.removeAttribute('decrescendo');
    } else {
      this.setAttribute('decrescendo', value);
    }
  }

  // Alias for decrescendo — always mirrors it, never holds separate state.
  get diminuendo(): HairpinRole | null {
    return this.decrescendo;
  }
  set diminuendo(value: HairpinRole | null) {
    this.decrescendo = value;
  }

  get articulation(): ArticulationType | null {
    return parseArticulation(this.readAttribute('articulation'));
  }
  set articulation(value: ArticulationType | null) {
    if (value == null) {
      this.removeAttribute('articulation');
    } else {
      this.setAttribute('articulation', value);
    }
  }

  get stress(): StressType | null {
    return parseStress(this.readAttribute('stress'));
  }
  set stress(value: StressType | null) {
    if (value == null) {
      this.removeAttribute('stress');
    } else {
      this.setAttribute('stress', value);
    }
  }

  get arpeggio(): ArpeggioType | null {
    return parseArpeggio(this.readAttribute('arpeggio'));
  }
  set arpeggio(value: ArpeggioType | null) {
    if (value == null) {
      this.removeAttribute('arpeggio');
    } else {
      this.setAttribute('arpeggio', value);
    }
  }

  // `id` of the upper-staff element this element continues an unbroken
  // cross-staff arpeggio from. Resolved by the ancestor <music-measure>.
  get arpeggioFor(): string | null {
    return this.readAttribute('arpeggio-for');
  }
  set arpeggioFor(value: string | null) {
    if (value === null) {
      this.removeAttribute('arpeggio-for');
    } else {
      this.setAttribute('arpeggio-for', value);
    }
  }

  // `id` shared by every element across a measure's two adjacent grand-staff
  // staves that joins one cross-staff double-stemmed beam group. Resolved
  // by the ancestor <music-measure>.
  // Ignored on a triangle, which stands alone, and on a <music-tremolo>
  // member, which its own tremolo beams.
  get beamGroup(): string | null {
    return isTriangle(this.notehead) ||
      this.parentElement?.nodeName === MUSIC_TREMOLO_NODE
      ? null
      : this.readAttribute('beam-group');
  }
  set beamGroup(value: string | null) {
    if (value === null) {
      this.removeAttribute('beam-group');
    } else {
      this.setAttribute('beam-group', value);
    }
  }

  // `id` shared by every breakpoint note of one continuous multi-leg
  // cross-staff phrase slur. Resolved by the ancestor <music-measure> /
  // <music-composition>.
  get slurGroup(): string | null {
    return this.readAttribute('slur-group');
  }
  set slurGroup(value: string | null) {
    if (value === null) {
      this.removeAttribute('slur-group');
    } else {
      this.setAttribute('slur-group', value);
    }
  }

  get notehead(): NoteheadType {
    return this.ownNotehead ?? 'normal';
  }

  set notehead(value: NoteheadType | null) {
    if (value == null) {
      this.removeAttribute('notehead');
    } else {
      this.setAttribute('notehead', value);
    }
  }

  // The authored notehead, else the fixed position's; null leaves a chord
  // tone to the chord's own notehead.
  get ownNotehead(): NoteheadType | null {
    return (
      parseNotehead(this.readAttribute('notehead')) ??
      this.staffPosition?.notehead ??
      null
    );
  }

  // See noteHeadLeftOverhangPx.
  get headLeftOverhangPx(): number {
    return noteHeadLeftOverhangPx(
      this.stemUp,
      this.duration,
      this.notehead,
      this.#scale()
    );
  }

  get augmentationDotsRightEdgePx(): number | null {
    return (
      noteAugmentationDotLayout({
        duration: this.duration,
        stemUp: this.stemUp,
        noFlags: this.#noFlags,
        noStem: this.#noStem,
        notehead: this.notehead,
        stemExtension: this.#drawnStemExtension(),
        staffY: this.#staffY,
        rowStaffYs: this.#augmentationDotRows,
        columnShiftPx: this.#augmentationDotShiftPx,
        scale: this.#scale(),
      })?.rightEdgeX ?? null
    );
  }

  // Author override for stemUp; null leaves the pitch, voice or beam-group
  // default.
  get stemDirection(): StemDirection | null {
    return parseStemDirection(this.readAttribute('stem-direction'));
  }
  set stemDirection(value: StemDirection | null) {
    if (value === null) {
      this.removeAttribute('stem-direction');
    } else {
      this.setAttribute('stem-direction', value);
    }
  }

  // A <music-tremolo>'s own beams stand for the repetition, so a member's
  // strokes are ignored.
  get tremolo(): TremoloValue | null {
    if (this.parentElement?.nodeName === MUSIC_TREMOLO_NODE) {
      return null;
    }
    return parseTremolo(this.readAttribute('tremolo'));
  }
  set tremolo(value: TremoloValue | null) {
    if (value == null) {
      this.removeAttribute('tremolo');
    } else {
      this.setAttribute('tremolo', String(value));
    }
  }

  get tremoloTuplet(): number | null {
    return parseTremoloTuplet(this.readAttribute('tremolo-tuplet'));
  }
  set tremoloTuplet(value: number | null) {
    if (value === null) {
      this.removeAttribute('tremolo-tuplet');
    } else {
      this.setAttribute('tremolo-tuplet', String(value));
    }
  }

  get tremoloLabel(): TremoloLabel | null {
    return parseTremoloLabel(this.readAttribute('tremolo-label'));
  }
  set tremoloLabel(value: TremoloLabel | null) {
    if (value === null) {
      this.removeAttribute('tremolo-label');
    } else {
      this.setAttribute('tremolo-label', value);
    }
  }

  get articulationRepeat(): boolean {
    return this.readsAttribute('articulation-repeat');
  }
  set articulationRepeat(value: boolean) {
    this.toggleAttribute('articulation-repeat', value);
  }

  get tieStyle(): TieStyle {
    return parseTieStyle(this.readAttribute('tie-style'));
  }
  set tieStyle(value: TieStyle) {
    if (value === 'solid') {
      this.removeAttribute('tie-style');
    } else {
      this.setAttribute('tie-style', value);
    }
  }

  get slurStyle(): SlurStyle {
    return parseSlurStyle(this.readAttribute('slur-style'));
  }
  set slurStyle(value: SlurStyle) {
    if (value === 'solid') {
      this.removeAttribute('slur-style');
    } else {
      this.setAttribute('slur-style', value);
    }
  }

  get swell(): SwellShape | null {
    return parseSwellShape(this.readAttribute('swell'));
  }
  set swell(value: SwellShape | boolean | null) {
    if (value == null || value === false) {
      this.removeAttribute('swell');
    } else {
      this.setAttribute('swell', value === true ? '' : value);
    }
  }

  get phonemes(): string | null {
    return this.readAttribute('phonemes');
  }
  set phonemes(value: string | null) {
    if (value == null) {
      this.removeAttribute('phonemes');
    } else {
      this.setAttribute('phonemes', value);
    }
  }

  get dynamicEnd(): DynamicMarking | null {
    return parseDynamicMarking(this.readAttribute('dynamic-end'));
  }
  set dynamicEnd(value: DynamicMarking | null) {
    if (value === null) {
      this.removeAttribute('dynamic-end');
    } else {
      this.setAttribute('dynamic-end', value);
    }
  }

  get breathMark(): BreathMark | null {
    return parseBreathMark(this.readAttribute('breath-mark'));
  }
  set breathMark(value: BreathMark | null) {
    if (value === null) {
      this.removeAttribute('breath-mark');
    } else {
      this.setAttribute('breath-mark', value);
    }
  }

  get dottedTieAcrossBarline(): boolean {
    return this.#dottedTieAcrossBarline;
  }
  set dottedTieAcrossBarline(value: boolean) {
    if (value === this.#dottedTieAcrossBarline) {
      return;
    }
    this.#dottedTieAcrossBarline = value;
    // The staff re-resolves accidentals on a full re-layout.
    this.dispatchEvent(
      new CustomEvent(NOTE_EVENTS.NOTE_Y_CHANGE, {
        bubbles: true,
        composed: true,
      })
    );
  }

  #repeatCount(): number {
    return articulationRepeatCount({
      articulationRepeat: this.articulationRepeat,
      articulation: this.articulation,
      tremolo: this.tremolo,
      tuplet: this.tremoloTuplet,
      duration: this.duration,
    });
  }

  // Standalone, nothing else lengthens the stem for its tremolo strokes.
  #drawnStemExtension(): number {
    if (this.closest(STAFF_TAGS)) {
      return this.#stemExtension;
    }
    return unbeamedTremoloStemExtensionPx({
      tremolo: this.tremolo,
      stemMark: this.stemMark,
      duration: this.duration,
      headYs: [0],
      stemUp: this.stemUp,
      staff: null,
      stemExtensionPx: this.#stemExtension,
    });
  }

  // `id` of the other-staff element this note shares a single stem with.
  // Resolved by the ancestor <music-measure>.
  // Ignored on a <music-tremolo> member, whose stem its tremolo sets.
  get sharedStemFor(): string | null {
    return this.parentElement?.nodeName === MUSIC_TREMOLO_NODE
      ? null
      : this.readAttribute('shared-stem-for');
  }
  set sharedStemFor(value: string | null) {
    if (value === null) {
      this.removeAttribute('shared-stem-for');
    } else {
      this.setAttribute('shared-stem-for', value);
    }
  }

  // Dynamic change during the roll — a vertical hairpin left of the arpeggio
  // sign. Accepts `crescendo` / `decrescendo` (`diminuendo` normalizes to
  // `decrescendo`). Honoured only alongside a wave-variant `arpeggio`.
  get arpeggioHairpin(): HairpinKind | null {
    return parseHairpinKind(this.readAttribute('arpeggio-hairpin'));
  }
  set arpeggioHairpin(value: HairpinKind | null) {
    if (value === null) {
      this.removeAttribute('arpeggio-hairpin');
    } else {
      this.setAttribute('arpeggio-hairpin', value);
    }
  }

  get arpeggioHairpinFrom(): DynamicMarking | null {
    return parseDynamicMarking(this.readAttribute('arpeggio-hairpin-from'));
  }
  set arpeggioHairpinFrom(value: DynamicMarking | null) {
    if (value === null) {
      this.removeAttribute('arpeggio-hairpin-from');
    } else {
      this.setAttribute('arpeggio-hairpin-from', value);
    }
  }

  get arpeggioHairpinTo(): DynamicMarking | null {
    return parseDynamicMarking(this.readAttribute('arpeggio-hairpin-to'));
  }
  set arpeggioHairpinTo(value: DynamicMarking | null) {
    if (value === null) {
      this.removeAttribute('arpeggio-hairpin-to');
    } else {
      this.setAttribute('arpeggio-hairpin-to', value);
    }
  }

  // The hairpin kind actually drawn — `arpeggioHairpin` when the effective
  // arpeggio (own, implied, or the `arpeggio-for` continuation) is a rolled
  // wave; null otherwise.
  #effectiveArpeggioHairpin(): HairpinKind | null {
    const hairpin = this.arpeggioHairpin;
    if (hairpin === null) {
      return null;
    }
    const arpeggio =
      this.arpeggio ??
      this.#impliedArpeggio ??
      (this.arpeggioFor !== null ? 'up' : null);
    return arpeggio === 'up' || arpeggio === 'up-arrow' || arpeggio === 'down'
      ? hairpin
      : null;
  }

  get renderArpeggioSign(): boolean {
    return this.#renderArpeggioSign;
  }
  set renderArpeggioSign(value: boolean) {
    if (this.#renderArpeggioSign === value) {
      return;
    }
    this.#renderArpeggioSign = value;
    this.#scheduleRender();
  }

  get arpeggiate(): ConnectorRole | null {
    return parseConnectorRole(
      this.readAttribute('arpeggiate')
    ) as ConnectorRole | null;
  }
  set arpeggiate(value: ConnectorRole | null) {
    if (value == null) {
      this.removeAttribute('arpeggiate');
    } else {
      this.setAttribute('arpeggiate', value);
    }
  }

  get impliedArpeggio(): ArpeggioType | null {
    return this.#impliedArpeggio;
  }
  set impliedArpeggio(value: ArpeggioType | null) {
    if (this.#impliedArpeggio === value) {
      return;
    }
    this.#impliedArpeggio = value;
    this.#scheduleRender();
  }

  // Marks a trill start. The line spans forward through this note's own
  // `tie` chain — see NOTE_EVENTS.TRILL_ATTRIBUTE_CHANGE in
  // attributeChangedCallback.
  get trill(): boolean {
    return this.readsAttribute('trill') && this.unpitched === null;
  }
  set trill(value: boolean) {
    if (value) {
      this.setAttribute('trill', '');
    } else {
      this.removeAttribute('trill');
    }
  }

  get trillLine(): TrillLineMode {
    return parseTrillLineMode(this.readAttribute('trill-line'));
  }
  set trillLine(value: TrillLineMode) {
    this.setAttribute('trill-line', value);
  }

  get trillStop(): boolean {
    return this.readsAttribute('trill-stop');
  }
  set trillStop(value: boolean) {
    if (value) {
      this.setAttribute('trill-stop', '');
    } else {
      this.removeAttribute('trill-stop');
    }
  }

  // Overrides only the accidental of the trilling (auxiliary) pitch —
  // normally the diatonic upper neighbor as modified by the key signature.
  // Ignored (with a warning) when trill-note is also set.
  get trillAccidental(): ConventionalAccidentalType | null {
    return parseAccidentalType(this.readAttribute('trill-accidental'));
  }
  set trillAccidental(value: ConventionalAccidentalType | null) {
    if (value === null) {
      this.removeAttribute('trill-accidental');
    } else {
      this.setAttribute('trill-accidental', value);
    }
  }

  // Full override of the trilling pitch — letter and accidental — rendered
  // as a small written notehead in parentheses after the main notehead.
  // Wins over trill-accidental when both are set.
  get trillNote(): Note | null {
    return (this.readAttribute('trill-note') as Note) ?? null;
  }
  set trillNote(value: Note | null) {
    if (value === null) {
      this.removeAttribute('trill-note');
    } else {
      this.setAttribute('trill-note', value);
    }
  }

  // Applies to the trilling pitch wherever it comes from: trill-note,
  // trill-accidental or the diatonic neighbor.
  get trillQuarterTone(): QuarterTone | null {
    return parseQuarterTone(this.readAttribute('trill-quarter-tone'));
  }
  set trillQuarterTone(value: QuarterTone | null) {
    if (value === null) {
      this.removeAttribute('trill-quarter-tone');
    } else {
      this.setAttribute('trill-quarter-tone', value);
    }
  }

  // Meaningful only on the trill-starting element — controls the
  // system-break restatement, resolved by the ancestor composition.
  get trillContinuation(): TrillContinuationMode {
    return parseTrillContinuationMode(this.readAttribute('trill-continuation'));
  }
  set trillContinuation(value: TrillContinuationMode) {
    this.setAttribute('trill-continuation', value);
  }

  // Set by the staff to the resolved trilling pitch. null when not
  // trilling, or in standalone mode.
  get resolvedTrillPitch(): ResolvedTrillPitch | null {
    return this.#resolvedTrillPitch;
  }
  set resolvedTrillPitch(value: ResolvedTrillPitch | null) {
    this.#resolvedTrillPitch = value;
    this.#scheduleRender();
  }

  get grace(): Note[] | null {
    return parseGraceNotes(this.readAttribute('grace'));
  }
  // Accepts the rich array or the comma-separated attribute string (React and
  // Storybook set the JSX prop as a property, not an attribute).
  set grace(value: GraceNotesType) {
    const attr = graceListToAttr(value, parseGraceNotes);
    if (attr === null) {
      this.removeAttribute('grace');
    } else {
      this.setAttribute('grace', attr);
    }
  }

  get graceOctave(): (Octave | null)[] | null {
    return parseGraceOctaves(this.readAttribute('grace-octave'));
  }
  set graceOctave(value: GraceOctavesType) {
    const attr = graceListToAttr(value, parseGraceOctaves);
    if (attr === null) {
      this.removeAttribute('grace-octave');
    } else {
      this.setAttribute('grace-octave', attr);
    }
  }

  get graceQuarterTone(): (QuarterTone | null)[] | null {
    return parseGraceQuarterTones(this.readAttribute('grace-quarter-tone'));
  }
  set graceQuarterTone(value: GraceQuarterTonesType) {
    const attr = graceListToAttr(value, parseGraceQuarterTones);
    if (attr === null) {
      this.removeAttribute('grace-quarter-tone');
    } else {
      this.setAttribute('grace-quarter-tone', attr);
    }
  }

  get graceArticulation(): (ArticulationType | null)[] | null {
    return parseGraceArticulations(this.readAttribute('grace-articulation'));
  }
  set graceArticulation(value: GraceArticulationsType) {
    const attr = graceListToAttr(value, parseGraceArticulations);
    if (attr === null) {
      this.removeAttribute('grace-articulation');
    } else {
      this.setAttribute('grace-articulation', attr);
    }
  }

  get graceNotehead(): (NoteheadType | null)[] | null {
    return parseGraceNoteheads(this.readAttribute('grace-notehead'));
  }
  set graceNotehead(value: GraceNoteheadsType) {
    const attr = graceListToAttr(value, parseGraceNoteheads);
    if (attr === null) {
      this.removeAttribute('grace-notehead');
    } else {
      this.setAttribute('grace-notehead', attr);
    }
  }

  get graceHeadLeftOverhangsPx(): number[] {
    return graceHeadLeftOverhangsPx(
      this.graceNotehead,
      this.grace?.length ?? 0,
      this.graceDuration
    );
  }

  get graceType(): GraceType {
    return parseGraceType(this.readAttribute('grace-type')) ?? 'acciaccatura';
  }
  set graceType(value: GraceType | null) {
    if (value === null) {
      this.removeAttribute('grace-type');
    } else {
      this.setAttribute('grace-type', value);
    }
  }

  get graceDuration(): GraceDuration | null {
    return parseGraceDuration(this.readAttribute('grace-duration'));
  }
  set graceDuration(value: GraceDuration | null) {
    if (value === null) {
      this.removeAttribute('grace-duration');
    } else {
      this.setAttribute('grace-duration', value);
    }
  }

  get graceSlur(): GraceSlur {
    return parseGraceSlur(this.readAttribute('grace-slur')) ?? 'auto';
  }
  set graceSlur(value: GraceSlur | null) {
    if (value === null) {
      this.removeAttribute('grace-slur');
    } else {
      this.setAttribute('grace-slur', value);
    }
  }

  get resolvedGraceAccidentals(): (AccidentalType | null)[] | null {
    return this.#resolvedGraceAccidentals;
  }
  set resolvedGraceAccidentals(value: (AccidentalType | null)[] | null) {
    this.#resolvedGraceAccidentals = value;
    this.#scheduleRender();
  }

  get graceDynamic(): DynamicMarking | null {
    return parseDynamicMarking(this.readAttribute('grace-dynamic'));
  }
  set graceDynamic(value: DynamicMarking | null) {
    if (value === null) {
      this.removeAttribute('grace-dynamic');
    } else {
      this.setAttribute('grace-dynamic', value);
    }
  }

  // Grace note(s) placed after this note (a trill's finishing figure) —
  // same shape and fallback rules as `grace`/`graceOctave`.
  get trillFinish(): Note[] | null {
    return parseGraceNotes(this.readAttribute('trill-finish'));
  }
  set trillFinish(value: GraceNotesType) {
    const attr = graceListToAttr(value, parseGraceNotes);
    if (attr === null) {
      this.removeAttribute('trill-finish');
    } else {
      this.setAttribute('trill-finish', attr);
    }
  }

  get trillFinishOctave(): (Octave | null)[] | null {
    return parseGraceOctaves(this.readAttribute('trill-finish-octave'));
  }
  set trillFinishOctave(value: GraceOctavesType) {
    const attr = graceListToAttr(value, parseGraceOctaves);
    if (attr === null) {
      this.removeAttribute('trill-finish-octave');
    } else {
      this.setAttribute('trill-finish-octave', attr);
    }
  }

  get trillFinishQuarterTone(): (QuarterTone | null)[] | null {
    return parseGraceQuarterTones(
      this.readAttribute('trill-finish-quarter-tone')
    );
  }
  set trillFinishQuarterTone(value: GraceQuarterTonesType) {
    const attr = graceListToAttr(value, parseGraceQuarterTones);
    if (attr === null) {
      this.removeAttribute('trill-finish-quarter-tone');
    } else {
      this.setAttribute('trill-finish-quarter-tone', attr);
    }
  }

  get trillFinishSlur(): TrillFinishSlur {
    return parseTrillFinishSlur(this.readAttribute('trill-finish-slur'));
  }
  set trillFinishSlur(value: TrillFinishSlur) {
    this.setAttribute('trill-finish-slur', value);
  }

  get resolvedTrillFinishAccidentals(): (AccidentalType | null)[] | null {
    return this.#resolvedTrillFinishAccidentals;
  }
  set resolvedTrillFinishAccidentals(value: (AccidentalType | null)[] | null) {
    this.#resolvedTrillFinishAccidentals = value;
    this.#scheduleRender();
  }

  // Starts an octave-transposition span at this note. The ancestor staff
  // resolves the span over its own element stream — see
  // NOTE_EVENTS.OCTAVE_ATTRIBUTE_CHANGE in attributeChangedCallback.
  get octaveShift(): OctaveShiftAmount | null {
    return this.unpitched === null
      ? parseOctaveShiftAmount(this.readAttribute('octave-shift'))
      : null;
  }
  set octaveShift(value: OctaveShiftAmount | null) {
    if (value === null) {
      this.removeAttribute('octave-shift');
    } else {
      this.setAttribute('octave-shift', value);
    }
  }

  // Display mode for the span this note starts. Resolved to 'sign' at
  // span-open time by rules/octaveRules.ts, not here — see
  // parseOctaveDisplayMode.
  get octaveMode(): OctaveDisplayMode | null {
    return parseOctaveDisplayMode(this.readAttribute('octave-mode'));
  }
  set octaveMode(value: OctaveDisplayMode | null) {
    if (value === null) {
      this.removeAttribute('octave-mode');
    } else {
      this.setAttribute('octave-mode', value);
    }
  }

  get octaveStop(): boolean {
    return this.readsAttribute('octave-stop');
  }
  set octaveStop(value: boolean) {
    if (value) {
      this.setAttribute('octave-stop', '');
    } else {
      this.removeAttribute('octave-stop');
    }
  }

  get loco(): boolean {
    return this.readsAttribute('loco');
  }
  set loco(value: boolean) {
    if (value) {
      this.setAttribute('loco', '');
    } else {
      this.removeAttribute('loco');
    }
  }

  // Meaningful only on the octave-span-starting element — controls the
  // system-break restatement, resolved by the ancestor composition.
  get octaveContinuation(): OctaveContinuationMode {
    return parseOctaveContinuationMode(
      this.readAttribute('octave-continuation')
    );
  }
  set octaveContinuation(value: OctaveContinuationMode) {
    this.setAttribute('octave-continuation', value);
  }

  batchUpdate(fn: () => void): void {
    this.#batchDepth++;
    try {
      fn();
    } finally {
      this.#batchDepth--;
      if (this.#batchDepth === 0 && this.#renderPending) {
        this.#renderPending = false;
        this.render();
      }
    }
  }

  #scheduleRender(): void {
    if (this.#batchDepth > 0) {
      this.#renderPending = true;
    } else if (this.shadowRoot) {
      this.render();
    }
  }

  #warnedDynamicReminder = false;
  #warnedDynamicText = false;

  // A bracketed reminder needs a dynamic to bracket, and a dynamic-text a
  // dynamic to follow; each warns once until one is set.
  #warnAboutDynamicReminder(): void {
    const missing = this.dynamicReminder && this.dynamic === null;
    if (missing && this.isConnected && !this.#warnedDynamicReminder) {
      console.warn(
        `[music-note] dynamic-reminder needs a dynamic to draw in brackets`
      );
    }
    this.#warnedDynamicReminder = missing && this.isConnected;
    const textMissing = this.dynamicText !== null && this.dynamic === null;
    if (textMissing && this.isConnected && !this.#warnedDynamicText) {
      console.warn(`[music-note] dynamic-text needs a dynamic to follow`);
    }
    this.#warnedDynamicText = textMissing && this.isConnected;
  }

  connectedCallback(): void {
    upgradeShadowedProperties(this);
    this.#warnAboutTremolo(null, null);
    this.#warnAboutSlurStyle(null, null);
    this.#warnAboutGlissandoShape(null, null);
    this.#warnAboutBend(null, null);
    this.#warnAboutDynamicReminder();
    this.render();
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null
  ): void {
    if (oldValue === newValue) {
      return;
    }

    if (name === 'duration') {
      warnIfInvalidDuration(this.localName, newValue);
    }

    // `diminuendo` is rewritten to `decrescendo`, even before connecting.
    // The removeAttribute below re-enters with null, which must be a no-op.
    if (name === 'diminuendo') {
      if (newValue !== null) {
        this.setAttribute('decrescendo', newValue);
        this.removeAttribute('diminuendo');
      }
      return;
    }

    if (
      (name === 'notehead' || name === 'beam-group') &&
      isTriangle(this.notehead) &&
      this.readsAttribute('beam-group')
    ) {
      console.warn(
        `[music-note] beam-group is ignored on notehead="${this.notehead}": a triangle always stands alone.`
      );
    }

    if (name === 'notehead' || name === 'grace-notehead') {
      const warning =
        name === 'notehead'
          ? this.parentElement?.closest(CHORD_TAGS)
            ? triangleUnsupportedWarning([this.notehead], 'a chord tone')
            : null
          : graceNoteheadWarning(this.graceNotehead ?? []);
      if (warning) {
        console.warn(`[music-note] ${warning}`);
      }
    }

    this.#warnAboutTremolo(name, newValue);
    this.#warnAboutSlurStyle(name, newValue);
    this.#warnAboutGlissandoShape(name, newValue);
    this.#warnAboutBend(name, newValue);
    if (
      name === 'glissando-label' &&
      newValue !== null &&
      resolveGlissandoLabel(newValue) === null
    ) {
      console.warn(`[music-note] glissando-label is empty; drawing no label`);
    }
    const textWarning = textAttributeWarning(name, newValue);
    if (textWarning !== null) {
      console.warn(`[music-note] ${textWarning}`);
    }
    const swellWarning = swellAttributeWarning(name, newValue);
    if (swellWarning !== null) {
      console.warn(`[music-note] ${swellWarning}`);
    }
    if (name === 'phonemes') {
      const phonemeWarning = phonemesWarning(newValue);
      if (phonemeWarning !== null) {
        console.warn(`[music-note] ${phonemeWarning}`);
      }
    }
    if (name === 'sign') {
      const warning = signWarning(newValue);
      if (warning !== null) {
        console.warn(`[music-note] ${warning}`);
      }
    }
    const slideProblem = slideValueWarning(name, newValue);
    if (slideProblem !== null) {
      console.warn(`[music-note] ${slideProblem}`);
    }
    const seriesProblem = harmonicSeriesValueWarning(name, newValue);
    if (seriesProblem !== null) {
      console.warn(`[music-note] ${seriesProblem}`);
    }
    const signProblem = signValueWarning(name, newValue);
    if (signProblem !== null) {
      console.warn(`[music-note] ${signProblem}`);
    }
    const fingeringProblem =
      name === 'fingering'
        ? fingeringWarning(newValue)
        : name === 'fingering-direction' &&
          newValue !== null &&
          parseFingeringDirection(newValue) === null
        ? `fingering-direction="${newValue}" isn't vertical or horizontal; drawing it vertical`
        : name === 'fingering-placement' &&
          newValue !== null &&
          parseTextPlacement(newValue) === null
        ? `fingering-placement="${newValue}" isn't above or below; drawing it above`
        : null;
    if (fingeringProblem !== null) {
      console.warn(`[music-note] ${fingeringProblem}`);
    }
    if (
      name === 'breath-mark' &&
      newValue !== null &&
      parseBreathMark(newValue) === null
    ) {
      console.warn(
        `[music-note] breath-mark="${newValue}" is not "tick" or "comma"; ignoring it`
      );
    }

    if (!this.isConnected) {
      return;
    }

    if (
      name === 'tie' ||
      name === 'slur' ||
      name === 'lv-label' ||
      name === 'glissando' ||
      name === 'glissando-hint' ||
      name === 'glissando-shape' ||
      name === 'slur-group' ||
      name === 'tie-style' ||
      name === 'slur-style' ||
      name === 'for'
    ) {
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      if (name === 'glissando') {
        // The staff keeps room after a glissando's start.
        this.dispatchEvent(
          new CustomEvent(NOTE_EVENTS.NOTE_Y_CHANGE, {
            bubbles: true,
            composed: true,
          })
        );
      }
      return;
    }

    if (
      name === 'note' ||
      name === 'quarter-tone' ||
      name === 'octave' ||
      name === 'instrument' ||
      name === 'stem-direction'
    ) {
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.NOTE_Y_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      // Is standalone mode; if not, staff will
      // trigger a call to render() via batchUpdate()
      if (!this.closest(STAFF_TAGS)) {
        this.render();
      }
      return;
    }

    if (
      name === 'dynamic' ||
      name === 'crescendo' ||
      name === 'decrescendo' ||
      name === 'grace-dynamic' ||
      name === 'dynamic-shared' ||
      name === 'dynamic-reminder' ||
      name === 'dynamic-text'
    ) {
      this.#warnAboutDynamicReminder();
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.DYNAMIC_ATTRIBUTE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      return;
    }

    if (
      name === 'arpeggio' ||
      name === 'arpeggio-for' ||
      name === 'arpeggio-hairpin' ||
      name === 'arpeggio-hairpin-from' ||
      name === 'arpeggio-hairpin-to' ||
      name === 'arpeggiate'
    ) {
      // The ancestor measure re-resolves cross-staff arpeggio spans (and the
      // continuous hairpin); the staff re-resolves `sempre arpeggiando`
      // passages.
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.ARPEGGIO_ATTRIBUTE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      if (
        name === 'arpeggio-hairpin' &&
        newValue !== null &&
        this.#effectiveArpeggioHairpin() === null
      ) {
        console.warn(
          `[music-note] arpeggio-hairpin is set without a rolled arpeggio (up / up-arrow / down); it will not render`
        );
      }
    }

    if (
      name === 'trill' ||
      name === 'trill-line' ||
      name === 'trill-stop' ||
      name === 'trill-accidental' ||
      name === 'trill-continuation'
    ) {
      // The staff re-resolves the trill synchronously, so render() below
      // sees the fresh resolvedTrillPitch.
      if (
        name === 'trill-accidental' &&
        newValue !== null &&
        this.trillNote !== null
      ) {
        console.warn(
          `[music-note] trill-accidental is ignored when trill-note is also set`
        );
      }
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.TRILL_ATTRIBUTE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      this.render();
      return;
    }

    if (
      name === 'octave-shift' ||
      name === 'octave-mode' ||
      name === 'octave-stop' ||
      name === 'loco' ||
      name === 'octave-continuation'
    ) {
      // The ancestor staff resolves octave-transposition spans over its
      // own element stream and redraws the sign/line/corner in its own
      // overlay — nothing renders locally in this note's own shadow DOM.
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.OCTAVE_ATTRIBUTE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      return;
    }

    if (name === 'beam-group') {
      // The ancestor measure resolves cross-staff double-stemmed beam
      // groups over both staves' element streams; nothing renders locally
      // in this note's own shadow DOM.
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.BEAM_GROUP_ATTRIBUTE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      return;
    }

    if (name === 'shared-stem-for') {
      // The ancestor measure resolves shared-stem pairs across both
      // staves, suppresses each end's own local stem (noStem — that
      // property's own setter re-renders this note), and draws the real
      // connecting stem itself; nothing else to do locally here.
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.SHARED_STEM_ATTRIBUTE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      return;
    }

    if (
      name === 'accidental-reminder' ||
      name === 'arpeggio' ||
      name === 'arpeggio-for' ||
      name === 'arpeggio-hairpin' ||
      name === 'arpeggio-hairpin-from' ||
      name === 'arpeggio-hairpin-to' ||
      name === 'arpeggiate' ||
      name === 'grace' ||
      name === 'grace-octave' ||
      name === 'grace-quarter-tone' ||
      name === 'grace-articulation' ||
      name === 'grace-notehead' ||
      name === 'notehead' ||
      name === 'unpitched' ||
      name === 'stem-mark' ||
      name === 'sign' ||
      name === 'sign-line' ||
      name === 'sign-arrow' ||
      name === 'sign-direction' ||
      name === 'sign-trill' ||
      name === 'harmonic-series' ||
      name === 'harmonic-series-stop' ||
      name === 'slide-in' ||
      name === 'slide-out' ||
      name === 'slide-in-style' ||
      name === 'slide-out-style' ||
      name === 'fingering' ||
      name === 'fingering-direction' ||
      name === 'fingering-placement' ||
      name === 'fingering-ref' ||
      name === 'size' ||
      name === 'grace-type' ||
      name === 'grace-duration' ||
      name === 'grace-slur' ||
      name === 'trill-note' ||
      name === 'trill-quarter-tone' ||
      name === 'trill-finish' ||
      name === 'trill-finish-octave' ||
      name === 'trill-finish-quarter-tone' ||
      name === 'trill-finish-slur' ||
      name === 'duration' ||
      name === 'tremolo' ||
      name === 'tremolo-tuplet' ||
      name === 'tremolo-label' ||
      name === 'breath-mark' ||
      name === 'swell' ||
      name === 'phonemes' ||
      name === 'dynamic-end' ||
      name === 'glissando-label' ||
      name === 'technique-text' ||
      name === 'technique-text-placement' ||
      name === 'technique-text-style' ||
      name === 'bend' ||
      name === 'bend-to' ||
      name === 'bend-to-quarter-tone' ||
      name === 'bend-contour' ||
      name === 'articulation-repeat'
    ) {
      // Each of these changes layout (beat time, a leftward or rightward
      // footprint, stem length, what the staff clears above) or the
      // voice-combine key, so the staff re-lays out.
      if (name === 'notehead' && this.readsAttribute('beam-group')) {
        // A triangle leaves or rejoins its cross-staff beam group.
        this.dispatchEvent(
          new CustomEvent(NOTE_EVENTS.BEAM_GROUP_ATTRIBUTE_CHANGE, {
            bubbles: true,
            composed: true,
          })
        );
      }
      if (
        name === 'trill-note' &&
        newValue !== null &&
        this.trillAccidental !== null
      ) {
        console.warn(
          `[music-note] trill-accidental is ignored when trill-note is also set`
        );
      }
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.NOTE_Y_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
      // Is standalone mode; if not, staff will
      // trigger a call to render() via batchUpdate()
      if (!this.closest(STAFF_TAGS)) {
        this.render();
      }
      return;
    }

    this.render();
    if (
      (name === 'articulation' || name === 'stress') &&
      this.closest(STAFF_TAGS)
    ) {
      // What sits beyond this element's marks (a tremolo label, an ending
      // bracket) is laid out by the staff and its ancestors.
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.NOTE_Y_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
    }
  }

  #lastAttributeWarnings = new Set<string>();

  // Each warning once while it holds.
  #warnOnce(warnings: readonly string[]): void {
    for (const warning of warnings) {
      if (!this.#lastAttributeWarnings.has(warning)) {
        console.warn(`[music-note] ${warning}`);
      }
    }
    this.#lastAttributeWarnings = new Set(warnings);
  }

  #attributeWarnings(): string[] {
    const reminder = this.readAttribute('accidental-reminder');
    return [
      ...(isAccidentalReminder(reminder)
        ? []
        : [
            `accidental-reminder="${reminder}" isn't bracketed or plain; drawing it bracketed`,
          ]),
      ...(this.readAttribute('size') !== null &&
      parseNoteSize(this.readAttribute('size')) === null
        ? [`size="${this.readAttribute('size')}" isn't normal or cue`]
        : []),
      ...(this.readAttribute('size') !== null &&
      isChordNodeName(this.parentElement?.nodeName ?? '')
        ? ["size on a chord's note is ignored; set it on the chord"]
        : []),
      ...(this.readAttribute('stem-mark') !== null && this.stemMark === null
        ? [
            `stem-mark="${this.readAttribute(
              'stem-mark'
            )}" isn't ${STEM_MARKS.join(' or ')}; drawing no mark`,
          ]
        : []),
      ...(isChordNodeName(this.parentElement?.nodeName ?? '')
        ? ['sign', ...SIGN_LAYOUT_ATTRIBUTES, ...HARMONIC_SERIES_ATTRIBUTES]
            .filter((name) => this.readAttribute(name) !== null)
            .map(
              (name) =>
                `${name} on a chord's note is ignored; set it on the chord`
            )
        : signTrillWarnings({
            signTrill: this.signTrill,
            signed: (this.sign?.length ?? 0) > 0,
            trill: this.trill,
          })),
      ...this.#resolvedSlides.warnings,
      ...unpitchedWarnings({
        value: this.readAttribute('unpitched'),
        placement: parseUnpitched(this.readAttribute('unpitched')),
        notehead: this.notehead,
        ignored: ['octave-shift', 'trill', 'bend-to'].filter((name) =>
          this.readsAttribute(name)
        ),
      }),
    ];
  }

  // A value that doesn't parse warns as soon as it's set. Attributes that
  // don't fit together warn once connected, so markup built one attribute
  // at a time doesn't warn about a state it passes through.
  #warnAboutTremolo(changed: string | null, newValue: string | null): void {
    const invalid =
      newValue === null
        ? null
        : changed === 'tremolo' && parseTremolo(newValue) === null
        ? 'is not a stroke count (1–4) or "unmeasured"'
        : changed === 'tremolo-tuplet' && parseTremoloTuplet(newValue) === null
        ? 'is not a whole number of at least 2'
        : changed === 'tremolo-label' && parseTremoloLabel(newValue) === null
        ? `is not one of ${TREMOLO_LABELS.map((label) => `"${label}"`).join(
            ', '
          )}`
        : null;
    if (invalid !== null) {
      console.warn(
        `[music-note] ${changed}="${newValue}" ${invalid}; ignoring it`
      );
      return;
    }
    if (!this.isConnected) {
      return;
    }
    for (const warning of tremoloConsistencyWarnings({
      changed,
      tremolo: this.tremolo,
      tuplet: this.tremoloTuplet,
      articulationRepeat: this.articulationRepeat,
      articulation: this.articulation,
      duration: this.duration,
      label: this.tremoloLabel,
      inTremoloGroup: this.parentElement?.nodeName === MUSIC_TREMOLO_NODE,
    })) {
      console.warn(`[music-note] ${warning}`);
    }
  }

  #warnAboutGlissandoShape(
    changed: string | null,
    newValue: string | null
  ): void {
    if (
      changed !== null &&
      changed !== 'glissando-shape' &&
      changed !== 'glissando'
    ) {
      return;
    }
    if (
      changed === 'glissando-shape' &&
      newValue !== null &&
      newValue !== parseGlissandoShape(newValue)
    ) {
      console.warn(
        `[music-note] glissando-shape="${newValue}" is not "straight", "dip" or "wave"; ignoring it`
      );
      return;
    }
    if (!this.isConnected) {
      return;
    }
    const warning = glissandoShapeWarning({
      shape: this.glissandoShape,
      glissando: this.glissando,
    });
    if (warning !== null) {
      console.warn(`[music-note] ${warning}`);
    }
  }

  #lastBendWarning: string | null = null;

  // An invalid value warns as soon as it's set; what doesn't fit together
  // warns once connected.
  #warnAboutBend(changed: string | null, newValue: string | null): void {
    const invalid =
      newValue === null
        ? null
        : changed === 'bend' && parseBendShape(newValue) === null
        ? 'is not "up", "down", "dip" or "wave"'
        : changed === 'bend-to' && parseNote(newValue) === null
        ? 'is not a pitch such as "C#"'
        : changed === 'bend-to-quarter-tone' &&
          parseQuarterTone(newValue) === null
        ? 'is not "up" or "down"'
        : null;
    if (invalid !== null) {
      console.warn(
        `[music-note] ${changed}="${newValue}" ${invalid}; ignoring it`
      );
      return;
    }
    if (changed === 'bend-contour') {
      const contourWarning = bendContourWarning(newValue);
      if (contourWarning !== null) {
        console.warn(`[music-note] ${contourWarning}`);
      }
    }
    if (
      !this.isConnected ||
      (changed !== null &&
        changed !== 'bend' &&
        changed !== 'bend-to' &&
        changed !== 'bend-to-quarter-tone' &&
        changed !== 'bend-contour' &&
        changed !== 'glissando')
    ) {
      return;
    }
    const warning = bendConsistencyWarning({
      bend: this.bend,
      bendTo: this.bendTo,
      contour: parseBendContour(this.bendContour) !== null,
      glissando: this.glissando,
      isChord: false,
      inTremoloGroup: this.closest(MUSIC_TREMOLO) !== null,
      onTriangle: isTriangle(this.notehead),
      targetDirection:
        this.bendTo === null
          ? null
          : bendTargetDirection({
              bend: this.bend,
              bendTo: this.bendTo,
              bendToQuarterTone: this.bendToQuarterTone,
              note: this.note,
              octave: this.octave ?? 4,
              quarterTone: this.quarterTone,
            }),
    });
    if (warning !== null && warning !== this.#lastBendWarning) {
      console.warn(`[music-note] ${warning}`);
    }
    this.#lastBendWarning = warning;
  }

  #warnAboutSlurStyle(changed: string | null, newValue: string | null): void {
    if (
      changed !== null &&
      changed !== 'slur-style' &&
      changed !== 'slur' &&
      changed !== 'slur-group'
    ) {
      return;
    }
    if (
      changed === 'slur-style' &&
      newValue !== null &&
      newValue !== parseSlurStyle(newValue)
    ) {
      console.warn(
        `[music-note] slur-style="${newValue}" is not "solid" or "dotted"; ignoring it`
      );
      return;
    }
    if (!this.isConnected) {
      return;
    }
    const warning = slurStyleWarning({
      slurStyle: this.slurStyle,
      slur: this.slur,
      slurGroup: this.slurGroup,
    });
    if (warning !== null) {
      console.warn(`[music-note] ${warning}`);
    }
  }

  private render(): void {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- constructor attaches the shadow root
    this.shadowRoot!.innerHTML = `
      <style>
        :host { display: inline-block; width: 32px; height: 60px; overflow: visible; }
      </style>
    `;

    const notehead = this.notehead;
    const durationWarning =
      triangleDurationWarning(notehead, this.duration) ??
      headlessDurationWarning(notehead, this.duration);
    if (durationWarning && durationWarning !== this.#lastNoteheadWarning) {
      console.warn(`[music-note] ${durationWarning}`);
    }
    this.#lastNoteheadWarning = durationWarning;
    this.#warnOnce(this.#attributeWarnings());
    const stemUp = this.stemUp;
    const unpitched = this.unpitched !== null;

    let accidental: AccidentalType | undefined;
    let accidentalParenthesized = false;
    if (suppressesAccidental(notehead) || unpitched) {
      accidental = undefined;
    } else if (this.#showAccidental === undefined) {
      accidental = pitchAccidental(this.note, this.quarterTone) ?? undefined;
      // Standalone, a reminder shows the note's own accidental.
      const reminder = this.accidentalReminder;
      if (reminder !== null) {
        accidental ??= 'natural';
        accidentalParenthesized = reminder === 'bracketed';
      }
    } else if (this.#showAccidental !== null) {
      accidental = this.#showAccidental;
      accidentalParenthesized = this.#accidentalParenthesized;
    }

    // A staff draws these itself, as it does for a rhythm line's notes.
    const drawnByStaff = this.#pitchless || this.closest(STAFF_TAGS) !== null;
    const [noteSvg, yHeadOffset] = createNoteSvg({
      duration: this.duration,
      stemUp,
      notehead,
      stemExtension: this.#drawnStemExtension(),
      noFlags: this.#noFlags,
      noStem: this.#noStem,
      accidental,
      accidentalParenthesized,
      articulation: this.articulation,
      stress: this.stress,
      arpeggio: this.#renderArpeggioSign
        ? this.arpeggio ?? this.#impliedArpeggio
        : null,
      arpeggioHairpin: this.#renderArpeggioSign
        ? this.#effectiveArpeggioHairpin()
        : null,
      arpeggioHairpinFrom: this.arpeggioHairpinFrom,
      arpeggioHairpinTo: this.arpeggioHairpinTo,
      trill: this.trill,
      // A written trilling note (small notehead after the main note,
      // drawn by the staff overlay) carries its own accidental — the sign
      // itself shows one only for the accidental-only override form.
      trillAccidental:
        this.#resolvedTrillPitch?.written === false
          ? this.#resolvedTrillPitch.accidental
          : null,
      staffY: this.#staffY,
      trillSignExtraLift: this.#trillSignExtraLift,
      articulationStemAnchorBeamLevels: this.#articulationStemAnchorBeamLevels,
      augmentationDotRows: this.#augmentationDotRows,
      augmentationDotShiftPx: this.#augmentationDotShiftPx,
      omitsHead: this.#unisonPart?.omitsHead ?? false,
      tremoloStrokeCount:
        this.tremolo === null
          ? 0
          : resolveStrokeCount(this.tremolo, this.duration),
      stemMark: this.stemMark,
      marks: this.marks,
      markPlacement: this.#markPlacement,
      signExtras: drawnByStaff
        ? null
        : {
            line: this.signLine === 'start',
            arrow: this.signArrow,
            trill: this.drawnSignTrill,
          },
      tremoloTuplet: drawnTremoloTuplet(this.tremolo, this.tremoloTuplet),
      articulationRepeatCount: this.#repeatCount(),
      tremoloLabel: drawnByStaff ? null : this.tremoloLabel,
      glissandoLabel: drawnByStaff ? null : this.glissandoLabel,
      harmonicSeries: drawnByStaff ? null : this.harmonicSeries,
      slides: drawnByStaff ? [] : this.drawnSlides,
      slideLeftReachPx: computeGraceFootprintWidth(
        this.grace,
        this.resolvedGraceAccidentals,
        this.graceHeadLeftOverhangsPx,
        this.#scale()
      ),
      techniqueText: drawnByStaff
        ? null
        : techniqueTextLabel(this.techniqueText, this.techniqueTextStyle),
      techniqueTextBelow: this.techniqueTextPlacement === 'below',
      phonemes: drawnByStaff ? null : parsePhonemes(this.phonemes),
      breathMark: drawnByStaff ? null : this.breathMark,
      bend: this.#standaloneBend(),
      scale: this.#scale(),
    });

    if (
      this.#staffY !== null &&
      !suppressesLedgerLines(notehead) &&
      !unpitched &&
      !this.#pitchless
    ) {
      const { cx, halfWidth } = noteHeadGeometry(
        stemUp,
        this.duration,
        this.#noFlags,
        notehead,
        this.#scale()
      );
      addLedgerLines(
        noteSvg,
        [this.#staffY],
        stemUp,
        yHeadOffset - NOTE_HEAD_Y_OFFSET_CORRECTION - this.#staffY,
        {
          cxPx: cx * NOTE_SCALE,
          halfWidthPx: halfWidth * NOTE_SCALE,
          scale: this.#scale(),
        }
      );
    }

    this.#appendGraceNotes(noteSvg, accidental, accidentalParenthesized);
    this.#appendTrillFinishNotes(noteSvg);

    // Standalone: the `sempre arpeggiando` instruction renders next to this
    // element. Inside a staff the staff draws it once at the passage start
    // and propagates implied signs (see StaffNotationElementBase).
    if (this.arpeggiate === 'start' && !this.closest(STAFF_TAGS)) {
      noteSvg.setAttribute('overflow', 'visible');
      noteSvg.appendChild(createSempreArpeggiandoText(0, -2));
    }

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- constructor attaches the shadow root
    this.shadowRoot!.appendChild(noteSvg);

    noteSvg.addEventListener('click', (e) => {
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.CLICK, {
          bubbles: true,
          composed: true,
          detail: {
            value: this.note,
            duration: this.duration,
            originalEvent: e,
          },
        })
      );
    });
    noteSvg.addEventListener('pointerdown', (e) => {
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.POINTERDOWN, {
          bubbles: true,
          composed: true,
          detail: {
            value: this.note,
            duration: this.duration,
            originalEvent: e,
          },
        })
      );
    });
    noteSvg.addEventListener('pointerup', (e) => {
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.POINTERUP, {
          bubbles: true,
          composed: true,
          detail: {
            value: this.note,
            duration: this.duration,
            originalEvent: e,
          },
        })
      );
    });
  }

  // A staff draws its notes' bends itself.
  #standaloneBend(): ResolvedBend | null {
    if (
      this.closest(STAFF_TAGS) ||
      this.glissando === 'start' ||
      isTriangle(this.notehead) ||
      this.parentElement?.nodeName === MUSIC_TREMOLO_NODE
    ) {
      return null;
    }
    return resolveBend(
      this.bend,
      this.bendTo,
      this.bendToQuarterTone,
      this.note,
      this.octave ?? 4,
      this.quarterTone,
      parseBendContour(this.bendContour)
    );
  }

  #appendGraceNotes(
    noteSvg: SVGElement,
    accidental: AccidentalType | undefined,
    accidentalParenthesized: boolean
  ): void {
    const graceNoteLetters = this.grace;
    if (graceNoteLetters === null) {
      return;
    }

    const graceNotes = buildGraceNoteDescriptors(
      graceNoteLetters,
      this.graceOctave ?? [],
      this.note[0] as NoteLetter,
      this.octave ?? 4,
      this.graceArticulation ?? [],
      this.graceNotehead,
      this.graceQuarterTone
    );
    applyResolvedGraceAccidentals(graceNotes, this.#resolvedGraceAccidentals);
    applyGraceHeadOverhangs(graceNotes, this.graceHeadLeftOverhangsPx);
    this.#rebaseOrnamentSteps(graceNotes);

    const scale = this.#scale();
    const leftShift = cueLeftShiftPx(this.stemUp, scale);
    const accidentalFootprint = accidental
      ? scale *
          (accidentalReach(accidental, accidentalParenthesized) +
            ACCIDENTAL_NOTE_GAP) -
        leftShift
      : 0;
    const arpeggioFootprint =
      computeArpeggioFootprintWidth(
        this.arpeggio ?? this.#impliedArpeggio,
        accidental !== undefined
      ) +
      computeArpeggioHairpinFootprintWidth(
        this.#effectiveArpeggioHairpin(),
        this.arpeggioHairpinFrom,
        this.arpeggioHairpinTo
      );
    const { cx, cy } = noteHeadCenter(
      this.stemUp,
      this.duration,
      this.#noFlags,
      this.notehead,
      scale
    );
    // Only used for a descending grace group's stem-tip slur anchoring
    // (see buildGraceSlur) — the real stem tip when this note is
    // stem-up, or the notehead itself when stem-down (no stem to
    // project to). Unused (and harmless to compute) otherwise.
    const mainSlurTargetXPx = cx * NOTE_SCALE;
    const mainSlurTargetYPx = this.stemUp
      ? stemTipPosition(
          true,
          this.duration,
          this.#noFlags,
          this.#drawnStemExtension(),
          scale
        ).y * NOTE_SCALE
      : cy * NOTE_SCALE;
    const graceGroup = createGraceNotesSvg({
      graceNotes,
      graceType: this.graceType,
      graceDuration: this.graceDuration,
      graceSlur: this.graceSlur,
      mainHeadCenterXPx: cx * NOTE_SCALE,
      mainHeadCenterYPx: cy * NOTE_SCALE,
      // A single note has no top/bottom distinction — same point either way.
      mainTopNoteXPx: cx * NOTE_SCALE,
      mainTopNoteYPx: cy * NOTE_SCALE,
      mainSlurTargetXPx,
      mainSlurTargetYPx,
      anchorRightXPx:
        -accidentalFootprint -
        arpeggioFootprint -
        this.headLeftOverhangPx -
        GRACE_MAIN_GAP_PX,
      mainAccidentalRects: accidental
        ? [
            accidentalInkRect(
              accidental,
              leftShift -
                scale *
                  (accidentalSymbolWidth(accidental, accidentalParenthesized) +
                    ACCIDENTAL_NOTE_GAP) -
                this.headLeftOverhangPx,
              cy * NOTE_SCALE,
              { parenthesized: accidentalParenthesized, scale }
            ),
          ]
        : [],
      mainStemUp: this.stemUp,
      mainStaffY: this.#staffY,
      ratio: scale,
    });
    noteSvg.setAttribute('overflow', 'visible');
    noteSvg.appendChild(graceGroup);
  }

  #rebaseOrnamentSteps(ornaments: GraceNoteDescriptor[]): void {
    if (this.unpitched !== null) {
      flattenUnpitchedGraces(ornaments);
      return;
    }
    if (this.#staffY !== null && this.#nominalStaffY !== null) {
      rebaseGraceSteps(ornaments, this.#staffY, this.#nominalStaffY);
    }
  }

  // Renders the finishing grace note(s) and, when requested, the
  // self-contained "to-main" slur. A 'to-next'/'both' slur reaches a
  // sibling element this note doesn't know about, so the ancestor staff
  // draws that half itself (see staffNotationBase.ts).
  #appendTrillFinishNotes(noteSvg: SVGElement): void {
    const trillFinishLetters = this.trillFinish;
    if (trillFinishLetters === null) {
      return;
    }

    const trillFinishNotes = buildGraceNoteDescriptors(
      trillFinishLetters,
      this.trillFinishOctave ?? [],
      this.note[0] as NoteLetter,
      this.octave ?? 4,
      [],
      null,
      this.trillFinishQuarterTone
    );
    applyResolvedGraceAccidentals(
      trillFinishNotes,
      this.#resolvedTrillFinishAccidentals
    );
    this.#rebaseOrnamentSteps(trillFinishNotes);

    const { cx, cy } = noteHeadCenter(
      this.stemUp,
      this.duration,
      this.#noFlags,
      this.notehead,
      this.#scale()
    );
    const { element } = createTrillFinishNotesSvg({
      trillFinishNotes,
      trillFinishSlur: this.trillFinishSlur,
      mainHeadCenterXPx: cx * NOTE_SCALE,
      mainHeadCenterYPx: cy * NOTE_SCALE,
      anchorLeftXPx:
        Math.max(NOTE_SVG_WIDTH, this.augmentationDotsRightEdgePx ?? 0) +
        GRACE_MAIN_GAP_PX,
      mainStaffY: this.#staffY,
      ratio: this.#scale(),
    });
    noteSvg.setAttribute('overflow', 'visible');
    noteSvg.appendChild(element);
  }
}

if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
  if (!customElements.get(MUSIC_NOTE)) {
    customElements.define(MUSIC_NOTE, NoteElement);
  }
}
