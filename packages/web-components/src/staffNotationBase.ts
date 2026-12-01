import {
  accidentalArrowOverhangs,
  accidentalReach,
  accidentalSuffix,
  accidentalVerticalExtent,
  computeInterNoteSpacing,
  computeNoteAccidentals,
  type NoteAccidentals,
  pitchAccidental,
  quarterToneOf,
  totalChordAccidentalWidth,
} from './rules/accidentalRules';
import {
  computeArpeggioFootprintWidth,
  computeArpeggioHairpinFootprintWidth,
} from './rules/arpeggioRules';
import {
  resolveChordDotStaffYs,
  resolveNoteDotStaffY,
} from './rules/augmentationDotRules';
import {
  barlineGlyphWidth,
  midBarBarlineSlotWidth,
} from './rules/barlineRules';
import type { BeamObstacle } from './rules/beamPlacementRules';
import { buildBeamsRenderer } from './rules/beamRules';
import {
  computeBeatOffsets,
  computeTremoloScaleByIndex,
  durationContribution,
} from './rules/beatRules';
import {
  contourSegments,
  contourTopUnder,
  type CubicSegment,
  parseBendContour,
} from './rules/bendContourRules';
import { breathMarkBottomY, breathMarkCenterX } from './rules/breathMarkRules';
import { CLEF_DEFINITIONS, getClefRenderData } from './rules/clefRules';
import {
  anchorYPastSharedEnd,
  type CurvePoint,
  curveReachAcross,
  type CurveSide,
  estimatedSlurReachY,
  pickSlurSide,
  SlurReachEntry,
  SlurSpan,
  slurSpans,
  slurStaysAtHeads,
} from './rules/connectorPlacementRules';
import type { CrossStaffTremoloRole } from './rules/crossStaffTremoloRules';
import { CrossStaffTupletRole } from './rules/crossStaffTupletRules';
import {
  dynamicEndCenterX,
  dynamicEndReachPx,
  dynamicsRowY,
  dynamicTextHalfWidth,
  dynamicTextTrailingPx,
  hairpinEndClearOf,
  type HairpinPair,
  type HairpinSegment,
  hairpinStartClearOf,
  pairHairpinsWithLeftovers,
  resolveSwellOwners,
  resolveSwellRow,
  swellConflicts,
  swellGapForPhonemes,
  swellMidpoint,
  type SwellOwner,
} from './rules/dynamicsRules';
import {
  flutterEntryOf,
  missingFlutterCancelWarning,
  resolveFlutterPassages,
} from './rules/flutterTongueRules';
import {
  arcTopUnder,
  type LabelSpan,
  lineTopUnder,
} from './rules/glissandoLabelRules';
import {
  bendDotYs,
  type BendHead,
  type BendLimit,
  type BendLine,
  bendLineLengthPx,
  bendReserveWidthPx,
  bendTargetsWidthPx,
  contourYs,
  glissandoReserveWidthPx,
  layoutBends,
  type LinePoint,
  resolveBend,
  type ResolvedBend,
} from './rules/glissandoRules';
import {
  applyResolvedGraceAccidentals,
  buildGraceNoteDescriptors,
  computeFirstGraceHeadX,
  computeGraceFootprintWidth,
  computeGraceLayout,
  flattenUnpitchedGraces,
} from './rules/graceRules';
import type {
  CrossStaffDynamicsOverride,
  DynamicsPlacement,
  DynamicsSide,
  HairpinEndpointText,
  SharedDynamicsRows,
  StaffHairpinDefaults,
  StaffHairpinPlacement,
} from './rules/hairpinPlacementRules';
import {
  type HarmonicSeriesSpan,
  harmonicSeriesSpans,
} from './rules/harmonicSeriesRules';
import {
  type EndWarnings,
  endWarningsEqual,
  endWarningWidth,
  type KeyChange,
  keyChangeEquals,
  type KeySignatureState,
  resolveCancellationNaturals,
  timeSignatureWidth,
} from './rules/keySignatureChangeRules';
import {
  aboveMarkHeightsPx,
  aboveStackPlacement,
  type ArticulationSplit,
  belowMarksHeightPx,
  belowStackTopY,
  fermataBottomY,
  levelStackRows,
  marksWidthPx,
  type NoteMarks,
  resolveNoteMarks,
  signBlock,
  type SignBlock,
  signBlockBelow,
  signItemHeightsPx,
  splitArticulationForSigns,
  stackHeightPx,
} from './rules/markStackRules';
import { computeAllowedElementCount } from './rules/measureRules';
import {
  forcedStemUp,
  isTriangle,
  resolveNoteheadGlyph,
  resolveStemTipY,
  resolveTriangleStaffYs,
  resolveUnpitchedStaffY,
  suppressesLedgerLines,
  type TrianglePlacementEntry,
} from './rules/noteheadRules';
import {
  isOctaveRaise,
  OctaveSpan,
  resolveOctaveSpanExtremalStaffY,
  resolveOctaveSpans,
  splitOctaveSpanIntoRuns,
} from './rules/octaveRules';
import {
  parsePhonemes,
  phonemeArrow,
  phonemeBracketWidthPx,
  type PhonemeEntry,
  phonemeRowY,
  type PhonemeRun,
  phonemeSpacingPx,
  phonemeWidthPx,
  phonemeXs,
  resolvePhonemeRuns,
} from './rules/phonemeRules';
import {
  type Component,
  type DescribeReminder,
  describeReminderEquals,
} from './rules/repeatWarningRules';
import { restShiftClearOfBeam, restToYCoordinate } from './rules/restRules';
import { rhythmLineY } from './rules/rhythmLineRules';
import {
  signArrowSegments,
  type SignBox,
  signHeightPx,
  signLineSpans,
  signWidthPx,
} from './rules/signRules';
import {
  type Slide,
  slideGeometry,
  slideOutFraction,
  slideReservePx,
  slideSizePx,
} from './rules/slideRules';
import {
  type BarSpacing,
  columnOffsetAt,
  computeSpacingWeights,
  layOutBar,
  type VoiceRooms,
} from './rules/spacingRules';
import { getStaffYs } from './rules/staffNoteRules';
import {
  calculateStaffMinWidth,
  calculateStaffNaturalWidth,
  computeMinimumEntryAdvance,
  type StaffStrutInputs,
} from './rules/staffWidth';
import {
  determineVoiceStemDirections,
  unbeamedStemExtensionPx,
} from './rules/stemRules';
import {
  activeClefChangeIndex,
  MARKER_BEAT_EPSILON,
  type MarkerBeat,
  markerBeat,
  markerWidthReached,
  mergeMarkerBeats,
  totalMarkerWidth,
} from './rules/streamMarkerRules';
import {
  belowTextPlacement,
  techniqueTextSpan,
} from './rules/techniqueTextRules';
import {
  durationToBase,
  durationToDotCount,
  durationToFlagCountMap,
  isStemlessDuration,
} from './rules/theoryConsts';
import { extrapolateYCoordinate } from './rules/theoryHelpers';
import { tiesOn } from './rules/tieRules';
import {
  STAFF_BAND,
  stemlessTremoloReachPx,
  tremoloInkPastStemPx,
  unbeamedTremoloStemExtensionPx,
} from './rules/tremoloRules';
import {
  resolveTrillPitch,
  resolveTrillSpans,
  type TrillLineSpan,
} from './rules/trillRules';
import {
  buildTupletGroups,
  computeOuterBracketBaseY,
  computeTupletBracketGeometry,
  computeTupletScaleByIndex,
  getStaffYForIndex,
  naturalStemTipY,
  noteheadEdgeY,
  resolveTupletBracketAbove,
  stemTipYFromStaffY,
  TupletBracketGeometry,
  tupletDisplayOf,
  TupletGroup,
  tupletLabelExtents,
} from './rules/tupletRules';
import {
  resolveStemlessClusters,
  type UnisonPartDescriptor,
} from './rules/unisonRules';
import type { VerticalBand } from './rules/verticalSpaceRules';
import {
  CombinedGroup,
  detectCombinableGroups,
  VoiceCombineInput,
} from './rules/voiceCombineRules';
import {
  detectSharedWholeMeasureRest,
  sharedRestGlyphX,
} from './rules/voiceRestRules';
import {
  computeCrossVoiceDisplacements,
  resolveCrossVoiceDotRows,
  resolveVoiceDirections,
  VoiceDirection,
  VoiceDirectionInput,
  VoiceNoteheadPlacement,
  VoicePartGeometry,
} from './rules/voiceRules';
import {
  type BarlineSlotLeft,
  type EndWarningSpace,
  StaffElementBase,
} from './staffBase';
import type {
  ArpeggioGroupPlacement,
  ChordElementType,
  ChordNote,
  ConnectorRole,
  IChordElement,
  INoteElement,
  NoteChordOrRestElementType,
  NoteElementType,
  NoteLetterOctave,
  NoteOrChordElementType,
  RestElementType,
  StreamMarkerPlacement,
  TremoloElementType,
  TremoloGroupPlacement,
  TupletElementType,
  UnisonPart,
  YCoordinates,
} from './types/elements';
import type {
  AccidentalType,
  ArpeggioType,
  BarlineType,
  BeatsInMeasure,
  BeatTypeInMeasure,
  BreathMark,
  ClefType,
  DurationType,
  DynamicMarking,
  GlissandoHint,
  GlissandoShape,
  HairpinKind,
  Mode,
  Note,
  NoteheadType,
  NoteLetter,
  NoteSign,
  Octave,
  OctaveShiftAmount,
  TimeSignature,
  TupletPlacement,
  VoiceNumber,
} from './types/theory';
import {
  BeamsBuilder,
  bendTargetWidthPx,
  breathMarkHeightPx,
  breathMarkReservedWidthPx,
  breathMarkWidthPx,
  BULGE_STEP_PX,
  computeYHeadOffset,
  createBarlineSvg,
  createBendSvg,
  createBreathMarkSvg,
  createDynamicMarkingSvg,
  createDynamicTextSvg,
  createFlatSvg,
  createHairpinSvg,
  createNaturalSvg,
  createOctaveCornerSvg,
  createOctaveExtensionLineSvg,
  createOctaveLocoLabelSvg,
  createOctaveSignSvg,
  createOrnamentConnectorSlur,
  createParenthesisSvg,
  createPhonemeArrowSvg,
  createPhonemeBracketSvg,
  createPhonemeSvg,
  createSempreArpeggiandoText,
  createSharpSvg,
  createStartRepeatSvg,
  createSwellSvg,
  createTimeSignatureSvg,
  DEFAULT_BULGE_HEIGHT,
  NOTE_HEAD_CX_STEM_DOWN_PX,
  NOTE_HEAD_CX_STEM_UP_PX,
  NOTE_HEAD_RADIUS_PX,
  NOTE_HEAD_Y_OFFSET_CORRECTION,
  octaveSignWidth,
  phonemeArrowY,
  TRILL_FINISH_HEAD_RY,
  trillFinishTailOverhangPx,
} from './utils';
import { GLISSANDO_HINT_LABELS } from './utils/connectorsBuilder';
import {
  CLEF_EVENTS,
  COMMON_ATTRIBUTES,
  isChordNodeName,
  isNoteNodeName,
  isStaffNodeName,
  MUSIC_ARPEGGIO_NODE,
  MUSIC_BARLINE_NODE,
  MUSIC_CHORD,
  MUSIC_CLEF_NODE,
  MUSIC_COMPOSITION,
  MUSIC_MEASURE,
  MUSIC_NOTE,
  MUSIC_REST,
  MUSIC_REST_NODE,
  MUSIC_RHYTHM_LINE_NODE,
  MUSIC_TREMOLO_NODE,
  MUSIC_TUPLET_NODE,
  MUSIC_VOICE_NODE,
  NOTE_EVENTS,
  STAFF_EVENTS,
  STAFF_TAGS,
  SVG_NS,
  TREMOLO_EVENTS,
  TUPLET_EVENTS,
} from './utils/consts';
import {
  ACCIDENTAL_ARROW_BEAM_GAP_PX,
  ACCIDENTAL_SYMBOL_HEIGHT,
  ARPEGGIO_HAIRPIN_DYNAMIC_GAP_PX,
  ARPEGGIO_HAIRPIN_VERTICAL_OVERSHOOT_PX,
  ARPEGGIO_TEXT_ABOVE_STAFF_PX,
  ARPEGGIO_TEXT_FONT_SIZE,
  BARLINE_THICK_PX,
  BASE_STEM_LENGTH_PX,
  BEAM_THICKNESS_PX,
  BEND_TARGET_PARENTHESIS_HALF_HEIGHT_PX,
  BREATH_MARK_INK_GAP_PX,
  CLEF_CHANGE_RESERVED_WIDTH_PX,
  CLEF_X_OFFSET,
  CLUSTER_BRACKET_RISE_PX,
  COURTESY_CLEF_SCALE,
  COURTESY_CLEF_WIDTH_PX,
  CROSS_STAFF_TUPLET_BEAM_Y_EPSILON_PX,
  CUE_SCALE,
  CURVE_MID_THICKNESS_PX,
  DYNAMIC_END_BARLINE_GAP_PX,
  DYNAMIC_END_NEXT_GAP_PX,
  DYNAMICS_ABOVE_BASELINE_Y,
  DYNAMICS_BASELINE_Y,
  DYNAMICS_FONT_SIZE,
  DYNAMICS_ROW_EPSILON_PX,
  END_WARNING_GAP_PX,
  GLISSANDO_WAVE_AMPLITUDE_PX,
  GRACE_MAIN_GAP_PX,
  GRACE_SCALE,
  HAIRPIN_AXIS_RISE_PX,
  HAIRPIN_DYNAMIC_GAP_PX,
  HAIRPIN_OPEN_HEIGHT,
  HARMONIC_SERIES_END_GAP_PX,
  HARMONIC_SERIES_HOOK_PX,
  HARMONIC_SERIES_LINE_RAISE_PX,
  HARMONIC_SERIES_NEXT_GAP_PX,
  HARMONIC_SERIES_START_GAP_PX,
  KEY_SIG_CANCEL_GAP_PX,
  KEY_SIG_FLAT_WIDTH,
  KEY_SIG_FLAT_Y_OFFSET,
  KEY_SIG_NATURAL_WIDTH,
  KEY_SIG_NATURAL_Y_OFFSET,
  KEY_SIG_SHARP_WIDTH,
  LAST_ENTRY_GAP_PX,
  LEADING_NOTE_GAP_PX,
  MID_BAR_BARLINE_PADDING_PX,
  MID_BAR_WARNING_CLEF_WIDTH_PX,
  MID_STREAM_CLEF_SVG_HEIGHT_PX,
  MID_STREAM_CLEF_WIDTH_PX,
  MID_STREAM_CLEF_Y_OFFSET,
  MIN_NOTE_WIDTH,
  NOTE_AFTER_UP_TAIL_EXTRA_ADVANCE_PX,
  NOTES_AREA_LEFT_MARGIN,
  OCTAVE_LOCO_ESTIMATED_WIDTH_PX,
  OCTAVE_LOCO_GAP_PX,
  OCTAVE_SIGN_ABOVE_STAFF_Y,
  OCTAVE_SIGN_BELOW_STAFF_Y,
  OCTAVE_SIGN_CORNER_PX,
  OCTAVE_SIGN_LEADING_GAP_PX,
  OCTAVE_SIGN_NOTEHEAD_CLEARANCE_PX,
  OCTAVE_SIGN_TRAILING_GAP_PX,
  PHONEME_BARLINE_GAP_PX,
  PHONEME_DESCENT_RATIO,
  PHONEME_FONT_SIZE_PX,
  PHONEME_INK_GAP_PX,
  PHONEME_ROW_GAP_PX,
  PHONEME_SPAN_END_GAP_PX,
  REMINDER_PAREN_GAP_PX,
  REMINDER_PAREN_OVERHANG_PX,
  REMINDER_PAREN_WIDTH_PX,
  REPEAT_START_LEAD_PX,
  REST_AFTER_DOWN_TAIL_EXTRA_ADVANCE_PX,
  REST_AFTER_UP_TAIL_EXTRA_ADVANCE_PX,
  REST_HALF_WIDTH_PX,
  RHYTHM_LINE_SIGN_DROP_PX,
  RHYTHM_LINE_TIE_ROOM_PX,
  SIGN_ARROW_GAP_PX,
  SIGN_ARROW_HEAD_WIDTH_PX,
  SIGN_ARROW_HEADED_MIN_PX,
  SIGN_GAP_PX,
  SIGN_LINE_END_GAP_PX,
  SIGN_LINE_START_GAP_PX,
  SIGN_STAFF_CLEARANCE_PX,
  SIGN_TRILL_GAP_PX,
  SLIDE_INK_GAP_PX,
  SLIDE_MIN_FRACTION,
  SLIDE_NEXT_GAP_PX,
  SLIDE_SAWTOOTH_HEIGHT_PX,
  SLUR_ARTICULATION_CLEARANCE_PX,
  SLUR_BEYOND_BEAM_CLEARANCE_PX,
  SLUR_MAX_EXTRA_BULGE_PX,
  SLUR_NESTED_CLEARANCE_PX,
  SLUR_NOTE_CLEARANCE_PX,
  SLUR_NOTEHEAD_OFFSET_PX,
  STAFF_BOTTOM_LINE_Y,
  STAFF_LINE_SPACING,
  STAFF_LINE_START,
  STAFF_TOP_LINE_Y,
  STAFF_TRANSCRIPTION_HEIGHT,
  STAFF_Y_PADDING,
  STAFF_Y_STEP,
  SWELL_MIN_SPAN_PX,
  TECHNIQUE_LABEL_FONT_SIZE_PX,
  TECHNIQUE_LABEL_GAP_PX,
  TECHNIQUE_TEXT_BELOW_GAP_PX,
  TIE_REACH_PX,
  TIME_SIG_GLYPH_CENTER_X_PX,
  TIME_SIG_Y_TRANSLATE,
  TRIANGLE_OUTSIDE_STAFF_PX,
  TRIANGLE_RUN_CLEARANCE_PX,
  TRILL_ABOVE_STAFF_GAP_PX,
  TRILL_ACCIDENTAL_GAP_PX,
  TRILL_ACCIDENTAL_SCALE,
  TRILL_LINE_END_GAP_PX,
  TRILL_SIGN_HEIGHT_PX,
  TRILL_SIGN_LINE_GAP_PX,
  TRILL_WAVE_HEIGHT_PX,
  TRILL_WRITTEN_NOTE_GAP_PX,
  TUPLET_HOOK_LENGTH_PX,
  TUPLET_NUMERAL_BEAM_GAP_PX,
  TUPLET_NUMERAL_FONT_SIZE,
  TUPLET_STAFF_CLEARANCE_PX,
} from './utils/notationDimensions';
import {
  flattenRhythmLine,
  flattenStaffSlotElements,
  VoiceFlattenResult,
} from './utils/slotElements';
import {
  articulationStackDepth,
  articulationStackNearDepth,
  FERMATA_HALF_WIDTH,
} from './utils/svgCreator/articulations';
import {
  chordHeadExtentPx,
  chordToneHeadCenterY,
  chordToneHeadExtentPx,
  chordUpTailInk,
} from './utils/svgCreator/chord';
import { lineLabelBox } from './utils/svgCreator/curve';
import { graceHeadsBottomY, graceInkTopY } from './utils/svgCreator/graceNotes';
import { createHarmonicSeriesLineSvg } from './utils/svgCreator/harmonicSeries';
import { ledgerLineOverhangPx } from './utils/svgCreator/ledgerLines';
import {
  outsideArticulationHeightPx,
  stackedFermataHeightPx,
} from './utils/svgCreator/markStack';
import {
  ACCIDENTAL_NOTE_GAP,
  cueLeftShiftPx,
  flagStemExtensionPx,
  NOTE_SCALE,
  NOTE_SVG_WIDTH,
  noteHeadCenterShiftPx,
  noteHeadGeometry,
  noteSizeScale,
  stemTipPosition,
  TAIL_UP_WIDTH_PX,
  trillSignLeftX,
} from './utils/svgCreator/note';
import { restInkBottomPx, restInkTopPx } from './utils/svgCreator/rest';
import {
  createSignArrowSvg,
  createSignLineSvg,
  createSignTrillSvg,
} from './utils/svgCreator/signLine';
import { createSignGlyph } from './utils/svgCreator/signs';
import { createSlideSvg } from './utils/svgCreator/slides';
import {
  createTechniqueLabel,
  harmonicSeriesLabel,
  type TechniqueLabel,
  techniqueLabelHangPx,
  techniqueLabelHeightPx,
  techniqueLabels,
  techniqueLabelWidthPx,
  techniqueTextLabel,
  wrapTechniqueLabel,
} from './utils/svgCreator/techniqueLabel';
import {
  computeWrittenTrillNoteWidth,
  createTrillLineSvg,
  createTrillNotchSvg,
  createWrittenTrillNoteSvg,
  TRILL_SIGN_WIDTH_PX,
} from './utils/svgCreator/trill';
import { createTupletBracketSvg } from './utils/svgCreator/tuplet';
import { createUnisonBracketSvg } from './utils/svgCreator/unison';

// Undoes what the staff's cross-voice pass sets on an element, so a note or
// chord that leaves the staff draws as its own again.
function resetCrossVoiceState(
  element: NoteElementType | ChordElementType
): void {
  element.augmentationDotRows = null;
  if (isNoteNodeName(element.nodeName)) {
    (element as NoteElementType).unisonPart = null;
    (element as NoteElementType).augmentationDotShiftPx = 0;
  }
}

// The arpeggio sign a note/chord actually draws — its own `arpeggio` if set,
// otherwise a `sempre arpeggiando` passage's implied one.
function effectiveArpeggio(element: NoteElementType | ChordElementType) {
  return element.arpeggio ?? element.impliedArpeggio;
}

// The arpeggio that reserves this element's leftward footprint: its own sign,
// an implied `sempre arpeggiando` sign, or the measure-drawn wave on an
// `arpeggio-for` end. Every variant reserves the same width.
function footprintArpeggio(element: NoteElementType | ChordElementType) {
  return (
    effectiveArpeggio(element) ?? (element.arpeggioFor !== null ? 'up' : null)
  );
}

const isArpeggioWave = (arpeggio: ArpeggioType | null): boolean =>
  arpeggio === 'up' || arpeggio === 'up-arrow' || arpeggio === 'down';

// A trill sign's/line's bottom edge, at a fixed height above the top line
// whatever the pitch (matches svgCreator/note.ts's trillSignBottomY).
const TRILL_ABOVE_STAFF_BOTTOM_Y =
  STAFF_Y_PADDING +
  STAFF_TOP_LINE_Y -
  NOTE_HEAD_Y_OFFSET_CORRECTION -
  TRILL_ABOVE_STAFF_GAP_PX;

// The note/chord paired with this one in a cross-staff arpeggio, in either
// direction of `arpeggio-for`. Only a partner on a different staff of the same
// <music-measure> counts; the measure then draws the span.
function crossStaffArpeggioPartner(
  element: NoteElementType | ChordElementType
): NoteElementType | ChordElementType | null {
  const measure = element.closest(MUSIC_MEASURE);
  if (measure === null) {
    return null;
  }
  let candidate: Element | null = null;
  if (element.arpeggioFor !== null) {
    const wantedId = element.arpeggioFor;
    candidate =
      Array.from(measure.querySelectorAll('[id]')).find(
        (other) => other.id === wantedId
      ) ?? null;
  } else if (element.id !== '') {
    candidate =
      Array.from(measure.querySelectorAll('[arpeggio-for]')).find(
        (other) =>
          (other as Partial<NoteOrChordElementType>).arpeggioFor === element.id
      ) ?? null;
  }
  if (
    candidate === null ||
    (!isNoteNodeName(candidate.nodeName) &&
      !isChordNodeName(candidate.nodeName)) ||
    candidate.closest(STAFF_TAGS) === element.closest(STAFF_TAGS)
  ) {
    return null;
  }
  return candidate as NoteElementType | ChordElementType;
}

// The hairpin whose leftward footprint this element reserves — its own
// `arpeggioHairpin` alongside an effective rolled wave, or the one authored on
// its cross-staff partner (the continuous hairpin the measure draws spans both
// ends and aligns to whichever sits further left, so both ends must reserve it).
function footprintArpeggioHairpin(
  element: NoteElementType | ChordElementType,
  partner: NoteElementType | ChordElementType | null
): {
  kind: HairpinKind;
  from: DynamicMarking | null;
  to: DynamicMarking | null;
} | null {
  if (
    element.arpeggioHairpin !== null &&
    isArpeggioWave(footprintArpeggio(element))
  ) {
    return {
      kind: element.arpeggioHairpin,
      from: element.arpeggioHairpinFrom,
      to: element.arpeggioHairpinTo,
    };
  }
  if (partner !== null && partner.arpeggioHairpin !== null) {
    return {
      kind: partner.arpeggioHairpin,
      from: partner.arpeggioHairpinFrom,
      to: partner.arpeggioHairpinTo,
    };
  }
  return null;
}

// How far (px) a chord's displaced heads reach left of its own box.
function chordHeadsLeftReachPx(element: NoteChordOrRestElementType): number {
  if (!isChordNodeName(element.nodeName)) {
    return 0;
  }
  const chord = element as ChordElementType;
  const coords = chord.staffYCoordinates;
  return coords === null || coords.length < 2
    ? 0
    : Math.max(
        0,
        -chordHeadExtentPx({
          duration: chord.duration,
          staffYCoordinates: coords,
          stemUp: chord.stemUp,
          noFlags: chord.noFlags,
          noteheads: chord.toneNoteheads,
        }).left
      );
}

// Whether a note/chord currently shows an accidental — the arpeggio sign sits
// left of the accidental column, so its reserved footprint depends on this.
function elementHasShownAccidental(
  element: NoteElementType | ChordElementType
): boolean {
  if (isNoteNodeName(element.nodeName)) {
    return (element as NoteElementType).showAccidental != null;
  }
  const chord = element as ChordElementType;
  return (
    !!chord.staffYCoordinates && chord.noteAccidentals.some((a) => a != null)
  );
}

// A real voice number, or one of the two synthetic v1-scoped tracks: a
// combined-voices stem (rules/voiceCombineRules.ts) or the shared whole-bar
// rest (rules/voiceRestRules.ts).
// A staff's <music-rhythm-line> is drawn as the 'rhythm' track.
type VoiceKey = VoiceNumber | 'combined' | 'shared-rest' | 'rhythm';

// One real voice's resolved Y-coordinates — the shared shape Pass 1.5
// precomputes per voice (for resolveVoiceDirections' 3-voice heuristic) and
// hands to #buildVoiceRenderState so it isn't recomputed there too.
type VoiceStaffYCoords = {
  noteStaffYCoords: Map<NoteElementType, number>;
  chordStaffYCoords: Map<ChordElementType, number[]>;
};

// One octave line crossing a barline, as it touches this staff — see
// StaffNotationElementBase#octaveContinuations.
type OctaveContinuationRow = {
  rowY: number;
  raisesPitch: boolean;
  starts: boolean;
};

function breathMarkOf(element: NoteChordOrRestElementType): BreathMark | null {
  return element.nodeName === MUSIC_REST_NODE
    ? null
    : (element as NoteElementType | ChordElementType).breathMark ?? null;
}

// The outermost of rows or reaches on one side of the stave.
const outermost = (ys: readonly number[], above: boolean): number =>
  above ? Math.min(...ys) : Math.max(...ys);

// Heights a space apart over the range of `ys`, so a head anywhere in it is
// within a space of one.
const spanOfYs = (ys: readonly number[]): number[] => {
  if (ys.length === 0) {
    return [];
  }
  const [low, high] = [Math.min(...ys), Math.max(...ys)];
  const count = Math.ceil((high - low) / STAFF_LINE_SPACING);
  return Array.from({ length: count + 1 }, (_, i) =>
    Math.min(high, low + i * STAFF_LINE_SPACING)
  );
};

const outermostOrNull = (
  ys: readonly number[],
  above: boolean
): number | null => (ys.length === 0 ? null : outermost(ys, above));

const isUnpitchedNote = (element: Element): boolean =>
  isNoteNodeName(element.nodeName) &&
  (element as NoteElementType).unpitched !== null;

const staffYOfContainerY = (containerY: number): number =>
  containerY - STAFF_Y_PADDING + NOTE_HEAD_Y_OFFSET_CORRECTION;

// How far (px) a note's widest mark, centred on its head, reaches past each
// side of its box.
const marksOverhangPx = (
  element: NoteElementType | ChordElementType
): { left: number; right: number } => {
  const marks = element.marks;
  if (marks === null) {
    return { left: 0, right: 0 };
  }
  const half = marksWidthPx(marks) / 2;
  const centerX = element.stemUp
    ? NOTE_HEAD_CX_STEM_UP_PX
    : NOTE_HEAD_CX_STEM_DOWN_PX;
  return {
    left: Math.max(0, half - centerX),
    right: Math.max(0, centerX + half - NOTE_SVG_WIDTH),
  };
};

// A staff Y's height in the transcription containers.
const containerYOfStaffY = (staffY: number): number =>
  STAFF_Y_PADDING + staffY - NOTE_HEAD_Y_OFFSET_CORRECTION;

// Whether a glissando's end closes the one `start` opens.
const endsGlissando = (
  end: NoteOrChordElementType,
  start: NoteOrChordElementType
): boolean => {
  const wanted = end.getAttribute('for');
  return wanted === null || wanted === start.id;
};

// A glissando line starts or ends on this entry or one of a chord's tones.
function hasGlissandoRole(
  element: NoteChordOrRestElementType,
  role: ConnectorRole
): boolean {
  return (
    element.nodeName !== MUSIC_REST_NODE &&
    ((element as NoteElementType | ChordElementType).glissando === role ||
      (isChordNodeName(element.nodeName) &&
        element.querySelector(`:scope > [glissando="${role}"]`) !== null))
  );
}

// A placed above-staff label or mark (container px), which later ones clear.
type PlacedAboveStaffRect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

type PlacedTechniqueLabel = PlacedAboveStaffRect & {
  voiceKey: VoiceKey;
  element: NoteChordOrRestElementType;
  // No lines for a harmonic-series line running in with no restated label.
  label: TechniqueLabel;
  // Where its lines start; hanging punctuation reaches left of it.
  margin: number;
  // A harmonic-series label's dashed line; the rect covers it. `fromEdge`
  // for one running in over the barline.
  seriesLine?: {
    x1: number;
    x2: number;
    y: number;
    hook: boolean;
    fromEdge: boolean;
  };
};

/**
 * Set by the ancestor <music-composition> for each technique text: how far
 * right it may run on over later bars of its row, and the outermost ink
 * under it there toward its side (both local), or null with none.
 */
export type TechniqueTextRunOn = { maxRight: number; inkY: number | null };

/**
 * A technique text of an earlier bar running on over this staff (local), set
 * by the ancestor <music-composition>; this staff's own labels clear it.
 */
export type CarriedTechniqueText = PlacedAboveStaffRect & { above: boolean };

/** A phoneme as a staff draws it (container px). */
type PlacedPhoneme = {
  element: NoteChordOrRestElementType;
  index: number;
  text: string;
  centerX: number;
  width: number;
  open: boolean;
  close: boolean;
};

/** One voice's phoneme row in a staff. */
type VoicePhonemes = {
  baselineY: number;
  phonemes: PlacedPhoneme[];
  arrows: { fromX: number; toX: number; head: boolean }[];
};

/**
 * What the composition hands a staff for phoneme runs over a barline: where
 * an arrow out of an entry aims (client px: the next phoneme's head, or the
 * end of the system), the entries whose run began in an earlier bar, and each
 * voice's row shared with the bars its runs cross (local px).
 */
export type PhonemeContinuations = {
  nextAnchors: ReadonlyMap<Element, number>;
  continued: ReadonlySet<Element>;
  rows: ReadonlyMap<VoiceKey, number>;
};

/**
 * A passage line carried in from an earlier bar: its start entry, and whether
 * this bar starts a new system, where the start's top sign is drawn again.
 */
export type SignLineEntering = { start: Element; restate: boolean };

/**
 * What the composition hands a staff for passage lines over a barline: each
 * voice's line running in from an earlier bar, the voices whose line runs on
 * past this bar, and each line's height shared over the bars it crosses in
 * one system (local px), by its start entry.
 */
export type SignLineContinuations = {
  entering: ReadonlyMap<VoiceKey, SignLineEntering>;
  leaving: ReadonlySet<VoiceKey>;
  rows: ReadonlyMap<Element, number>;
};

/**
 * What the composition hands a staff for harmonic-series lines over a
 * barline, as for passage lines: a restated label is bracketed.
 */
export type HarmonicSeriesContinuations = SignLineContinuations;

// Whether two passage-line continuations draw alike: rows within half a px.
function passageContinuationsEqual(
  current: SignLineContinuations | null,
  value: SignLineContinuations | null
): boolean {
  const near = (a: number | undefined, b: number | undefined) =>
    a !== undefined && b !== undefined && Math.abs(a - b) < 0.5;
  return (
    current !== null &&
    value !== null &&
    current.entering.size === value.entering.size &&
    [...value.entering].every(([key, entering]) => {
      const other = current.entering.get(key);
      return (
        other !== undefined &&
        other.start === entering.start &&
        other.restate === entering.restate
      );
    }) &&
    current.leaving.size === value.leaving.size &&
    [...value.leaving].every((key) => current.leaving.has(key)) &&
    current.rows.size === value.rows.size &&
    [...value.rows].every(([start, y]) => near(current.rows.get(start), y))
  );
}

/** One voice's passage lines, sign arrows and sign trills (container px). */
type PlacedSignLines = {
  lines: { x1: number; x2: number; y: number; hook: boolean }[];
  restated: { sign: NoteSign; x: number; y: number }[];
  arrows: { x1: number; x2: number; y: number; head: boolean }[];
  trills: { x1: number; x2: number; y: number }[];
};

type InkRect = { left: number; right: number; top: number };

/** What the composition hands a staff for swells over a barline. */
export type SwellContinuations = {
  covered: ReadonlySet<Element>;
  dynamicEnds: ReadonlyMap<Element, DynamicMarking>;
};

/** A placed technique text, reported to the ancestor <music-composition>. */
export type TechniqueTextPlacement = PlacedAboveStaffRect & {
  element: Element;
  above: boolean;
};

const techniqueTextOf = (
  element: NoteChordOrRestElementType
): TechniqueLabel | null =>
  techniqueTextLabel(
    element.techniqueText ?? null,
    element.techniqueTextStyle ?? 'normal'
  );

const hasTechniqueTextBelow = (element: NoteChordOrRestElementType): boolean =>
  element.techniqueTextPlacement === 'below' &&
  techniqueTextOf(element) !== null;

function techniqueLabelsOf(
  element: NoteChordOrRestElementType
): TechniqueLabel[] {
  const text =
    element.techniqueTextPlacement === 'below'
      ? null
      : techniqueTextOf(element);
  if (element.nodeName === MUSIC_REST_NODE) {
    return text === null ? [] : [text];
  }
  const { tremoloLabel, glissandoLabel, harmonicSeries } = element as
    | NoteElementType
    | ChordElementType;
  return techniqueLabels(
    tremoloLabel ?? null,
    glissandoLabel ?? null,
    text,
    harmonicSeries ?? null
  );
}

type StaffBarSpacing = BarSpacing & {
  unisonReserves: ReadonlyMap<VoiceKey, Map<number, number>>;
  // This staff's own voices.
  own: VoiceRooms[];
  roomAfterByVoice: Map<VoiceKey, number[]>;
};

// One voice's snapshot of a render pass; one per active VoiceKey.
type VoiceRenderState = {
  elements: NoteChordOrRestElementType[];
  beatOffsets: number[];
  tupletsByIndex: Map<number, TupletElementType[]>;
  tupletGroups: TupletGroup[];
  beamRenderer: ReturnType<BeamsBuilder['buildRenderer']> | null;
  stemDirections: boolean[];
  // What each unbeamed stem draws beyond the base length, from the head it
  // starts at (chord spread and tails included). 0 for beamed entries, whose
  // tips come from the beam line, and for stemless ones.
  unbeamedStemTipExtensionsPx: number[];
  // How far each entry's tremolo reaches past its stem's end on the stem
  // side (a numeral, or a stemless head's strokes); counted as stem ink.
  tremoloInkPastStemPx: number[];
  // Each `<music-tremolo>` member's share of its written value.
  tremoloScaleByIndex: Map<number, number>;
  beamedIndices: Set<number>;
  // Indices whose stemExtension the ancestor <music-measure> writes (beam-group
  // and cross-staff tremolo members). Every staff-local stemExtension write
  // must skip them, or the next re-render resets them to 0.
  externallyBeamedIndices: ReadonlySet<number>;
  // Rest indices whose Y the ancestor <music-measure> writes; #spaceElements()
  // skips them.
  externallyPositionedRestIndices: ReadonlySet<number>;
  noteStaffYCoords: Map<NoteElementType, number>;
  chordStaffYCoords: Map<ChordElementType, number[]>;
  noteXPositions: Map<number, number>;
  firstGraceHeadXPositions: Map<number, number>;
  writtenTrillFootprints: Map<number, number>;
  trillFinishFootprints: Map<number, number>;
  // The voice policy's stem direction; null for a pitch-driven track (a
  // single-voice staff, or the 'combined' track).
  direction: VoiceDirection | null;
};

// A slur over a voice's entries as the staff predicts it: entry indices of
// its ends (null past the bar), whether it stays at the heads, and whether it
// is a `slur-group` segment.
type PredictedSlur = {
  start: number | null;
  end: number | null;
  atHeads: boolean;
  group: boolean;
};

// The notehead of a note, or a chord's first.
const entryNotehead = (element: NoteChordOrRestElementType): NoteheadType =>
  isNoteNodeName(element.nodeName)
    ? (element as NoteElementType).notehead
    : (element as ChordElementType).toneNoteheads?.[0] ?? 'normal';

// How large an entry is drawn: CUE_SCALE for a cue note or chord.
const entryScale = (element: NoteChordOrRestElementType): number =>
  element.nodeName === MUSIC_REST_NODE
    ? 1
    : noteSizeScale((element as NoteElementType | ChordElementType).size);

// How far (px) right of its box's centre an entry's head is centred: a
// semibreve's further, a cue head's less.
const entryCenterShiftPx = (element: NoteChordOrRestElementType): number =>
  element.nodeName === MUSIC_REST_NODE
    ? 0
    : noteHeadCenterShiftPx(
        element.duration,
        entryNotehead(element),
        entryScale(element)
      );

const entryHeadHalfWidthPx = (element: NoteChordOrRestElementType): number =>
  entryCenterShiftPx(element) === 0
    ? NOTE_HEAD_RADIUS_PX
    : noteHeadGeometry(
        true,
        element.duration,
        false,
        entryNotehead(element),
        entryScale(element)
      ).halfWidth * NOTE_SCALE;

// The side of a voice's own ties and slurs; null with one voice on the staff.
const voiceSideOf = ({ direction }: VoiceRenderState): CurveSide | null =>
  direction === null ? null : direction === 'up' ? 'above' : 'below';

// How far `oldIndex` shifts down once every index in `removedIndices` has
// been spliced out; re-anchors a voice's tupletsByIndex/arpeggioGroups after
// auto-combine removes its matched entries.
function remapIndexAfterRemoval(
  oldIndex: number,
  removedIndices: ReadonlySet<number>
): number {
  let shift = 0;
  for (const removed of removedIndices) {
    if (removed < oldIndex) {
      shift++;
    }
  }
  return oldIndex - shift;
}

function reindexTupletsByIndex(
  tupletsByIndex: ReadonlyMap<number, TupletElementType[]>,
  removedIndices: ReadonlySet<number>
): Map<number, TupletElementType[]> {
  const result = new Map<number, TupletElementType[]>();
  for (const [oldIndex, tuplets] of tupletsByIndex) {
    // Defensive: a combine-eligible entry is never a tuplet member.
    if (removedIndices.has(oldIndex)) {
      continue;
    }
    result.set(remapIndexAfterRemoval(oldIndex, removedIndices), tuplets);
  }
  return result;
}

function reindexTremoloGroups(
  groups: readonly TremoloGroupPlacement[],
  removedIndices: ReadonlySet<number>
): TremoloGroupPlacement[] {
  return groups.map((group) => ({
    ...group,
    memberIndices: group.memberIndices.map((i) =>
      remapIndexAfterRemoval(i, removedIndices)
    ),
  }));
}

function reindexArpeggioGroups(
  groups: readonly ArpeggioGroupPlacement[],
  removedIndices: ReadonlySet<number>
): ArpeggioGroupPlacement[] {
  return groups.map((group) => ({
    ...group,
    runIndices: group.runIndices.map((i) =>
      remapIndexAfterRemoval(i, removedIndices)
    ),
    targetIndex: remapIndexAfterRemoval(group.targetIndex, removedIndices),
  }));
}

type ClefMarker = Extract<StreamMarkerPlacement, { kind: 'clef' }>;
// One part of a mid-row describe area: a change, or a bracketed reminder.
type DescribeItem = { component: Component; bracketed: boolean };
type MarkerSlot = {
  marker: MarkerBeat;
  /** Index into the measure-wide marker list. */
  layoutIndex: number;
  clef: ClefMarker | null;
};

export abstract class StaffNotationElementBase extends StaffElementBase {
  static get observedAttributes(): string[] {
    // All attributes need to be all lower case because jsdom lowers then
    // in it's life-cycle
    return [
      COMMON_ATTRIBUTES.KEY_SIG,
      COMMON_ATTRIBUTES.MODE,
      COMMON_ATTRIBUTES.TIME,
      'group',
      'group-id',
      'label',
      'part',
    ];
  }

  #effectiveMode: Mode = 'major';
  #effectiveKeySig: Note = 'C';
  #describeContainer: SVGGElement;
  // Kept apart from #describeContainer so the describe area's own extent
  // decides where a start repeat goes.
  #startRepeatContainer: SVGGElement;
  #midBarBarlinesContainer: SVGGElement;
  #ownDescribeEndX = 0;
  #currentStrutInputs: StaffStrutInputs | null = null;
  #showDescribe = true;
  #clefChangeAtBoundary = false;
  #timeChangeAtBoundary = false;
  #keyChangeAtBoundary: KeyChange | null = null;
  #describeReminder: DescribeReminder | null = null;
  // Beat of each mid-bar end repeat → the clef to reinstate before it.
  #markerWarnings: ReadonlyMap<number, ClefType> = new Map();
  #endWarnings: EndWarnings | null = null;
  #endWarningsContainer: SVGGElement;
  #crossStaffBeamStemOverrides: ReadonlyMap<
    NoteChordOrRestElementType,
    boolean
  > | null = null;
  #crossStaffTupletBeamY: ReadonlyMap<
    NoteChordOrRestElementType,
    number
  > | null = null;
  #crossStaffTupletRoles: ReadonlyMap<
    TupletElementType,
    CrossStaffTupletRole
  > | null = null;
  #crossStaffTremoloRoles: ReadonlyMap<
    TremoloElementType,
    CrossStaffTremoloRole
  > | null = null;
  #crossStaffDynamicsOverrides: ReadonlyMap<
    NoteOrChordElementType,
    CrossStaffDynamicsOverride
  > | null = null;
  #sharedDynamicsRows: SharedDynamicsRows = {};
  #crossStaffOctaveBreakAfter: ReadonlySet<NoteChordOrRestElementType> | null =
    null;
  #octaveContinuations: ReadonlyMap<Element, OctaveContinuationRow> | null =
    null;
  #streamMarkers: StreamMarkerPlacement[] = [];
  // #streamMarkers' clef changes, refreshed whenever it changes.
  #clefMarkers: ClefMarker[] = [];
  // Where each mid-bar barline's slot would sit from this staff's own
  // entries, per #spaceElements() pass (see ownBarlineSlotLefts).
  #ownBarlineSlotLefts: BarlineSlotLeft[] = [];
  #ownVoiceRooms: VoiceRooms[] | null = null;
  // The markers this pass spaces entries around: the measure's, and those with
  // a slot on this staff.
  #spacingMarkers: {
    all: readonly MarkerBeat[];
    slots: readonly MarkerBeat[];
  } = { all: [], slots: [] };
  // Where the bar's beats go, for the unison reserves it was computed with.
  #cachedBarSpacing: StaffBarSpacing | null = null;
  // Voice 1's beat-offsets, per #renderNotes() pass: clef markers and
  // noteToYCoordinate()'s `elementIndex` both index into voice 1.
  #voice1BeatOffsets: number[] = [];
  // Where each of voice 1's entries ends, from the same pass: a clef change
  // takes effect at the end of the entry it follows (#clefMarkerBeatOffset).
  #voice1BeatEnds: number[] = [];
  // Every voice's elements' beat-offsets from the same pass — see
  // beatOffsetOf().
  #beatOffsetByElement = new Map<Element, number>();
  // Voice-partitioned flattening result (always >=1 entry — see
  // flattenStaffSlotElements()).
  #voices: Map<VoiceNumber, VoiceFlattenResult> = new Map();
  #rhythmLine: VoiceFlattenResult | null = null;
  // The rhythm line's heads (staff Y); null without one.
  #rhythmLineStaffY: number | null = null;
  // The rhythm line's signs, drawn under its heads (container px).
  #rhythmSigns: { sign: NoteSign; x: number; y: number }[] = [];
  // One VoiceRenderState per active voice key.
  #voiceRenderStates: Map<VoiceKey, VoiceRenderState> = new Map();
  // One per voice key (#containerFor), hidden rather than removed when the
  // key goes inactive.
  #beamsContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #tupletContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #dynamicsContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #trillLinesContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  // One staff-wide overlay (key 1): a unison's diagonal stems and cluster brackets.
  #unisonContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #warnedSemibreveOverlap = false;
  // Every note and chord the last pass laid out: what it set on them (dot
  // rows, unison parts) is cleared once they leave.
  #crossVoiceElements = new Set<NoteElementType | ChordElementType>();
  // How far (container Y) each placed mark stack reaches above and below,
  // and the elements placed.
  #markTopYs = new Map<Element, number>();
  #markBottomYs = new Map<Element, number>();
  #markedElements = new Set<NoteElementType | ChordElementType>();
  // Px a unison on an entry's beat moves a part right, per voice and index:
  // the entry after it keeps clear of that (see #reserveUnisonRoom).
  #unisonReserves = new Map<VoiceKey, Map<number, number>>();
  #octaveSignsContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #techniqueLabelContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #placedTechniqueLabels: PlacedTechniqueLabel[] = [];
  #placedBelowTexts: PlacedTechniqueLabel[] = [];
  #techniqueTextRunOn: ReadonlyMap<Element, TechniqueTextRunOn> | null = null;
  #carriedTechniqueTexts: readonly CarriedTechniqueText[] = [];
  // The right end of this staff's row in its composition (local px).
  #rowRightX: number | null = null;
  #breathMarkContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #bendContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #slideContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #warnedSlides = new WeakSet<Element>();
  // The box of each entry's drawn slides (container px).
  #slideInk = new Map<
    NoteChordOrRestElementType,
    { left: number; right: number; top: number; bottom: number }
  >();
  #warnedBends = new WeakSet<NoteOrChordElementType>();
  #bendTargetAccidentals = new Map<NoteElementType, AccidentalType | null>();
  #bendsByEntry = new Map<Element, (ResolvedBend | null)[]>();
  #chordBendTargetAccidentals = new Map<
    ChordElementType,
    (AccidentalType | null)[]
  >();
  // The box of each drawn bend (container px), target included.
  #bendInk = new Map<
    NoteChordOrRestElementType,
    {
      left: number;
      right: number;
      top: number;
      bottom: number;
      // Contours, which a label clears only where it passes over them.
      contours: CubicSegment[][];
    }
  >();
  // What a bend never crosses: this staff's clef changes and every barline
  // (container px).
  #markerInk: { beat: number; left: number; kind: MarkerBeat['kind'] }[] = [];
  // Where entries stop, before end-of-measure warnings and the end barline,
  // in the voice containers' frame (which starts at the describe area's end).
  #notesAreaEndX = 0;
  #warnedSwells = new WeakSet<NoteOrChordElementType>();
  #phonemeContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  #signLineContainers: Map<VoiceKey, SVGSVGElement> = new Map();
  // Each signed entry's signs, as #layoutMarks placed them (container px).
  #signBlocks = new Map<Element, SignBlock>();
  #placedSignLines = new Map<VoiceKey, PlacedSignLines>();
  #signInk = new Map<VoiceKey, InkRect[]>();
  #ownSignLineRows = new Map<Element, number>();
  #signLineContinuations: SignLineContinuations | null = null;
  #ownSeriesRows = new Map<Element, number>();
  #harmonicSeriesContinuations: HarmonicSeriesContinuations | null = null;
  #signWarnings = new WeakMap<Element, string>();
  #placedPhonemes = new Map<VoiceKey, VoicePhonemes>();
  #warnedPhonemes = new WeakSet<Element>();
  #phonemeContinuations: PhonemeContinuations = {
    nextAnchors: new Map(),
    continued: new Set(),
    rows: new Map(),
  };
  #swellContinuations: SwellContinuations = {
    covered: new Set(),
    dynamicEnds: new Map(),
  };
  #flutterCarryIn: ReadonlySet<VoiceNumber> = new Set();
  #flutterTongued = new Set<NoteChordOrRestElementType>();
  #warnedFlutterCancels = new WeakSet<NoteChordOrRestElementType>();
  #boundDrawConnectors = (event?: Event) => {
    const path =
      (event as CustomEvent | undefined)?.composedPath?.() ??
      ([] as EventTarget[]);
    if (
      path.some(
        (node) =>
          (node as Node)?.nodeName === MUSIC_ARPEGGIO_NODE ||
          (node as Node)?.nodeName === MUSIC_VOICE_NODE
      )
    ) {
      // A <music-arpeggio> or <music-voice> changed — re-flatten so bar-fit /
      // beams / voice partitioning re-resolve, then the tie overlay redraws too.
      this.#reRenderFromCurrentSlot();
      return;
    }
    // A trill span's end and a written trilling notehead's footprint depend
    // on `tie`, so with a trill present a tie change needs a full re-layout.
    if (this.#hasTrillMarkedElement()) {
      this.#boundNoteYChange();
      return;
    }
    // The dynamics row and labels clear this staff's slurs (#slurReaches).
    if (
      this.#hasDynamicsMarkedElement() ||
      this.#placedTechniqueLabels.length > 0
    ) {
      this.#boundNoteYChange();
      return;
    }
    this.drawConnectorsWhenStandalone();
  };
  #boundRenderDynamics = () => {
    for (const [voiceKey, container] of this.#dynamicsContainers) {
      container.innerHTML = '';
      this.#renderDynamics(voiceKey);
    }
  };
  #boundRenderOctaveSigns = () => {
    for (const [voiceKey, container] of this.#octaveSignsContainers) {
      container.innerHTML = '';
      this.#renderOctaveSigns(voiceKey);
    }
  };
  #boundNoteYChange = (event?: Event) => {
    if (this.#voices.size === 0) {
      return;
    }
    // A tremolo member's change can make or break its group (every member
    // shares one duration), which only flattening decides.
    const target = event?.target as Element | null | undefined;
    if (target?.parentElement?.nodeName === MUSIC_TREMOLO_NODE) {
      this.#reRenderFromCurrentSlot();
      return;
    }
    this.#renderNotes();
  };
  // A <music-tremolo>'s children, and which it accepts (its `tremolo-group`),
  // decide its members.
  #boundTremoloChange = () => {
    if (this.#voices.size > 0) {
      this.#reRenderFromCurrentSlot();
    }
  };
  #boundClefMarkerChange = () => {
    if (this.#voices.size > 0) {
      this.#renderNotes();
    }
  };

  // Where the clef/key/time area ends: this staff's own, or the widest in
  // its measure so every staff starts its notes at the same x.
  protected get describeEndX(): number {
    return Math.max(this.#ownDescribeEndX, this.measureNotesStartX);
  }

  /**
   * The staff's voice-partitioned flattening result (always >=1 entry — see
   * flattenStaffSlotElements()).
   */
  protected get voices(): ReadonlyMap<VoiceNumber, VoiceFlattenResult> {
    return this.#voices;
  }

  // Every active voice key's elements, concatenated in key order.
  get #allElements(): NoteChordOrRestElementType[] {
    return [...this.#voiceRenderStates.values()].flatMap((s) => s.elements);
  }

  // One container per voice, created on first use, so one voice's
  // clear-and-rebuild never clobbers another's decorations.
  #containerFor(
    containers: Map<VoiceKey, SVGSVGElement>,
    voiceKey: VoiceKey,
    cssClass: string
  ): SVGSVGElement {
    const existing = containers.get(voiceKey);
    if (existing) {
      return existing;
    }
    const container = document.createElementNS(SVG_NS, 'svg');
    container.classList.add(cssClass);
    container.style.overflow = 'visible';
    container.style.pointerEvents = 'none';
    this.transcribeContainer.appendChild(container);
    containers.set(voiceKey, container);
    return container;
  }

  // Clears every container and hides those not in `activeKeys`, so a voice
  // that disappears leaves nothing stale.
  #prepareVoiceContainers(
    containers: Map<VoiceKey, SVGSVGElement>,
    activeKeys: ReadonlySet<VoiceKey>
  ): void {
    for (const [voiceKey, container] of containers) {
      container.innerHTML = '';
      container.style.display = activeKeys.has(voiceKey) ? '' : 'none';
    }
  }

  /**
   * What the widest voice's widths were summed from, set on every #renderNotes()
   * pass; null with no entries. StaffVocalElement re-scores it against lyrics.
   */
  protected get currentStrutInputs(): StaffStrutInputs | null {
    return this.#currentStrutInputs;
  }

  get showDescribe(): boolean {
    return this.#showDescribe;
  }

  set showDescribe(value: boolean) {
    if (this.#showDescribe === value) {
      return;
    }
    this.#showDescribe = value;
    this.#refreshDescribe();
  }

  // Set by composition.ts when this staff starts a new visual row and its
  // effectiveStartClef differs from the previous row's matching staff's
  // effectiveEndClef — keeps the clef glyph visible (but not key/time
  // signature) even though showDescribe is false for non-first-in-row staves.
  get clefChangeAtBoundary(): boolean {
    return this.#clefChangeAtBoundary;
  }

  set clefChangeAtBoundary(value: boolean) {
    if (this.#clefChangeAtBoundary === value) {
      return;
    }
    this.#clefChangeAtBoundary = value;
    this.#refreshDescribe();
  }

  // Set by composition.ts when this staff's resolved time signature differs
  // from the previous measure's — keeps the time signature glyph visible even
  // though this isn't the first measure in the composition.
  get timeChangeAtBoundary(): boolean {
    return this.#timeChangeAtBoundary;
  }

  set timeChangeAtBoundary(value: boolean) {
    if (this.#timeChangeAtBoundary === value) {
      return;
    }
    this.#timeChangeAtBoundary = value;
    this.#refreshDescribe();
  }

  // Set by composition.ts when this bar's key signature differs from the
  // previous bar's: mid-row, the describe area draws the cancellation
  // naturals and the new key.
  get keyChangeAtBoundary(): KeyChange | null {
    return this.#keyChangeAtBoundary;
  }

  set keyChangeAtBoundary(value: KeyChange | null) {
    if (keyChangeEquals(this.#keyChangeAtBoundary, value)) {
      return;
    }
    this.#keyChangeAtBoundary = value;
    this.#refreshDescribe();
  }

  // Set by composition.ts on a later ending's first bar: the clef/key/time
  // the music resumes in, drawn in brackets as a reminder.
  get describeReminder(): DescribeReminder | null {
    return this.#describeReminder;
  }

  set describeReminder(value: DescribeReminder | null) {
    const next =
      value !== null && (value.clef || value.key || value.time)
        ? { ...value }
        : null;
    if (describeReminderEquals(this.#describeReminder, next)) {
      return;
    }
    this.#describeReminder = next;
    this.#refreshDescribe();
  }

  // Set by composition.ts: the clef reinstated before each mid-bar end
  // repeat, by the barline's beat.
  get markerWarnings(): ReadonlyMap<number, ClefType> {
    return this.#markerWarnings;
  }

  set markerWarnings(value: ReadonlyMap<number, ClefType>) {
    const current = this.#markerWarnings;
    const unchanged =
      current.size === value.size &&
      [...value].every(([beat, clef]) =>
        [...current].some(
          ([other, otherClef]) =>
            Math.abs(other - beat) <= MARKER_BEAT_EPSILON && otherClef === clef
        )
      );
    if (unchanged) {
      return;
    }
    this.#markerWarnings = new Map(value);
    if (this.#voices.size > 0) {
      this.#renderNotes();
    }
  }

  #markerWarningAt(beat: number): ClefType | null {
    for (const [other, clef] of this.#markerWarnings) {
      if (Math.abs(other - beat) <= MARKER_BEAT_EPSILON) {
        return clef;
      }
    }
    return null;
  }

  // The clef in force at `beat` of this bar (a whole-note fraction).
  clefAtBeat(beat: number): ClefType | null {
    return this.#activeClefAt(beat) ?? this.ownClef;
  }

  // The clef, key and time this staff warns of before its end barline, set
  // by composition.ts.
  get endWarnings(): EndWarnings | null {
    return this.#endWarnings;
  }

  set endWarnings(value: EndWarnings | null) {
    if (endWarningsEqual(this.#endWarnings, value)) {
      return;
    }
    this.#endWarnings = value;
    if (this.#voices.size > 0) {
      this.#renderNotes();
    }
  }

  override get ownEndWarningSpace(): EndWarningSpace {
    const width = endWarningWidth(this.#endWarnings);
    return {
      width,
      reserved: this.#endWarnings?.reservesWidth === true ? width : 0,
    };
  }

  // False on a staff whose positions stand for instruments rather than
  // pitches: it takes only drum notes and chords, ignores any inherited key
  // and mid-bar <music-clef> changes, and never merges voices onto one stem
  // (hands and feet keep their own stem directions).
  protected get isPitched(): boolean {
    return true;
  }

  #resolveKeySignature(): void {
    if (!this.isPitched) {
      this.#effectiveMode = 'major';
      this.#effectiveKeySig = 'C';
      return;
    }
    this.#effectiveMode = this.resolveInheritedValue(
      COMMON_ATTRIBUTES.MODE,
      'major'
    ) as Mode;
    this.#effectiveKeySig = this.resolveInheritedValue(
      COMMON_ATTRIBUTES.KEY_SIG,
      'C'
    ) as Note;
  }

  get effectiveKeySignature(): KeySignatureState {
    return { keySig: this.#effectiveKeySig, mode: this.#effectiveMode };
  }

  // Set by the ancestor <music-measure> for cross-staff double-stemmed beam
  // members, `true` meaning stem-up. Keyed by element, since each voice reads
  // it against its own local array. The measure rebuilds the map on every
  // relayout and a change re-renders (which re-fires STAFF_MIN_WIDTH), so the
  // setter compares content to avoid looping.
  get crossStaffBeamStemOverrides(): ReadonlyMap<
    NoteChordOrRestElementType,
    boolean
  > | null {
    return this.#crossStaffBeamStemOverrides;
  }

  set crossStaffBeamStemOverrides(
    value: ReadonlyMap<NoteChordOrRestElementType, boolean> | null
  ) {
    const current = this.#crossStaffBeamStemOverrides;
    const unchanged =
      current === value ||
      (current !== null &&
        value !== null &&
        current.size === value.size &&
        [...current].every(
          ([element, stemUp]) => value.get(element) === stemUp
        ));
    if (unchanged) {
      return;
    }
    this.#crossStaffBeamStemOverrides = value;
    this.#renderNotes();
  }

  // Set by the ancestor <music-measure> for each of this staff's
  // `<music-tremolo tremolo-group>` wrappers that joined a resolved
  // cross-staff tremolo (measure.ts#redrawCrossStaffTremolos): their notes'
  // stems point into the gap, and the measure draws the beams and writes the
  // stem lengths, so this staff beams none of them. Compared by content, like
  // crossStaffTupletRoles below.
  get crossStaffTremoloRoles(): ReadonlyMap<
    TremoloElementType,
    CrossStaffTremoloRole
  > | null {
    return this.#crossStaffTremoloRoles;
  }

  set crossStaffTremoloRoles(
    value: ReadonlyMap<TremoloElementType, CrossStaffTremoloRole> | null
  ) {
    const current = this.#crossStaffTremoloRoles;
    const unchanged =
      current === value ||
      (current !== null &&
        value !== null &&
        current.size === value.size &&
        [...current].every(
          ([tremolo, role]) => value.get(tremolo)?.stemUp === role.stemUp
        ));
    if (unchanged) {
      return;
    }
    this.#crossStaffTremoloRoles = value;
    this.#renderNotes();
  }

  // `<music-tuplet tuplet-group>` wrappers that joined a resolved cross-staff
  // tuplet (measure.ts#redrawCrossStaffTuplets): forces its members' stems
  // into the gap and either suppresses its bracket or forces its side.
  // Structural values (no measured pixels), compared by content for the same
  // reason as crossStaffBeamStemOverrides above.
  get crossStaffTupletRoles(): ReadonlyMap<
    TupletElementType,
    CrossStaffTupletRole
  > | null {
    return this.#crossStaffTupletRoles;
  }

  set crossStaffTupletRoles(
    value: ReadonlyMap<TupletElementType, CrossStaffTupletRole> | null
  ) {
    const current = this.#crossStaffTupletRoles;
    const unchanged =
      current === value ||
      (current !== null &&
        value !== null &&
        current.size === value.size &&
        [...current].every(([tuplet, role]) => {
          const other = value.get(tuplet);
          return (
            other !== undefined &&
            other.stemUp === role.stemUp &&
            other.rendering === role.rendering
          );
        }));
    if (unchanged) {
      return;
    }
    this.#crossStaffTupletRoles = value;
    this.#renderNotes();
  }

  // Set by the ancestor <music-measure> for a tuplet member that is also a
  // double-stemmed beam member, so its numeral/bracket clears the shared beam
  // this staff never draws. Keyed by element, like
  // crossStaffBeamStemOverrides. The value is a px delta (beam Y minus the
  // element's zero-extension stem tip), added to naturalStemTipY: a delta is
  // origin-independent, whereas an absolute Y would need this staff's internal
  // CSS layout, which the measure can't see.
  get crossStaffTupletBeamY(): ReadonlyMap<
    NoteChordOrRestElementType,
    number
  > | null {
    return this.#crossStaffTupletBeamY;
  }

  set crossStaffTupletBeamY(
    value: ReadonlyMap<NoteChordOrRestElementType, number> | null
  ) {
    const current = this.#crossStaffTupletBeamY;
    // A tolerance, since the value is re-measured each redraw and a change
    // triggers the next one: sub-pixel jitter must not loop forever.
    const unchanged =
      current === value ||
      (current !== null &&
        value !== null &&
        current.size === value.size &&
        [...current].every(([element, y]) => {
          const otherY = value.get(element);
          return (
            otherY !== undefined &&
            Math.abs(otherY - y) < CROSS_STAFF_TUPLET_BEAM_Y_EPSILON_PX
          );
        }));
    if (unchanged) {
      return;
    }
    this.#crossStaffTupletBeamY = value;
    this.#renderNotes();
  }

  // Set by the ancestor <music-measure> for hairpins and markings it places
  // with both staves' geometry (measure.ts#redrawMeasureDynamics): 'measure'
  // hands drawing over to it, 'above'/'below' force this staff's own row.
  // Compared by content, like crossStaffBeamStemOverrides. Only a forced side
  // changes vertical space, so only that needs a full re-layout; handing a
  // hairpin over redraws just the dynamics containers, firing no events.
  get crossStaffDynamicsOverrides(): ReadonlyMap<
    NoteOrChordElementType,
    CrossStaffDynamicsOverride
  > | null {
    return this.#crossStaffDynamicsOverrides;
  }

  set crossStaffDynamicsOverrides(
    value: ReadonlyMap<
      NoteOrChordElementType,
      CrossStaffDynamicsOverride
    > | null
  ) {
    const current = this.#crossStaffDynamicsOverrides;
    const elements = new Set([
      ...(current?.keys() ?? []),
      ...(value?.keys() ?? []),
    ]);
    let changed = false;
    let sideChanged = false;
    for (const element of elements) {
      const before = current?.get(element);
      const after = value?.get(element);
      if (
        before?.hairpin === after?.hairpin &&
        before?.marking === after?.marking &&
        (before === undefined) === (after === undefined)
      ) {
        continue;
      }
      changed = true;
      const forcesSide = (placement: DynamicsPlacement | null | undefined) =>
        placement === 'above' || placement === 'below';
      if (
        forcesSide(before?.hairpin) ||
        forcesSide(before?.marking) ||
        forcesSide(after?.hairpin) ||
        forcesSide(after?.marking)
      ) {
        sideChanged = true;
      }
    }
    if (!changed) {
      return;
    }
    this.#crossStaffDynamicsOverrides = value;
    if (sideChanged) {
      this.#renderNotes();
      return;
    }
    this.#boundRenderDynamics();
  }

  // Set by the ancestor <music-composition>: the voices whose flutter-tongue
  // passage is still open entering this measure. Compared by content.
  get flutterCarryIn(): ReadonlySet<VoiceNumber> {
    return this.#flutterCarryIn;
  }
  set flutterCarryIn(value: ReadonlySet<VoiceNumber>) {
    const current = this.#flutterCarryIn;
    if (
      current.size === value.size &&
      [...current].every((voice) => value.has(voice))
    ) {
      return;
    }
    this.#flutterCarryIn = value;
    this.#renderNotes();
  }

  // Set by the ancestor <music-measure>: this staff's octave lines break
  // after these elements, so a one-hand line under a double-stemmed beam
  // encloses only its own notes (see measure.ts#crossStaffOctaveBreaks).
  // Compared by content; a change re-lays the staff, since a run's row can
  // differ from the whole span's and the vertical budget follows it.
  get crossStaffOctaveBreakAfter(): ReadonlySet<NoteChordOrRestElementType> | null {
    return this.#crossStaffOctaveBreakAfter;
  }

  set crossStaffOctaveBreakAfter(
    value: ReadonlySet<NoteChordOrRestElementType> | null
  ) {
    const current = this.#crossStaffOctaveBreakAfter;
    const unchanged =
      (current?.size ?? 0) === (value?.size ?? 0) &&
      [...(current ?? [])].every((element) => value?.has(element));
    if (unchanged) {
      return;
    }
    this.#crossStaffOctaveBreakAfter = value;
    this.#renderNotes();
  }
  // Set by the ancestor <music-composition> for every octave line crossing a
  // barline here: the row the line takes in this system, keyed by the first
  // element it covers. A line that `starts` here is drawn by this staff to its
  // end with no corner; one that only passes over is drawn by the composition,
  // but this staff still makes headroom for it. Compared by content.
  get octaveContinuations(): ReadonlyMap<
    Element,
    OctaveContinuationRow
  > | null {
    return this.#octaveContinuations;
  }

  set octaveContinuations(
    value: ReadonlyMap<Element, OctaveContinuationRow> | null
  ) {
    const current = this.#octaveContinuations;
    const unchanged =
      (current?.size ?? 0) === (value?.size ?? 0) &&
      [...(current ?? [])].every(([element, row]) => {
        const next = value?.get(element);
        return (
          next !== undefined &&
          next.starts === row.starts &&
          next.raisesPitch === row.raisesPitch &&
          Math.abs(next.rowY - row.rowY) < 0.5
        );
      });
    if (unchanged) {
      return;
    }
    this.#octaveContinuations = value;
    this.#renderNotes();
  }

  // The row an octave line over `elements` (from this staff's own render)
  // needs, in this staff's local coordinates — the same note clearance and
  // decoration push-out as its own lines. Null when it rendered none of them.
  octaveRowY(
    elements: readonly Element[],
    amount: OctaveShiftAmount
  ): number | null {
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const indices = elements
        .map((element) =>
          state.elements.indexOf(element as NoteChordOrRestElementType)
        )
        .filter((index) => index >= 0)
        .sort((a, b) => a - b);
      if (indices.length === 0) {
        continue;
      }
      const span: OctaveSpan = {
        amount,
        mode: 'sign',
        startIndex: indices[0],
        stopIndex: indices[indices.length - 1],
        members: indices.map((index) => ({
          index,
          isRest: state.elements[index].nodeName === MUSIC_REST_NODE,
        })),
        closedBy: 'implicit',
      };
      return this.#octaveSignRowY(span, isOctaveRaise(amount), voiceKey, state);
    }
    return null;
  }

  // A local octave-sign Y (see octaveRowY) in client coordinates.
  octaveLocalToClientY(y: number): number {
    const container = this.#octaveSignsContainers.values().next().value;
    const matrix = container?.getScreenCTM?.();
    if (matrix) {
      return matrix.d * y + matrix.f;
    }
    return this.transcribeContainer.getBoundingClientRect().top + y;
  }

  // Where this staff would draw each of its hairpins with no
  // crossStaffDynamicsOverrides in effect. The measure decides placement
  // from this, so it must never reflect an override, or a forced side would
  // feed back into the next decision.
  hairpinDefaultsForMeasure(): StaffHairpinDefaults {
    const result: StaffHairpinDefaults = {
      pairs: [],
      unpairedStarts: [],
      orphanEnds: [],
      swells: [],
    };
    // The voice containers' frame starts at the describe area's end.
    const containerLeft =
      this.transcribeContainer.getBoundingClientRect().left + this.describeEndX;
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const side = this.#defaultDynamicsSide(voiceKey, state);
      const placement: StaffHairpinPlacement = {
        kind: 'crescendo',
        side,
        baselineClientY: this.#dynamicsLocalToClientY(
          voiceKey,
          this.#dynamicsBaselineForSide(voiceKey, state, side)
        ),
      };
      const pairing = pairHairpinsWithLeftovers(
        state.elements,
        state.noteXPositions,
        { warnOrphans: false }
      );
      for (const pair of pairing.pairs) {
        result.pairs.push({
          ...placement,
          kind: pair.kind,
          startElement: pair.startElement,
          endElement: pair.endElement,
        });
      }
      for (const start of pairing.unpairedStarts) {
        result.unpairedStarts.push({ ...placement, ...start });
      }
      result.orphanEnds.push(...pairing.orphanEnds);
      const owners = this.#staffSwells(state);
      const conflicting = this.#conflictingSwells(state, pairing, owners);
      for (const owner of owners) {
        const element = state.elements[owner.index] as NoteOrChordElementType;
        const shape = element.swell;
        if (shape === null || conflicting.has(element)) {
          continue;
        }
        const end = this.#swellEnd(voiceKey, state, owner);
        result.swells.push({
          ...placement,
          element,
          shape,
          endClientX: containerLeft + end.endX,
          midClientX:
            containerLeft + this.#swellMidX(state, owner, end.rawEndX),
          endText:
            end.dynamicEnd === null
              ? null
              : {
                  ...end.dynamicEnd,
                  centerX: containerLeft + end.dynamicEnd.centerX,
                },
        });
      }
    }
    return result;
  }

  /**
   * For a swell the composition draws over a barline (client px): where an
   * entry of its chain stands, its length in beats, and where the swell may
   * start (clear of the entry's dynamic) and end (before the next entry, its
   * dynamic, and a `dynamic-end` this staff draws there). Null when this
   * staff doesn't draw the entry.
   */
  swellEntryGeometry(
    element: Element
  ): { x: number; startX: number; endX: number; beats: number } | null {
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const index = state.elements.indexOf(
        element as NoteChordOrRestElementType
      );
      if (index < 0 || element.nodeName === MUSIC_REST_NODE) {
        continue;
      }
      const containerLeft =
        this.transcribeContainer.getBoundingClientRect().left +
        this.describeEndX;
      const x = state.noteXPositions.get(index) ?? 0;
      const end = this.#swellEnd(voiceKey, state, {
        index,
        lastIndex: index,
      });
      return {
        x: containerLeft + x,
        startX:
          containerLeft +
          hairpinStartClearOf(
            x,
            this.#ownDynamicText(element as NoteOrChordElementType, x)
          ),
        endX: containerLeft + end.endX,
        beats: this.#beatLength(state, index),
      };
    }
    return null;
  }

  /**
   * Set by the ancestor <music-composition> for swells over a barline: the
   * entries whose own swell an earlier bar's covers, and the `dynamic-end`
   * of a chain that ends on one of this staff's entries. Compared by content.
   */
  get swellContinuations(): SwellContinuations {
    return this.#swellContinuations;
  }

  set swellContinuations(value: SwellContinuations) {
    const current = this.#swellContinuations;
    const sameCovered =
      current.covered.size === value.covered.size &&
      [...value.covered].every((element) => current.covered.has(element));
    const sameEnds =
      current.dynamicEnds.size === value.dynamicEnds.size &&
      [...value.dynamicEnds].every(
        ([element, marking]) => current.dynamicEnds.get(element) === marking
      );
    if (sameCovered && sameEnds) {
      return;
    }
    this.#swellContinuations = value;
    this.#renderNotes();
  }

  constructor() {
    super();

    this.#resolveKeySignature();

    this.#describeContainer = document.createElementNS(SVG_NS, 'g');
    this.#startRepeatContainer = document.createElementNS(SVG_NS, 'g');
    this.#startRepeatContainer.classList.add('start-repeat-container');
    this.#midBarBarlinesContainer = document.createElementNS(SVG_NS, 'g');
    this.#midBarBarlinesContainer.classList.add('mid-bar-barlines-container');
    this.#endWarningsContainer = document.createElementNS(SVG_NS, 'g');
    this.#endWarningsContainer.classList.add('end-warnings-container');
  }

  get staffLineCount(): number {
    return 5;
  }

  /**
   * Set by a standalone `<music-rhythm-line>` on the staff it draws itself
   * with: every entry is the rhythm line, with no stave, clef, key, time
   * signature, barline or bar to fill.
   */
  rhythmOnly = false;

  // A standalone rhythm line's notes are its own, slotted through.
  protected override get connectorRoot(): ParentNode {
    const host = (this.getRootNode() as ShadowRoot).host;
    return this.rhythmOnly && host !== undefined ? host : super.connectorRoot;
  }

  protected override get additionalStyles(): string {
    const rhythmOnly = this.rhythmOnly
      ? `
      .staff-container {
        border: none !important;
      }
      .staff-line,
      .end-barline {
        display: none;
      }
    `
      : '';
    return `${rhythmOnly}
      ::slotted(music-note),
      ::slotted(music-chord),
      ::slotted(music-rest) {
        position: absolute;
      }

      ::slotted(music-tuplet),
      ::slotted(music-tremolo) {
        display: contents;
      }
    `;
  }

  get keySig(): Note {
    return this.#effectiveKeySig;
  }

  set keySig(value: string) {
    this.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, value);
  }

  get mode(): Mode {
    return this.#effectiveMode;
  }

  set mode(value: string) {
    this.setAttribute(COMMON_ATTRIBUTES.MODE, value);
  }

  abstract get yCoordinates(): YCoordinates;

  abstract get octaves(): Octave[];

  public getKeyYCoordinates(): { useSharps: boolean; coordinates: number[] } {
    return this.getKeyYCoordinatesFor(this.effectiveKeySignature);
  }

  // Where `state`'s accidentals sit on this staff, in its own clef or in
  // `clef` where the staff can draw that clef.
  public abstract getKeyYCoordinatesFor(
    state: KeySignatureState,
    clef?: ClefType | null
  ): { useSharps: boolean; coordinates: number[] };

  protected abstract get clefSvg(): string;

  // One list serves both add and remove, so the two can't drift apart.
  #listeners(): [string, EventListener][] {
    return [
      [NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE, this.#boundDrawConnectors],
      [NOTE_EVENTS.NOTE_Y_CHANGE, this.#boundNoteYChange],
      [NOTE_EVENTS.DYNAMIC_ATTRIBUTE_CHANGE, this.#boundRenderDynamics],
      [NOTE_EVENTS.OCTAVE_ATTRIBUTE_CHANGE, this.#boundRenderOctaveSigns],
      // A trill change can move the written notehead's rightward footprint,
      // which only #renderNotes() recomputes.
      [NOTE_EVENTS.TRILL_ATTRIBUTE_CHANGE, this.#boundNoteYChange],
      [CLEF_EVENTS.ATTRIBUTE_CHANGE, this.#boundClefMarkerChange],
      [TUPLET_EVENTS.ATTRIBUTE_CHANGE, this.#boundNoteYChange],
      [TREMOLO_EVENTS.ATTRIBUTE_CHANGE, this.#boundTremoloChange],
    ];
  }

  protected onConnectedCallback() {
    // Re-resolve inherited attrs now that ancestors are reachable via closest()
    this.effectiveTimeSig = this.resolveTimeSignature();
    this.#resolveKeySignature();

    this.#buildDescribe();
    for (const [type, listener] of this.#listeners()) {
      this.addEventListener(type, listener);
    }
  }

  // Describe is: clef, key signature, time signature, and beams overlay
  #buildDescribe() {
    this.#describeContainer.classList.add('describe-container');
    this.transcribeContainer.appendChild(this.#describeContainer);
    this.#drawDescribeGlyphs();

    // Voice 1's containers up front; other voices' and the synthetic tracks'
    // are created on first use by #containerFor.
    this.#containerFor(this.#beamsContainers, 1, 'beams-container');
    this.#containerFor(this.#tupletContainers, 1, 'tuplets-container');
    this.#containerFor(this.#dynamicsContainers, 1, 'dynamics-container');
    this.#containerFor(this.#trillLinesContainers, 1, 'trill-lines-container');
    this.#containerFor(
      this.#octaveSignsContainers,
      1,
      'octave-signs-container'
    );
  }

  // At a row start: clef, key, time. Mid-row: a changed clef, then a key
  // change's naturals and new key, then a changed time signature.
  #drawDescribeGlyphs() {
    if (this.rhythmOnly) {
      this.#describeContainer.innerHTML = '';
      return;
    }
    const reminder = this.#describeReminder;
    if (this.#showDescribe) {
      this.#describeContainer.innerHTML = this.clefSvg;
      const keyEnd = this.#appendKeySignatureSvg(
        this.#describeContainer,
        CLEF_X_OFFSET
      );
      if (reminder?.time) {
        // The key's glyphs end CLEF_X_OFFSET past the offset it returns (see
        // #appendKeySignatureSvg); a row start shows the clef and key anyway.
        this.#appendDescribeSequence(keyEnd + CLEF_X_OFFSET, [
          { component: 'time', bracketed: true },
        ]);
      } else {
        this.#appendTimeSignatureSvgIfNecessary(
          this.#describeContainer,
          keyEnd + 5
        );
      }
      return;
    }
    if (reminder !== null) {
      this.#describeContainer.innerHTML = '';
      const items: DescribeItem[] = [];
      if (reminder.clef || this.#clefChangeAtBoundary) {
        items.push({ component: 'clef', bracketed: reminder.clef });
      }
      if (reminder.key || this.#keyChangeAtBoundary !== null) {
        items.push({ component: 'key', bracketed: reminder.key });
      }
      if (reminder.time || this.#timeChangeAtBoundary) {
        items.push({ component: 'time', bracketed: reminder.time });
      }
      this.#appendDescribeSequence(END_WARNING_GAP_PX, items);
      return;
    }
    const showClef = this.#clefChangeAtBoundary;
    this.#describeContainer.innerHTML = showClef ? this.clefSvg : '';
    const keyChange = this.#keyChangeAtBoundary;
    if (keyChange === null) {
      this.#appendTimeSignatureSvgIfNecessary(
        this.#describeContainer,
        CLEF_X_OFFSET + 5
      );
      return;
    }
    // The row-start key's first accidental sits at twice CLEF_X_OFFSET (see
    // #appendKeySignatureSvg); a key change after a clef starts there too.
    const keyEnd = this.#appendKeyChangeSvg(
      this.#describeContainer,
      showClef ? CLEF_X_OFFSET * 2 : END_WARNING_GAP_PX,
      keyChange,
      null
    );
    if (this.#timeChangeAtBoundary) {
      this.#describeContainer.appendChild(
        this.#timeSignatureSvgAt(
          keyEnd + END_WARNING_GAP_PX,
          this.effectiveTimeSig
        )
      );
    }
  }

  // Clef, key and time from `left`, the bracketed ones inside one pair of
  // parentheses. A bracketed key is a reminder, so it has no naturals.
  #appendDescribeSequence(left: number, items: readonly DescribeItem[]) {
    const container = this.#describeContainer;
    const firstBracketed = items.findIndex((item) => item.bracketed);
    const lastBracketed = items.map((item) => item.bracketed).lastIndexOf(true);
    const parenTop = STAFF_LINE_START - REMINDER_PAREN_OVERHANG_PX;
    const parenHeight =
      (this.staffLineCount - 1) * STAFF_LINE_SPACING +
      REMINDER_PAREN_OVERHANG_PX * 2;
    let x = left;
    items.forEach((item, i) => {
      if (i === firstBracketed) {
        container.appendChild(
          createParenthesisSvg(
            'open',
            x,
            parenTop,
            REMINDER_PAREN_WIDTH_PX,
            parenHeight
          )
        );
        x += REMINDER_PAREN_WIDTH_PX + REMINDER_PAREN_GAP_PX;
      }
      if (item.component === 'clef') {
        const clef = document.createElementNS(SVG_NS, 'g');
        clef.setAttribute('transform', `translate(${x}, 0)`);
        clef.innerHTML = this.clefSvg;
        container.appendChild(clef);
        x += CLEF_X_OFFSET * 2;
      } else if (item.component === 'key') {
        const state = this.effectiveKeySignature;
        const change =
          item.bracketed || this.#keyChangeAtBoundary === null
            ? { from: state, to: state }
            : this.#keyChangeAtBoundary;
        x = this.#appendKeyChangeSvg(container, x, change, null);
      } else {
        const [beats, beatType] = this.effectiveTimeSig;
        container.appendChild(
          this.#timeSignatureSvgAt(x, this.effectiveTimeSig)
        );
        x += timeSignatureWidth(`${beats}/${beatType}` as TimeSignature);
      }
      if (i === lastBracketed) {
        x += REMINDER_PAREN_GAP_PX;
        container.appendChild(
          createParenthesisSvg(
            'close',
            x,
            parenTop,
            REMINDER_PAREN_WIDTH_PX,
            parenHeight
          )
        );
        x += REMINDER_PAREN_WIDTH_PX;
      }
      if (item.component !== 'clef' && i < items.length - 1) {
        x += END_WARNING_GAP_PX;
      }
    });
  }

  #refreshDescribe() {
    if (!this.isConnected) {
      return;
    }
    this.#drawDescribeGlyphs();
    if (this.#voices.size > 0) {
      this.#renderNotes();
    }
  }

  refreshInheritedAttrs() {
    this.effectiveTimeSig = this.resolveTimeSignature();
    this.#resolveKeySignature();
    this.#refreshDescribe();
  }

  #appendKeySignatureSvg(svg: SVGElement, xOffset: number) {
    const { useSharps, coordinates } = this.getKeyYCoordinates();
    const g = document.createElementNS(SVG_NS, 'svg');
    g.setAttribute('class', 'key-signature');
    g.setAttribute('x', xOffset.toString());
    g.setAttribute('y', '-15');
    if (coordinates.length) {
      const createSvgFunc = useSharps ? createSharpSvg : createFlatSvg;
      const Width = useSharps ? KEY_SIG_SHARP_WIDTH : KEY_SIG_FLAT_WIDTH;
      const yOffset = useSharps ? 0 : KEY_SIG_FLAT_Y_OFFSET;
      for (const y of coordinates) {
        const svg = createSvgFunc();
        svg.setAttribute('transform', `translate(${xOffset}, ${y + yOffset})`);
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        g.appendChild(svg);
        xOffset += Width;
      }
    }

    svg.appendChild(g);

    return xOffset;
  }

  // A key change from `left`: the naturals cancelling the old key, then the
  // new key, in `clef` where given. Returns where it ends.
  #appendKeyChangeSvg(
    parent: SVGElement,
    left: number,
    change: KeyChange,
    clef: ClefType | null
  ): number {
    const group = document.createElementNS(SVG_NS, 'svg');
    group.setAttribute('class', 'key-change');
    group.setAttribute('y', '-15');
    let x = left;
    const naturals = resolveCancellationNaturals(change.from, change.to);
    const old = this.getKeyYCoordinatesFor(change.from, clef).coordinates;
    for (const natural of naturals) {
      const glyph = createNaturalSvg();
      glyph.classList.add('cancellation-natural');
      glyph.setAttribute(
        'transform',
        `translate(${x}, ${
          (old[natural.orderIndex] ?? 0) + KEY_SIG_NATURAL_Y_OFFSET
        })`
      );
      group.appendChild(glyph);
      x += KEY_SIG_NATURAL_WIDTH;
    }
    const { useSharps, coordinates } = this.getKeyYCoordinatesFor(
      change.to,
      clef
    );
    if (naturals.length > 0 && coordinates.length > 0) {
      x += KEY_SIG_CANCEL_GAP_PX;
    }
    for (const y of coordinates) {
      const glyph = useSharps ? createSharpSvg() : createFlatSvg();
      glyph.setAttribute(
        'transform',
        `translate(${x}, ${y + (useSharps ? 0 : KEY_SIG_FLAT_Y_OFFSET)})`
      );
      group.appendChild(glyph);
      x += useSharps ? KEY_SIG_SHARP_WIDTH : KEY_SIG_FLAT_WIDTH;
    }
    parent.appendChild(group);
    return x;
  }

  // A time signature whose numerals start at `left`.
  #timeSignatureSvgAt(
    left: number,
    [beats, beatType]: [BeatsInMeasure, BeatTypeInMeasure]
  ): SVGSVGElement {
    const width = timeSignatureWidth(`${beats}/${beatType}` as TimeSignature);
    const svg = createTimeSignatureSvg(beats, beatType);
    svg.setAttribute(
      'transform',
      `translate(${
        left - TIME_SIG_GLYPH_CENTER_X_PX + width / 2
      }, ${TIME_SIG_Y_TRANSLATE})`
    );
    return svg;
  }

  #appendTimeSignatureSvgIfNecessary(parentSvg: SVGElement, xOffset: number) {
    const measure = this.closest(MUSIC_MEASURE);
    const composition = this.closest(MUSIC_COMPOSITION);
    // "First measure" from DOM position: the composition writes `number` in a
    // microtask, too late for a staff mounted with a fresh first measure.
    // `number` is the fallback for a standalone <music-measure>.
    const isFirstMeasure =
      measure != null &&
      (composition != null
        ? composition.querySelector(MUSIC_MEASURE) === measure
        : measure.getAttribute('number') === '1');

    if (isFirstMeasure || measure == null || this.#timeChangeAtBoundary) {
      const timeSigSvg = createTimeSignatureSvg(...this.effectiveTimeSig);
      timeSigSvg.setAttribute(
        'transform',
        `translate(${xOffset}, ${TIME_SIG_Y_TRANSLATE})`
      );
      parentSvg.appendChild(timeSigSvg);
    }
  }

  protected override onDisconnectedCallback(): void {
    for (const element of this.#crossVoiceElements) {
      resetCrossVoiceState(element);
    }
    this.#crossVoiceElements.clear();
    for (const [type, listener] of this.#listeners()) {
      this.removeEventListener(type, listener);
    }
    this.#sharedDynamicsRows = {};
    this.#techniqueTextRunOn = null;
    this.#carriedTechniqueTexts = [];
    this.#rowRightX = null;
  }

  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null
  ): void {
    if (oldValue === newValue) {
      return;
    }

    if (name === 'group' || name === 'group-id') {
      this.dispatchGroupAttributeChange();
      return;
    }

    if (name === 'label') {
      this.dispatchLabelAttributeChange();
      return;
    }

    if (name === 'part') {
      this.dispatchTabLinkAttributeChange();
      return;
    }

    if (name === COMMON_ATTRIBUTES.TIME) {
      this.effectiveTimeSig = this.resolveTimeSignature();
    } else if (
      name === COMMON_ATTRIBUTES.MODE ||
      name === COMMON_ATTRIBUTES.KEY_SIG
    ) {
      this.#resolveKeySignature();
    }
    this.#refreshDescribe();
  }

  protected onHandleSlotChange(event: Event) {
    this.#renderFromSlot(event.target as HTMLSlotElement);
  }

  // Re-run the full slot pipeline (flatten → bar-fit → beams → render). Needed
  // when a `<music-arpeggio>` mutates: its run notes gain a `duration` and the
  // groups must be re-flattened, which the cached per-voice state can't do.
  #reRenderFromCurrentSlot(): void {
    const slot = this.shadowRoot?.querySelector('slot');
    if (slot) {
      this.#renderFromSlot(slot as HTMLSlotElement);
    }
  }

  #renderFromSlot(slot: HTMLSlotElement) {
    // Flattened, so a standalone rhythm line's slot hands over its notes.
    const assignedElements = slot.assignedElements({ flatten: true });
    this.upgradeAssignedElements(assignedElements);
    const assigned = assignedElements.filter(
      (e) =>
        isNoteNodeName(e.nodeName) ||
        isChordNodeName(e.nodeName) ||
        e.nodeName === MUSIC_REST_NODE ||
        e.nodeName === MUSIC_TUPLET_NODE ||
        e.nodeName === MUSIC_ARPEGGIO_NODE ||
        e.nodeName === MUSIC_TREMOLO_NODE ||
        e.nodeName === MUSIC_CLEF_NODE ||
        e.nodeName === MUSIC_BARLINE_NODE ||
        e.nodeName === MUSIC_VOICE_NODE ||
        e.nodeName === MUSIC_RHYTHM_LINE_NODE
    );

    const { voices, streamMarkers, rhythmLine } = flattenStaffSlotElements(
      assigned,
      this.isPitched ? 'pitched' : 'drum'
    );
    this.#voices = this.rhythmOnly ? new Map() : voices;
    this.#rhythmLine = this.rhythmOnly
      ? flattenRhythmLine(assignedElements)
      : rhythmLine;
    this.#setStreamMarkers(
      this.isPitched ? streamMarkers : this.#withoutClefMarkers(streamMarkers)
    );
    this.#renderNotes();
  }

  // Synthetic elements (a combined-voices chord or shared whole-measure rest)
  // are re-derived every pass: removed and recreated, never diffed.
  #syntheticElements: HTMLElement[] = [];
  // The chord each combined entry is drawn in.
  #combinedChords = new Map<NoteOrChordElementType, ChordElementType>();
  #clearSyntheticElements(): void {
    for (const element of this.#syntheticElements) {
      element.remove();
    }
    this.#syntheticElements = [];
    this.#combinedChords.clear();
  }

  /** What draws `entry`: itself, or the chord two voices were combined into. */
  protected drawnEntryOf(entry: NoteOrChordElementType): HTMLElement {
    return this.#combinedChords.get(entry) ?? entry;
  }

  // Builds the <music-chord> for an auto-combine group, fully assembled before
  // it connects so its `.notes` sees every tone from the start.
  #synthesizeCombinedChord(group: CombinedGroup): ChordElementType {
    const chord = document.createElement(MUSIC_CHORD) as ChordElementType;
    chord.setAttribute('duration', group.duration);
    const reference = group.members[0].element;
    if (reference.articulation !== null) {
      chord.setAttribute('articulation', reference.articulation);
    }
    if (reference.dynamic !== null) {
      chord.setAttribute('dynamic', reference.dynamic);
    }
    if (reference.dynamicReminder) {
      chord.setAttribute('dynamic-reminder', '');
    }
    if ((reference.dynamicText ?? null) !== null) {
      chord.setAttribute('dynamic-text', reference.dynamicText as string);
    }
    if (reference.crescendo !== null) {
      chord.setAttribute('crescendo', reference.crescendo);
    }
    if (reference.decrescendo !== null) {
      chord.setAttribute('decrescendo', reference.decrescendo);
    }
    if (reference.tremolo !== null) {
      chord.setAttribute('tremolo', String(reference.tremolo));
    }
    if (reference.tremoloTuplet !== null) {
      chord.setAttribute('tremolo-tuplet', String(reference.tremoloTuplet));
    }
    if (reference.tremoloLabel !== null) {
      chord.setAttribute('tremolo-label', reference.tremoloLabel);
    }
    if (reference.articulationRepeat) {
      chord.setAttribute('articulation-repeat', '');
    }
    if (reference.breathMark !== null) {
      chord.setAttribute('breath-mark', reference.breathMark);
    }
    if ((reference.swell ?? null) !== null) {
      chord.setAttribute('swell', reference.swell as string);
    }
    if ((reference.dynamicEnd ?? null) !== null) {
      chord.setAttribute('dynamic-end', reference.dynamicEnd as string);
    }
    if (reference.stemMark !== null) {
      chord.setAttribute('stem-mark', reference.stemMark);
    }
    if (reference.size === 'cue') {
      chord.setAttribute('size', 'cue');
    }
    for (const tone of group.tones) {
      const note = document.createElement(MUSIC_NOTE);
      note.setAttribute('note', tone.value);
      if (tone.octave !== null) {
        note.setAttribute('octave', `${tone.octave}`);
      }
      chord.appendChild(note);
    }
    (this.wrapperElement ?? this.staffContainer).appendChild(chord);
    this.#syntheticElements.push(chord);
    return chord;
  }

  // Builds the synthetic <music-rest> for a v1-scoped shared whole-measure
  // rest (rules/voiceRestRules.ts) — represents every voice's silence at
  // once, so it carries no voice-specific state at all.
  #synthesizeSharedRest(duration: DurationType): RestElementType {
    const rest = document.createElement(MUSIC_REST) as RestElementType;
    rest.setAttribute('duration', duration);
    (this.wrapperElement ?? this.staffContainer).appendChild(rest);
    this.#syntheticElements.push(rest);
    return rest;
  }

  // One voice's staff-Y coordinates; each element's beat-offset picks its clef
  // segment. Used by Pass 1.5, and by #buildVoiceRenderState for tracks that
  // don't exist yet then (the synthetic ones).
  #resolveVoiceStaffYCoords(
    elements: NoteChordOrRestElementType[],
    beatOffsets: number[]
  ): VoiceStaffYCoords {
    const noteStaffYCoords = new Map<NoteElementType, number>();
    const chordStaffYCoords = new Map<ChordElementType, number[]>();
    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];
      const beatOffset = beatOffsets[i];
      if (isNoteNodeName(element.nodeName)) {
        const noteElement = element as NoteElementType;
        const written = this.#noteToYCoordinateAtBeatOffset(
          noteElement.note,
          noteElement.octave ?? undefined,
          beatOffset
        );
        const unpitched = noteElement.unpitched ?? null;
        noteStaffYCoords.set(
          noteElement,
          unpitched === null
            ? written
            : resolveUnpitchedStaffY(unpitched, written)
        );
      } else if (isChordNodeName(element.nodeName)) {
        const chordElement = element as ChordElementType;
        const unpitched = chordElement.toneUnpitched ?? [];
        chordStaffYCoords.set(
          chordElement,
          this.#resolveChordStaffYCoordinates(
            chordElement.notes,
            beatOffset
          ).map((written, tone) => {
            const placement = unpitched[tone] ?? null;
            return placement === null
              ? written
              : resolveUnpitchedStaffY(placement, written);
          })
        );
      }
    }
    this.#placeTriangles(elements, noteStaffYCoords, chordStaffYCoords);
    return { noteStaffYCoords, chordStaffYCoords };
  }

  // Triangles have no defined pitch: their Y replaces the pitch-derived one
  // (see rules/noteheadRules.ts#resolveTriangleStaffYs). Runs twice per pass,
  // because voice 3's direction heuristic reads these Ys before any stem is
  // known: first against heads alone, then with `resolvedStem` once
  // buildBeamsRenderer has settled directions and extensions. The second run
  // only moves a triangle further out, so entries the first run saw but the
  // second no longer has (moved to the 'combined' track) stay cleared.
  #placeTriangles(
    elements: NoteChordOrRestElementType[],
    noteStaffYCoords: Map<NoteElementType, number>,
    chordStaffYCoords: Map<ChordElementType, number[]>,
    resolvedStem?: (index: number) => {
      stemUp: boolean;
      stemExtensionPx: number;
      noFlags: boolean;
    }
  ): void {
    if (
      !elements.some(
        (element) =>
          isNoteNodeName(element.nodeName) &&
          isTriangle((element as NoteElementType).notehead)
      )
    ) {
      return;
    }
    const entries = elements.map((element, i): TrianglePlacementEntry => {
      if (element.nodeName === MUSIC_REST_NODE) {
        return { kind: 'break' };
      }
      if (isNoteNodeName(element.nodeName)) {
        const notehead = (element as NoteElementType).notehead;
        if (notehead === 'triangle-up' || notehead === 'triangle-down') {
          const previous = elements[i - 1];
          return {
            kind: 'triangle',
            notehead,
            tiedFromPrevious:
              isNoteNodeName(previous?.nodeName ?? '') &&
              tiesOn((previous as NoteElementType).tie),
          };
        }
      }
      const headYs = getStaffYs(element, noteStaffYCoords, chordStaffYCoords);
      const stem = resolvedStem?.(i);
      const duration = (element as NoteElementType | ChordElementType).duration;
      const scale = entryScale(element);
      return {
        kind: 'pitched',
        headYs,
        stemTipY: stem
          ? resolveStemTipY({
              headYs,
              stemUp: stem.stemUp,
              stemless: isStemlessDuration(duration),
              noFlags: stem.noFlags,
              stemExtensionPx: stem.stemExtensionPx,
              baseStemLengthPx: scale * BASE_STEM_LENGTH_PX,
              flagExtensionPx:
                scale *
                flagStemExtensionPx(durationToFlagCountMap.get(duration) ?? 0),
            })
          : null,
      };
    });
    const triangleYs = resolveTriangleStaffYs(entries, {
      topLineY: STAFF_TOP_LINE_Y,
      bottomLineY: STAFF_BOTTOM_LINE_Y,
      outsideStaffPx: TRIANGLE_OUTSIDE_STAFF_PX,
      runClearancePx: TRIANGLE_RUN_CLEARANCE_PX,
    });
    for (const [i, y] of triangleYs) {
      const triangle = elements[i] as NoteElementType;
      const firstRunY = noteStaffYCoords.get(triangle) ?? y;
      const outerY = forcedStemUp(triangle.notehead)
        ? Math.max(firstRunY, y)
        : Math.min(firstRunY, y);
      noteStaffYCoords.set(triangle, resolvedStem ? outerY : y);
    }
  }

  #crossStaffTremoloRoleOf(
    element: NoteChordOrRestElementType
  ): CrossStaffTremoloRole | undefined {
    const parent = element.parentElement;
    return parent?.nodeName === MUSIC_TREMOLO_NODE
      ? this.#crossStaffTremoloRoles?.get(parent as TremoloElementType)
      : undefined;
  }

  // Builds one voice key's VoiceRenderState. Stems are policy-driven on a real
  // multi-voice track, pitch-driven for a single voice and the 'combined'
  // track.
  #buildVoiceRenderState(
    voiceKey: VoiceKey,
    elements: NoteChordOrRestElementType[],
    beatOffsets: number[],
    tupletsByIndex: Map<number, TupletElementType[]>,
    arpeggioGroups: ArpeggioGroupPlacement[],
    tremoloGroups: TremoloGroupPlacement[],
    direction: VoiceDirection,
    pitchDriven: boolean,
    accidentals: NoteAccidentals,
    precomputedYCoords?: VoiceStaffYCoords
  ): VoiceRenderState {
    const { noteStaffYCoords, chordStaffYCoords } =
      precomputedYCoords ??
      this.#resolveVoiceStaffYCoords(elements, beatOffsets);

    const arpeggioRunIndices = new Set<number>(
      arpeggioGroups.flatMap((group) => group.runIndices)
    );
    const stemDirectionsOverride = pitchDriven
      ? undefined
      : determineVoiceStemDirections(elements, direction);
    // A beam-group or cross-staff tremolo member is beamed by the ancestor
    // <music-measure>; excluded here, it still reads as beamed (no flag)
    // without joining a same-staff run.
    const externallyBeamedIndices = new Set(
      elements
        .map((_, i) => i)
        .filter((i) => {
          const element = elements[i];
          return (
            element.nodeName !== MUSIC_REST_NODE &&
            ((element as NoteElementType | ChordElementType).beamGroup !==
              null ||
              this.#crossStaffTremoloRoleOf(element) !== undefined)
          );
        })
    );
    // A rest in a cross-staff beam group is positioned by the ancestor
    // <music-measure>, so #spaceElements() skips it.
    const externallyPositionedRestIndices = new Set(
      elements
        .map((_, i) => i)
        .filter((i) => {
          const element = elements[i];
          return (
            element.nodeName === MUSIC_REST_NODE &&
            (element as RestElementType).beamGroup !== null
          );
        })
    );
    // `stem-direction` merges into the cross-staff override map; spread
    // order makes the author's choice win.
    const authoredStemOverrides = new Map<
      NoteChordOrRestElementType,
      boolean
    >();
    for (const element of elements) {
      if (element.nodeName === MUSIC_REST_NODE) {
        continue;
      }
      const stemDirection = (element as NoteElementType | ChordElementType)
        .stemDirection;
      const triangleStemUp = isNoteNodeName(element.nodeName)
        ? forcedStemUp((element as NoteElementType).notehead)
        : null;
      if (triangleStemUp !== null) {
        if (
          stemDirection !== null &&
          (stemDirection === 'up') !== triangleStemUp
        ) {
          console.warn(
            `[music-note] stem-direction="${stemDirection}" is ignored: a ${
              (element as NoteElementType).notehead
            } notehead's stem always points away from its tip.`
          );
        }
        authoredStemOverrides.set(element, triangleStemUp);
      } else if (stemDirection !== null) {
        authoredStemOverrides.set(element, stemDirection === 'up');
      }
    }
    const crossStaffTupletStemOverrides = new Map<
      NoteChordOrRestElementType,
      boolean
    >();
    if (this.#crossStaffTupletRoles !== null) {
      for (let i = 0; i < elements.length; i++) {
        const role = tupletsByIndex
          .get(i)
          ?.map((tuplet) => this.#crossStaffTupletRoles?.get(tuplet))
          .find((found) => found !== undefined);
        if (role !== undefined && elements[i].nodeName !== MUSIC_REST_NODE) {
          crossStaffTupletStemOverrides.set(elements[i], role.stemUp);
        }
      }
    }
    const crossStaffTremoloStemOverrides = new Map<
      NoteChordOrRestElementType,
      boolean
    >();
    for (const element of elements) {
      const role = this.#crossStaffTremoloRoleOf(element);
      if (role !== undefined && element.nodeName !== MUSIC_REST_NODE) {
        crossStaffTremoloStemOverrides.set(element, role.stemUp);
      }
    }
    const combinedStemOverrides:
      | ReadonlyMap<NoteChordOrRestElementType, boolean>
      | undefined =
      authoredStemOverrides.size > 0 ||
      crossStaffTupletStemOverrides.size > 0 ||
      crossStaffTremoloStemOverrides.size > 0 ||
      this.#crossStaffBeamStemOverrides
        ? new Map([
            ...(this.#crossStaffBeamStemOverrides ?? []),
            ...crossStaffTupletStemOverrides,
            ...crossStaffTremoloStemOverrides,
            ...authoredStemOverrides,
          ])
        : undefined;
    const { beamsBuilder, beamRenderer, stemDirections } = buildBeamsRenderer(
      elements,
      this.effectiveTimeSig,
      noteStaffYCoords,
      chordStaffYCoords,
      tupletsByIndex,
      arpeggioRunIndices,
      // The 'combined' track's own array indices are contiguous (0..N-1)
      // but its real beat-time gaps between entries are not — see
      // rules/voiceCombineRules.ts. Every other track's positions are
      // still derived by BeamsBuilder's own sequential accumulation.
      voiceKey === 'combined' ? beatOffsets : undefined,
      stemDirectionsOverride,
      externallyBeamedIndices,
      combinedStemOverrides,
      this.#clefMarkers.map((marker) => this.#markerBeatOffset(marker)),
      tremoloGroups,
      mergeMarkerBeats(this.ownMarkerBeats, this.measureMarkerBeats)
        .filter((marker) => marker.kind === 'barline')
        .map((marker) => marker.beat),
      new Set(
        elements
          .map((element, i) => (this.#flutterTongued.has(element) ? i : -1))
          .filter((i) => i >= 0)
      )
    );
    // Beamed lengths come from the beam line and cross-staff ones from the
    // ancestor <music-measure>, so only unbeamed stems take their rule length.
    const hasOwnStem = (i: number): boolean => {
      const { nodeName, duration } = elements[i];
      return (
        nodeName !== MUSIC_REST_NODE &&
        !beamsBuilder.isBeamed(i) &&
        !isStemlessDuration(duration)
      );
    };
    const unbeamedExtensionPx = (i: number): number => {
      if (!hasOwnStem(i)) {
        return 0;
      }
      const element = elements[i] as NoteElementType | ChordElementType;
      const headYs = getStaffYs(element, noteStaffYCoords, chordStaffYCoords);
      // A cue stem is the rule's length at its scale.
      return (
        entryScale(element) *
        unbeamedTremoloStemExtensionPx({
          tremolo: element.tremolo,
          stemMark: element.stemMark,
          duration: element.duration,
          headYs,
          stemUp: stemDirections[i],
          staff: STAFF_BAND,
          stemExtensionPx: unbeamedStemExtensionPx(
            headYs,
            stemDirections[i],
            durationToFlagCountMap.get(element.duration) ?? 0,
            !(
              isNoteNodeName(element.nodeName) &&
              suppressesLedgerLines((element as NoteElementType).notehead)
            )
          ),
        })
      );
    };
    this.#placeTriangles(
      elements,
      noteStaffYCoords,
      chordStaffYCoords,
      (i) => ({
        stemUp: stemDirections[i],
        stemExtensionPx: beamRenderer.stemExtension(i) + unbeamedExtensionPx(i),
        noFlags: beamsBuilder.isBeamed(i),
      })
    );
    const unbeamedExtensionsPx = elements.map((_, i) => unbeamedExtensionPx(i));
    const unbeamedStemTipExtensionsPx = elements.map((element, i) => {
      if (!hasOwnStem(i)) {
        return 0;
      }
      const headYs = getStaffYs(element, noteStaffYCoords, chordStaffYCoords);
      const scale = entryScale(element);
      return (
        unbeamedExtensionsPx[i] +
        (Math.max(...headYs) - Math.min(...headYs)) +
        scale *
          flagStemExtensionPx(
            durationToFlagCountMap.get(element.duration) ?? 0
          ) -
        (1 - scale) * BASE_STEM_LENGTH_PX
      );
    });

    const tremoloInks = elements.map((element, i) => {
      if (element.nodeName === MUSIC_REST_NODE) {
        return 0;
      }
      const noteOrChord = element as NoteElementType | ChordElementType;
      const headYs = getStaffYs(element, noteStaffYCoords, chordStaffYCoords);
      if (headYs.length === 0) {
        return 0;
      }
      return tremoloInkPastStemPx({
        tremolo: noteOrChord.tremolo ?? null,
        stemMark: noteOrChord.stemMark,
        tuplet: noteOrChord.tremoloTuplet ?? null,
        duration: element.duration,
        headY: stemDirections[i] ? Math.min(...headYs) : Math.max(...headYs),
        stemUp: stemDirections[i],
      });
    });

    const beamedIndices = new Set(
      elements.map((_, i) => i).filter((i) => beamsBuilder.isBeamed(i))
    );
    const tupletGroups = buildTupletGroups(elements, tupletsByIndex);

    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];
      const stemUp = stemDirections[i];
      const isBeamed = beamsBuilder.isBeamed(i);
      // The measure writes an externally beamed member's stemExtension.
      const isExternallyBeamed = externallyBeamedIndices.has(i);
      const extension = beamRenderer.stemExtension(i);

      if (element.nodeName === MUSIC_REST_NODE) {
        // no stem/beam/accidental properties — position is set in
        // #spaceElements() via restToYCoordinate(duration, voiceRestContext)
      } else if (isNoteNodeName(element.nodeName)) {
        const noteElement = element as NoteElementType;
        const staffY = noteStaffYCoords.get(noteElement) ?? null;
        const triangle = isTriangle(noteElement.notehead);
        noteElement.batchUpdate(() => {
          noteElement.pitchless = voiceKey === 'rhythm';
          noteElement.stemUp = stemUp;
          if (!isExternallyBeamed) {
            noteElement.stemExtension = isBeamed
              ? extension
              : unbeamedExtensionsPx[i];
          }
          noteElement.noFlags = isBeamed;
          noteElement.showAccidental =
            voiceKey === 'rhythm'
              ? null
              : accidentals.noteShowAccidentals.get(noteElement);
          noteElement.accidentalParenthesized =
            accidentals.parenthesizedAccidentals.has(noteElement);
          noteElement.staffY = staffY;
          noteElement.nominalStaffY = triangle
            ? this.#noteToYCoordinateAtBeatOffset(
                noteElement.note,
                noteElement.octave ?? 4,
                beatOffsets[i]
              )
            : null;
          noteElement.resolvedGraceAccidentals =
            accidentals.graceShowAccidentals.get(noteElement) ?? null;
          noteElement.resolvedTrillFinishAccidentals =
            accidentals.trillFinishShowAccidentals.get(noteElement) ?? null;
          noteElement.resolvedTrillPitch = noteElement.trill
            ? resolveTrillPitch(
                noteElement.note,
                noteElement.octave ?? 4,
                this.#effectiveKeySig,
                this.#effectiveMode,
                noteElement.trillAccidental,
                noteElement.trillNote,
                noteElement.trillQuarterTone
              )
            : null;
        });
      } else {
        const chordElement = element as ChordElementType;
        const staffYCoordinates = chordStaffYCoords.get(chordElement) ?? [];
        const chordAccidentals =
          accidentals.chordNoteAccidentals.get(chordElement) ?? [];
        chordElement.batchUpdate(() => {
          chordElement.stemUp = stemUp;
          if (!isExternallyBeamed) {
            chordElement.stemExtension = isBeamed
              ? extension
              : unbeamedExtensionsPx[i];
          }
          chordElement.noFlags = isBeamed;
          chordElement.staffYCoordinates = staffYCoordinates;
          chordElement.noteAccidentals = chordAccidentals;
          chordElement.noteAccidentalsParenthesized =
            accidentals.chordParenthesizedAccidentals.get(chordElement) ?? [];
          chordElement.resolvedGraceAccidentals =
            accidentals.graceShowAccidentals.get(chordElement) ?? null;
          chordElement.resolvedTrillFinishAccidentals =
            accidentals.trillFinishShowAccidentals.get(chordElement) ?? null;
          chordElement.resolvedTrillPitch = chordElement.trill
            ? this.#resolveChordTrillPitch(chordElement, staffYCoordinates)
            : null;
        });
      }
    }

    const state: VoiceRenderState = {
      elements,
      beatOffsets,
      tupletsByIndex,
      tupletGroups,
      beamRenderer,
      stemDirections,
      unbeamedStemTipExtensionsPx,
      tremoloInkPastStemPx: tremoloInks,
      tremoloScaleByIndex: computeTremoloScaleByIndex(tremoloGroups),
      beamedIndices,
      externallyBeamedIndices,
      externallyPositionedRestIndices,
      noteStaffYCoords,
      chordStaffYCoords,
      noteXPositions: new Map(),
      firstGraceHeadXPositions: new Map(),
      writtenTrillFootprints: new Map(),
      trillFinishFootprints: new Map(),
      direction: pitchDriven ? null : direction,
    };
    // Resolved before #spaceElements(), which reads them.
    state.writtenTrillFootprints = this.#computeWrittenTrillFootprints(state);
    state.trillFinishFootprints = this.#computeTrillFinishFootprints(state);
    return state;
  }

  #renderNotes(): void {
    this.#clearSyntheticElements();

    const voiceNumbers = [...this.#voices.keys()];
    const isMultiVoice = voiceNumbers.length > 1;

    // Pass 1: per real voice — bar-fit truncate, compute beat offsets.
    type Pass1Voice = {
      elements: NoteChordOrRestElementType[];
      beatOffsets: number[];
      tupletsByIndex: Map<number, TupletElementType[]>;
      arpeggioGroups: ArpeggioGroupPlacement[];
      tremoloGroups: TremoloGroupPlacement[];
    };
    const pass1ByVoice = new Map<VoiceNumber, Pass1Voice>();
    this.#beatOffsetByElement = new Map();
    for (const voiceNumber of voiceNumbers) {
      const voiceData = this.#voices.get(voiceNumber);
      if (!voiceData) {
        continue;
      }
      const { allowedElementCount, error } = computeAllowedElementCount(
        voiceData.flatElements,
        this.effectiveTimeSig,
        voiceData.tupletsByIndex,
        voiceData.arpeggioGroups,
        voiceData.tremoloGroups
      );
      if (error !== null) {
        console.warn(isMultiVoice ? `[voice ${voiceNumber}] ${error}` : error);
      }
      for (let i = 0; i < voiceData.flatElements.length; i++) {
        voiceData.flatElements[i].style.display =
          i < allowedElementCount ? '' : 'none';
      }
      const elements = voiceData.flatElements.slice(0, allowedElementCount);
      const arpeggioRunIndices = new Set<number>(
        voiceData.arpeggioGroups.flatMap((group) => group.runIndices)
      );
      // A tremolo cut by the bar-fit falls back to plain notes.
      const tremoloGroups = voiceData.tremoloGroups.filter((group) =>
        group.memberIndices.every((index) => index < allowedElementCount)
      );
      const beatOffsets = computeBeatOffsets(
        elements,
        voiceData.tupletsByIndex,
        arpeggioRunIndices,
        computeTremoloScaleByIndex(tremoloGroups)
      );
      elements.forEach((element, i) =>
        this.#beatOffsetByElement.set(element, beatOffsets[i])
      );
      pass1ByVoice.set(voiceNumber, {
        elements,
        beatOffsets,
        tupletsByIndex: voiceData.tupletsByIndex,
        arpeggioGroups: voiceData.arpeggioGroups,
        tremoloGroups,
      });
    }

    // The rhythm line fills the bar like a voice and shares its beats, but
    // is no voice: nothing else on the staff takes it into account.
    let rhythmInput: Pass1Voice | null = null;
    if (this.#rhythmLine !== null) {
      const line = this.#rhythmLine;
      const { allowedElementCount, error } = this.rhythmOnly
        ? { allowedElementCount: line.flatElements.length, error: null }
        : computeAllowedElementCount(
            line.flatElements,
            this.effectiveTimeSig,
            line.tupletsByIndex,
            [],
            []
          );
      if (error !== null) {
        console.warn(`[rhythm line] ${error}`);
      }
      line.flatElements.forEach((element, i) => {
        element.style.display = i < allowedElementCount ? '' : 'none';
      });
      const elements = line.flatElements.slice(0, allowedElementCount);
      const beatOffsets = computeBeatOffsets(
        elements,
        line.tupletsByIndex,
        new Set(),
        new Map()
      );
      elements.forEach((element, i) =>
        this.#beatOffsetByElement.set(element, beatOffsets[i])
      );
      rhythmInput = {
        elements,
        beatOffsets,
        tupletsByIndex: line.tupletsByIndex,
        arpeggioGroups: [],
        tremoloGroups: [],
      };
    }

    this.#flutterTongued = new Set();
    for (const [voiceNumber, p] of pass1ByVoice) {
      const { flutterTongued, missingCancels } = resolveFlutterPassages(
        p.elements.map(flutterEntryOf),
        this.#flutterCarryIn.has(voiceNumber)
      );
      for (const i of flutterTongued) {
        this.#flutterTongued.add(p.elements[i]);
      }
      if (this.closest(MUSIC_COMPOSITION) !== null) {
        continue;
      }
      for (const i of missingCancels) {
        const element = p.elements[i];
        if (!this.#warnedFlutterCancels.has(element)) {
          this.#warnedFlutterCancels.add(element);
          console.warn(
            `[staff] ${missingFlutterCancelWarning(
              isMultiVoice
                ? `voice ${voiceNumber}, entry ${i + 1}`
                : `entry ${i + 1}`
            )}`
          );
        }
      }
    }

    // Clef markers index into voice 1; #voice1BeatOffsets converts those
    // indices into beat-offsets every voice can compare against.
    const voice1 = pass1ByVoice.get(1);
    const allowedElementCount = voice1?.elements.length ?? 0;
    this.#voice1BeatOffsets = voice1?.beatOffsets ?? [];
    const voice1ArpeggioRunIndices = new Set<number>(
      voice1?.arpeggioGroups.flatMap((group) => group.runIndices) ?? []
    );
    this.#voice1BeatEnds = (voice1?.elements ?? []).map(
      (element, i) =>
        this.#voice1BeatOffsets[i] +
        durationContribution(
          element,
          i,
          voice1?.tupletsByIndex ?? new Map(),
          voice1ArpeggioRunIndices,
          computeTremoloScaleByIndex(voice1?.tremoloGroups ?? [])
        )
    );
    const survivingMarkers: StreamMarkerPlacement[] = [];
    for (const marker of this.#streamMarkers) {
      if (marker.afterElementIndex < allowedElementCount) {
        survivingMarkers.push(marker);
      } else {
        marker.element.style.display = 'none';
      }
    }
    this.#setStreamMarkers(survivingMarkers);

    // Cross-voice pre-pass: shared-rest detection (v1-scoped, only ever
    // considered once 2+ voices are active), then — only if it didn't fire
    // — combine detection (also v1-scoped, 2+ voices).
    type TrackInput = Pass1Voice;
    const trackInputs = new Map<VoiceKey, TrackInput>();

    // Pass 1.5: each real voice's Y-coordinates, computed once for combine
    // detection (unisons), voice 3's direction and Pass 2.
    const yCoordsByVoice = new Map<VoiceNumber, VoiceStaffYCoords>();
    for (const [voiceNumber, p] of pass1ByVoice) {
      yCoordsByVoice.set(
        voiceNumber,
        this.#resolveVoiceStaffYCoords(p.elements, p.beatOffsets)
      );
    }

    const sharedRestDuration = isMultiVoice
      ? detectSharedWholeMeasureRest(
          new Map(
            [...pass1ByVoice.entries()].map(([vn, p]) => [vn, p.elements])
          ),
          this.effectiveTimeSig
        )
      : null;

    if (sharedRestDuration !== null) {
      for (const p of pass1ByVoice.values()) {
        for (const element of p.elements) {
          element.style.display = 'none';
        }
      }
      const sharedRest = this.#synthesizeSharedRest(sharedRestDuration);
      trackInputs.set('shared-rest', {
        elements: [sharedRest],
        beatOffsets: [0],
        tupletsByIndex: new Map(),
        arpeggioGroups: [],
        tremoloGroups: [],
      });
    } else {
      const combineInputs = new Map<VoiceNumber, VoiceCombineInput>();
      for (const [voiceNumber, p] of pass1ByVoice) {
        combineInputs.set(voiceNumber, {
          elements: p.elements,
          beatOffsets: p.beatOffsets,
          tupletsByIndex: p.tupletsByIndex,
          arpeggioRunIndices: new Set(
            p.arpeggioGroups.flatMap((group) => group.runIndices)
          ),
          arpeggioTargetIndices: new Set(
            p.arpeggioGroups.map((group) => group.targetIndex)
          ),
          tremoloMemberIndices: new Set(
            p.tremoloGroups.flatMap((group) => group.memberIndices)
          ),
          staffYsOf: (index) => {
            const coords = yCoordsByVoice.get(voiceNumber);
            return coords
              ? getStaffYs(
                  p.elements[index],
                  coords.noteStaffYCoords,
                  coords.chordStaffYCoords
                )
              : [];
          },
        });
      }
      const combinedGroups =
        isMultiVoice && this.isPitched
          ? detectCombinableGroups(combineInputs)
          : [];

      const removedIndicesByVoice = new Map<VoiceNumber, Set<number>>();
      for (const group of combinedGroups) {
        for (const member of group.members) {
          const set =
            removedIndicesByVoice.get(member.voiceNumber) ?? new Set<number>();
          set.add(member.index);
          removedIndicesByVoice.set(member.voiceNumber, set);
        }
      }

      for (const [voiceNumber, p] of pass1ByVoice) {
        const removed = removedIndicesByVoice.get(voiceNumber);
        if (!removed || removed.size === 0) {
          trackInputs.set(voiceNumber, p);
          continue;
        }
        const keptElements: NoteChordOrRestElementType[] = [];
        const keptBeatOffsets: number[] = [];
        for (let i = 0; i < p.elements.length; i++) {
          if (removed.has(i)) {
            p.elements[i].style.display = 'none';
            continue;
          }
          keptElements.push(p.elements[i]);
          keptBeatOffsets.push(p.beatOffsets[i]);
        }
        trackInputs.set(voiceNumber, {
          elements: keptElements,
          beatOffsets: keptBeatOffsets,
          tupletsByIndex: reindexTupletsByIndex(p.tupletsByIndex, removed),
          arpeggioGroups: reindexArpeggioGroups(p.arpeggioGroups, removed),
          tremoloGroups: reindexTremoloGroups(p.tremoloGroups, removed),
        });
      }

      if (combinedGroups.length > 0) {
        const combinedElements = combinedGroups.map((group) => {
          const chord = this.#synthesizeCombinedChord(group);
          for (const { element } of group.members) {
            this.#combinedChords.set(element, chord);
          }
          if (
            group.members.every((member) =>
              this.#flutterTongued.has(member.element)
            )
          ) {
            this.#flutterTongued.add(chord);
          }
          return chord;
        });
        trackInputs.set('combined', {
          elements: combinedElements,
          beatOffsets: combinedGroups.map((group) => group.beatOffset),
          tupletsByIndex: new Map(),
          arpeggioGroups: [],
          tremoloGroups: [],
        });
      }
    }

    // One sequence across every track, merged by beat-offset: an accidental
    // in one voice applies to every voice on the staff for the rest of the bar.
    const mergedForAccidentals: {
      element: NoteChordOrRestElementType;
      beatOffset: number;
    }[] = [];
    for (const input of trackInputs.values()) {
      for (let i = 0; i < input.elements.length; i++) {
        mergedForAccidentals.push({
          element: input.elements[i],
          beatOffset: input.beatOffsets[i],
        });
      }
    }
    mergedForAccidentals.sort((a, b) => a.beatOffset - b.beatOffset);
    const accidentals = computeNoteAccidentals(
      mergedForAccidentals.map((m) => m.element),
      this.#effectiveKeySig,
      this.#effectiveMode
    );
    this.#bendsByEntry.clear();
    this.#bendTargetAccidentals = accidentals.bendTargetAccidentals;
    this.#chordBendTargetAccidentals = accidentals.chordBendTargetAccidentals;

    const staffYsByVoice = new Map<VoiceNumber, VoiceDirectionInput[]>();
    for (const [voiceNumber, p] of pass1ByVoice) {
      const y = yCoordsByVoice.get(voiceNumber);
      if (!y) {
        continue;
      }
      staffYsByVoice.set(
        voiceNumber,
        p.elements.map((element, i) => ({
          staffYs: getStaffYs(element, y.noteStaffYCoords, y.chordStaffYCoords),
          beatOffset: p.beatOffsets[i],
        }))
      );
    }

    // Pass 2: per active voice key — Y-resolution, beams/stems, rest-Y
    // context, per-element property writes, tuplet groups, trill footprints.
    const directionsByVoice = resolveVoiceDirections(
      voiceNumbers,
      staffYsByVoice
    );
    const newRenderStates = new Map<VoiceKey, VoiceRenderState>();
    const activeKeys = new Set<VoiceKey>(trackInputs.keys());

    for (const [voiceKey, input] of trackInputs) {
      const direction: VoiceDirection =
        typeof voiceKey === 'number'
          ? directionsByVoice.get(voiceKey) ?? 'up'
          : 'up';
      const pitchDriven = !isMultiVoice || voiceKey === 'combined';
      const state = this.#buildVoiceRenderState(
        voiceKey,
        input.elements,
        input.beatOffsets,
        input.tupletsByIndex,
        input.arpeggioGroups,
        input.tremoloGroups,
        direction,
        pitchDriven,
        accidentals,
        typeof voiceKey === 'number' ? yCoordsByVoice.get(voiceKey) : undefined
      );
      newRenderStates.set(voiceKey, state);
    }

    this.#rhythmLineStaffY = null;
    if (rhythmInput !== null) {
      const lineStaffY = this.#rhythmLineHeadStaffY(
        newRenderStates,
        rhythmInput.elements
      );
      const noteStaffYCoords = new Map<NoteElementType, number>();
      for (const element of rhythmInput.elements) {
        if (isNoteNodeName(element.nodeName)) {
          noteStaffYCoords.set(element as NoteElementType, lineStaffY);
        }
      }
      this.#rhythmLineStaffY = lineStaffY;
      newRenderStates.set(
        'rhythm',
        this.#buildVoiceRenderState(
          'rhythm',
          rhythmInput.elements,
          rhythmInput.beatOffsets,
          rhythmInput.tupletsByIndex,
          [],
          [],
          'up',
          false,
          accidentals,
          { noteStaffYCoords, chordStaffYCoords: new Map() }
        )
      );
      activeKeys.add('rhythm');
    }

    // Every voice key's previous elements, so a dropped element's
    // impliedArpeggio is cleared whichever voice it came from.
    const previousStates = this.#voiceRenderStates;
    for (const [voiceKey, state] of newRenderStates) {
      this.#resolveArpeggiandoPassages(
        state.elements,
        previousStates.get(voiceKey)?.elements ?? []
      );
    }
    for (const [voiceKey, previous] of previousStates) {
      if (!newRenderStates.has(voiceKey)) {
        this.#resolveArpeggiandoPassages([], previous.elements);
      }
    }

    this.#voiceRenderStates = newRenderStates;

    this.#prepareVoiceContainers(this.#beamsContainers, activeKeys);
    this.#prepareVoiceContainers(this.#tupletContainers, activeKeys);
    this.#prepareVoiceContainers(this.#dynamicsContainers, activeKeys);
    this.#prepareVoiceContainers(this.#trillLinesContainers, activeKeys);
    this.#prepareVoiceContainers(this.#octaveSignsContainers, activeKeys);
    this.#prepareVoiceContainers(this.#techniqueLabelContainers, activeKeys);
    this.#prepareVoiceContainers(this.#breathMarkContainers, activeKeys);
    this.#prepareVoiceContainers(this.#bendContainers, activeKeys);
    this.#prepareVoiceContainers(this.#slideContainers, activeKeys);
    this.#prepareVoiceContainers(this.#phonemeContainers, activeKeys);
    this.#prepareVoiceContainers(this.#signLineContainers, activeKeys);

    this.#spaceElements();

    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const container = this.#containerFor(
        this.#beamsContainers,
        voiceKey,
        'beams-container'
      );
      for (const svgGroup of state.beamRenderer?.svgGroups ?? []) {
        container.appendChild(svgGroup);
      }
    }

    this.dispatchEvent(
      new CustomEvent(STAFF_EVENTS.NOTES_POSITIONED, {
        bubbles: true,
        composed: true,
      })
    );

    this.drawConnectorsWhenStandalone();

    // Min/natural width per voice key; the staff reports the max, or what the
    // voices need together.
    const { requiredWidth, uncrowdedWidth } = this.#contentWidths();
    let maxMinWidth = 0;
    let maxNaturalWidth = 0;
    let strutInputs: StaffStrutInputs | null = null;
    let anyVoiceHasContent = false;
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      if (state.elements.length === 0) {
        continue;
      }
      anyVoiceHasContent = true;
      // The first entry's accidental sits before the describe area; every
      // later one's sits between two entries (see #entryLeftwardExtent).
      let leftwardWidth = this.#entryLeftwardExtent(state.elements[0]);
      for (let i = 1; i < state.elements.length; i++) {
        leftwardWidth += this.#entryLeftwardExtent(state.elements[i], false);
      }
      let rightwardWidth =
        totalMarkerWidth(
          mergeMarkerBeats(this.ownMarkerBeats, this.measureMarkerBeats)
        ) + this.endBarlineReserve;
      const reservedEndWarningWidth = this.endWarningSpace.reserved;
      for (let i = 0; i < state.elements.length; i++) {
        rightwardWidth += this.#rightwardFootprint(voiceKey, i);
        if (
          i === state.elements.length - 1 &&
          this.#bendsOf(state, i).length > 0
        ) {
          // A bend at the end of the bar stops inside it.
          rightwardWidth += NOTE_SVG_WIDTH - MIN_NOTE_WIDTH;
        }
        if (i > 0) {
          rightwardWidth += this.#advanceBeyondStrutTerms(voiceKey, state, i);
        }
      }
      const noteCount = state.elements.length;
      const minWidth = calculateStaffMinWidth(
        this.describeEndX,
        noteCount,
        leftwardWidth,
        rightwardWidth,
        reservedEndWarningWidth
      );
      const tupletScales = computeTupletScaleByIndex(
        state.elements,
        state.tupletsByIndex
      );
      const { totalWeight } = computeSpacingWeights(
        state.elements,
        new Map(
          state.elements.map((_, i) => [
            i,
            (tupletScales.get(i) ?? 1) *
              (state.tremoloScaleByIndex.get(i) ?? 1),
          ])
        )
      );
      const naturalWidth = calculateStaffNaturalWidth(minWidth, totalWeight);
      if (minWidth > maxMinWidth) {
        strutInputs = {
          noteCount,
          leftwardWidth,
          rightwardWidth,
          endWarningWidth: reservedEndWarningWidth,
          totalSlackWeight: totalWeight,
          requiredWidth,
          uncrowdedWidth,
        };
      }
      maxMinWidth = Math.max(maxMinWidth, minWidth);
      maxNaturalWidth = Math.max(maxNaturalWidth, naturalWidth);
    }
    this.#currentStrutInputs = strutInputs;
    this.reportStaffWidths(
      anyVoiceHasContent
        ? {
            minWidth: Math.max(maxMinWidth, requiredWidth),
            naturalWidth: Math.max(
              maxNaturalWidth,
              requiredWidth,
              uncrowdedWidth
            ),
            uncrowdedWidth,
          }
        : null
    );
    this.onNotesLaidOut();
  }

  /** Runs after the notes are laid out, on a render or a resize. */
  protected onNotesLaidOut(): void {
    // Only a staff with content of its own needs it.
  }

  #resolveChordStaffYCoordinates(
    notes: ChordNote[],
    beatOffset: number
  ): number[] {
    const result: number[] = [];
    let previousY = Infinity;
    const { octaves } = this.#renderDataForBeatOffset(beatOffset);

    for (const note of notes) {
      if (note.octave !== null) {
        const y = this.#noteToYCoordinateAtBeatOffset(
          note.value,
          note.octave ?? undefined,
          beatOffset
        );
        result.push(y);
        previousY = y;
      } else {
        // For notes without an explicit octave, find the largest Y (lowest pitch)
        // that is still strictly below the previous note's Y, ensuring ascending
        // pitch (root-position close voicing).
        const candidates: number[] = [];
        for (const octave of octaves) {
          const y = this.#noteToYCoordinateAtBeatOffset(
            note.value,
            octave,
            beatOffset
          );
          if (y > 0 && y < previousY) {
            candidates.push(y);
          }
        }
        const resolved =
          candidates.length > 0
            ? Math.max(...candidates)
            : this.#noteToYCoordinateAtBeatOffset(
                note.value,
                undefined,
                beatOffset
              );
        result.push(resolved);
        previousY = resolved;
      }
    }

    return result;
  }

  // The latest clef marker taking effect at or before `beatOffset`, or null
  // for the staff's own clef. Beat-anchored so it works for every voice.
  #activeClefAt(beatOffset: number): ClefType | null {
    const active = activeClefChangeIndex(
      this.#clefMarkers.map((marker) => this.#markerBeatOffset(marker)),
      beatOffset
    );
    return active === -1 ? null : this.#clefMarkers[active].element.clef;
  }

  // Each marker's voice-1 `afterElementIndex` as a beat-offset, in stream
  // order, with the room it takes.
  // Its own markers, and any other staff's barline it warns of a clef
  // before, so every staff makes room for the warning.
  override get ownMarkerBeats(): readonly MarkerBeat[] {
    const warningWidth = (beat: number) =>
      this.#markerWarningAt(beat) === null ? 0 : MID_BAR_WARNING_CLEF_WIDTH_PX;
    const own: MarkerBeat[] = this.#streamMarkers.map((marker) => {
      const beat = this.#markerBeatOffset(marker);
      return marker.kind === 'clef'
        ? {
            beat,
            kind: 'clef',
            width: CLEF_CHANGE_RESERVED_WIDTH_PX,
            barlineType: null,
          }
        : {
            beat,
            kind: 'barline',
            width:
              midBarBarlineSlotWidth(marker.element.type) + warningWidth(beat),
            barlineType: marker.element.type,
          };
    });
    for (const marker of this.measureMarkerBeats) {
      if (
        marker.kind === 'barline' &&
        marker.barlineType !== null &&
        warningWidth(marker.beat) > 0 &&
        !own.some(
          (mine) =>
            mine.kind === 'barline' &&
            Math.abs(mine.beat - marker.beat) <= MARKER_BEAT_EPSILON
        )
      ) {
        own.push({
          ...marker,
          width:
            midBarBarlineSlotWidth(marker.barlineType) +
            MID_BAR_WARNING_CLEF_WIDTH_PX,
        });
      }
    }
    return own;
  }

  override get ownVoiceRooms(): readonly VoiceRooms[] | null {
    return this.#ownVoiceRooms;
  }

  override get ownBarlineSlotLefts(): readonly BarlineSlotLeft[] {
    return this.#ownBarlineSlotLefts;
  }

  #withoutClefMarkers(
    markers: StreamMarkerPlacement[]
  ): StreamMarkerPlacement[] {
    const clefs = markers.filter((marker) => marker.kind === 'clef');
    if (clefs.length === 0) {
      return markers;
    }
    console.warn(
      `[${this.localName}] <music-clef> is ignored: this staff has no clef changes`
    );
    for (const marker of clefs) {
      marker.element.style.display = 'none';
    }
    return markers.filter((marker) => marker.kind !== 'clef');
  }

  #setStreamMarkers(markers: StreamMarkerPlacement[]): void {
    this.#streamMarkers = markers;
    this.#clefMarkers = markers.filter(
      (marker): marker is ClefMarker => marker.kind === 'clef'
    );
  }

  override get ownNotesStartX(): number {
    return this.#ownDescribeEndX;
  }

  protected override onMeasureLayoutChange(): void {
    this.#renderNotes();
  }

  protected override onBarlinesChange(): void {
    if (this.#voices.size > 0) {
      this.#renderNotes();
    }
  }

  // The markers whose slots this staff fills, with their index in `markers`:
  // its own clef changes and every barline in the measure.
  #markerSlots(markers: readonly MarkerBeat[]): MarkerSlot[] {
    const sameBeat = (marker: StreamMarkerPlacement, beat: number) =>
      Math.abs(this.#markerBeatOffset(marker) - beat) <= MARKER_BEAT_EPSILON;
    const unusedClefs = [...this.#clefMarkers];
    const slots: MarkerSlot[] = [];
    markers.forEach((marker, layoutIndex) => {
      if (marker.kind === 'barline') {
        slots.push({ marker, layoutIndex, clef: null });
        return;
      }
      const ownIndex = unusedClefs.findIndex((own) =>
        sameBeat(own, marker.beat)
      );
      if (ownIndex !== -1) {
        const [clef] = unusedClefs.splice(ownIndex, 1);
        slots.push({ marker, layoutIndex, clef });
      }
    });
    return slots;
  }

  // Each mid-bar barline glyph at the right of its slot, so it lines up
  // across staves whichever of them warn of a clef before it, and any
  // warning clef at the slot's left.
  #drawMidBarBarlines(
    slots: readonly {
      left: number;
      width: number;
      type: BarlineType;
      warning: ClefType | null;
    }[]
  ) {
    if (this.#midBarBarlinesContainer.parentNode !== this.transcribeContainer) {
      this.transcribeContainer.appendChild(this.#midBarBarlinesContainer);
    }
    this.#midBarBarlinesContainer.replaceChildren(
      ...slots.flatMap(({ left, width, type, warning }) => {
        const glyphs: SVGElement[] = [
          createBarlineSvg(
            type,
            this.staffLineCount,
            left + width - MID_BAR_BARLINE_PADDING_PX - barlineGlyphWidth(type)
          ),
        ];
        if (warning !== null) {
          glyphs.push(
            this.#courtesyClefSvg(warning, left + MID_BAR_BARLINE_PADDING_PX)
          );
        }
        return glyphs;
      })
    );
  }

  // A clef at COURTESY_CLEF_SCALE from `x`, scaled about the line it marks
  // so it still marks it.
  #courtesyClefSvg(clef: ClefType, x: number): SVGGElement {
    const pivotY =
      STAFF_LINE_START +
      STAFF_LINE_SPACING * CLEF_DEFINITIONS[clef].referenceLineIndex;
    const group = document.createElementNS(SVG_NS, 'g');
    group.classList.add('courtesy-clef');
    group.setAttribute(
      'transform',
      `translate(${x}, ${pivotY}) scale(${COURTESY_CLEF_SCALE}) translate(0, ${-pivotY})`
    );
    group.innerHTML = getClefRenderData(clef).clefSvg;
    return group;
  }

  // Draws the end-of-measure warnings right to left from `rightEdge`: time,
  // then the key change, then the clef, so they read clef → key → time.
  #drawEndWarnings(rightEdge: number) {
    if (this.#endWarningsContainer.parentNode !== this.transcribeContainer) {
      this.transcribeContainer.appendChild(this.#endWarningsContainer);
    }
    this.#endWarningsContainer.replaceChildren();
    const warnings = this.#endWarnings;
    if (warnings === null) {
      return;
    }
    let x = rightEdge - END_WARNING_GAP_PX;
    if (warnings.time !== null) {
      x -= timeSignatureWidth(warnings.time);
      this.#endWarningsContainer.appendChild(
        this.#timeSignatureSvgAt(x, this.convertTotimeInts(warnings.time))
      );
      x -= END_WARNING_GAP_PX;
    }
    if (warnings.key !== null) {
      const keyGroup = document.createElementNS(SVG_NS, 'g');
      const keyEnd = this.#appendKeyChangeSvg(
        keyGroup,
        0,
        warnings.key,
        warnings.clef ?? this.effectiveEndClef
      );
      x -= keyEnd;
      keyGroup.setAttribute('transform', `translate(${x}, 0)`);
      this.#endWarningsContainer.appendChild(keyGroup);
      x -= END_WARNING_GAP_PX;
    }
    if (warnings.clef !== null) {
      x -= COURTESY_CLEF_WIDTH_PX;
      this.#endWarningsContainer.appendChild(
        this.#courtesyClefSvg(warnings.clef, x)
      );
    }
  }

  // Draws the start repeat after the clef/key/time glyphs (or centred on the
  // barline it replaces) and returns where the start area now ends.
  #drawStartRepeat(describeEndX: number): number {
    if (this.#startRepeatContainer.parentNode !== this.transcribeContainer) {
      this.transcribeContainer.appendChild(this.#startRepeatContainer);
    }
    this.#startRepeatContainer.replaceChildren();
    const mode = this.startRepeat;
    if (mode === 'none') {
      return describeEndX;
    }
    const x = mode === 'shared-thick' ? 0 : describeEndX + REPEAT_START_LEAD_PX;
    const glyph = createStartRepeatSvg(mode, this.staffLineCount, x);
    this.#startRepeatContainer.appendChild(glyph);
    const width = barlineGlyphWidth('repeat-start');
    return Math.max(
      describeEndX,
      mode === 'shared-thick' ? width - BARLINE_THICK_PX / 2 : x + width
    );
  }

  #markerBeatOffset(marker: StreamMarkerPlacement): number {
    return markerBeat(marker.afterElementIndex, this.#voice1BeatEnds);
  }

  #renderDataForBeatOffset(beatOffset: number): {
    yCoordinates: YCoordinates;
    octaves: Octave[];
  } {
    const clef = this.#activeClefAt(beatOffset);
    if (clef === null) {
      return { yCoordinates: this.yCoordinates, octaves: this.octaves };
    }
    const { yCoordinates, octaves } = getClefRenderData(clef);
    return { yCoordinates, octaves };
  }

  // Null on staves with no comparable clef (vocal); courtesy-clef logic
  // skips them.
  protected get ownClef(): ClefType | null {
    return null;
  }

  // The clef at the start of the note stream. A leading <music-clef> sits at
  // beat-offset -1, so querying -0.5 finds only that one.
  public get effectiveStartClef(): ClefType | null {
    return this.#activeClefAt(-0.5) ?? this.ownClef;
  }

  // The clef in effect after the last note/chord/rest — the last marker's
  // clef, or the start clef if there are no markers.
  public get effectiveEndClef(): ClefType | null {
    return this.#activeClefAt(Number.POSITIVE_INFINITY) ?? this.ownClef;
  }

  // When `element` starts within this measure, as a whole-note fraction —
  // the offset its x is laid out from, so it compares across staves without
  // waiting for layout. Null for an element this staff didn't render.
  beatOffsetOf(element: Element): number | null {
    return this.#beatOffsetByElement.get(element) ?? null;
  }

  // `elementIndex` indexes voice 1 (the host-app contract). With no index the
  // staff's own clef applies; an index past the end resolves as "after
  // everything". Internal per-voice callers use
  // #noteToYCoordinateAtBeatOffset instead.
  public noteToYCoordinate(
    note: Note,
    octave?: Octave,
    elementIndex?: number
  ): number {
    let beatOffset = Number.NEGATIVE_INFINITY;
    if (elementIndex !== undefined) {
      beatOffset =
        elementIndex < this.#voice1BeatOffsets.length
          ? this.#voice1BeatOffsets[elementIndex]
          : Number.POSITIVE_INFINITY;
    }
    return this.#noteToYCoordinateAtBeatOffset(note, octave, beatOffset);
  }

  #noteToYCoordinateAtBeatOffset(
    note: Note,
    octave: Octave | undefined,
    beatOffset: number
  ): number {
    if (!note) {
      return 0;
    }

    // Strip accidentals: take the first character (always the letter A-G).
    const letter = note[0].toUpperCase();
    const { yCoordinates, octaves } = this.#renderDataForBeatOffset(beatOffset);

    if (octave !== undefined) {
      const yCoordinate =
        yCoordinates[`${letter}${octave}` as NoteLetterOctave];
      if (yCoordinate !== undefined) {
        return yCoordinate;
      }
      return extrapolateYCoordinate(letter, octave, yCoordinates);
    }

    for (const n of octaves) {
      const yCoordinate = yCoordinates[`${letter}${n}` as NoteLetterOctave];
      if (yCoordinate !== undefined) {
        return yCoordinate;
      }
    }
    return extrapolateYCoordinate(letter, octaves[0] ?? 4, yCoordinates);
  }

  // Rightward footprint (px) per writtenNoteAnchorIndex of a written trilling
  // notehead (trill-note). Call after resolvedTrillPitch is set for this pass.
  #computeWrittenTrillFootprints(state: VoiceRenderState): Map<number, number> {
    const footprints = new Map<number, number>();
    for (const span of resolveTrillSpans(state.elements)) {
      const startElement = state.elements[span.startIndex];
      if (
        !isNoteNodeName(startElement.nodeName) &&
        !isChordNodeName(startElement.nodeName)
      ) {
        continue;
      }
      const resolvedTrillPitch = (
        startElement as NoteElementType | ChordElementType
      ).resolvedTrillPitch;
      if (resolvedTrillPitch?.written !== true) {
        continue;
      }
      const width = computeWrittenTrillNoteWidth(resolvedTrillPitch.accidental);
      footprints.set(
        span.writtenNoteAnchorIndex,
        (footprints.get(span.writtenNoteAnchorIndex) ?? 0) + width
      );
    }
    return footprints;
  }

  // Rightward footprint (px) per index of `trill-finish` grace notes, always
  // at their own host index.
  #computeTrillFinishFootprints(state: VoiceRenderState): Map<number, number> {
    const footprints = new Map<number, number>();
    for (let i = 0; i < state.elements.length; i++) {
      const element = state.elements[i];
      if (
        !isNoteNodeName(element.nodeName) &&
        !isChordNodeName(element.nodeName)
      ) {
        continue;
      }
      const hostElement = element as NoteElementType | ChordElementType;
      const trillFinish = hostElement.trillFinish;
      if (trillFinish === null || trillFinish.length === 0) {
        continue;
      }
      const ratio = entryScale(hostElement);
      const width = computeGraceFootprintWidth(
        trillFinish,
        hostElement.resolvedTrillFinishAccidentals,
        [],
        ratio
      );
      footprints.set(
        i,
        width + trillFinishTailOverhangPx(trillFinish.length, ratio)
      );
    }
    return footprints;
  }

  // Extra advance (px) for an entry straight after a tail, which at the minimum
  // advance would crowd it. A rest's ink sits further left in its box than a
  // notehead's, so it needs more, and an up-stem's tail reaches further right
  // than a down-stem's, which leaves a following notehead enough room as it is.
  #tailFollowerRoom(state: VoiceRenderState, index: number): number {
    if (index === 0) {
      return 0;
    }
    const previous = state.elements[index - 1];
    if (previous.nodeName === MUSIC_REST_NODE) {
      return 0;
    }
    const { stemUp, noFlags, duration } = previous as
      | NoteElementType
      | ChordElementType;
    if (noFlags || (durationToFlagCountMap.get(duration) ?? 0) === 0) {
      return 0;
    }
    if (state.elements[index].nodeName === MUSIC_REST_NODE) {
      return stemUp
        ? REST_AFTER_UP_TAIL_EXTRA_ADVANCE_PX
        : REST_AFTER_DOWN_TAIL_EXTRA_ADVANCE_PX;
    }
    return stemUp ? NOTE_AFTER_UP_TAIL_EXTRA_ADVANCE_PX : 0;
  }

  // What entry `index`'s minimum advance needs beyond the strut's own terms for
  // it: MIN_NOTE_WIDTH, its non-accidental leftward extent and the previous
  // entry's rightward footprint. Mirrors the clamps in #spaceElements().
  #advanceBeyondStrutTerms(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    index: number
  ): number {
    const element = state.elements[index];
    const previousFootprint = this.#rightwardFootprint(voiceKey, index - 1);
    const advance = computeMinimumEntryAdvance(
      this.#tailFollowerRoom(state, index),
      this.#entryLeftwardExtent(element),
      previousFootprint
    );
    return Math.max(
      0,
      advance -
        MIN_NOTE_WIDTH -
        this.#entryLeftwardExtent(element, false) -
        previousFootprint
    );
  }

  // Where the bar's beats go, from this staff's voices and the other staves'.
  #barSpacing(): StaffBarSpacing {
    if (this.#cachedBarSpacing?.unisonReserves === this.#unisonReserves) {
      return this.#cachedBarSpacing;
    }
    const { all, slots } = this.#spacingMarkers;
    const voices = [...this.#voiceRenderStates].filter(
      ([voiceKey, { elements }]) =>
        voiceKey !== 'shared-rest' && elements.length > 0
    );
    const own = voices.map(
      ([voiceKey, state]): VoiceRooms => ({
        beatOffsets: state.beatOffsets,
        rooms: state.elements.map((_, i) =>
          this.#roomToNext(voiceKey, state, i)
        ),
        lead:
          this.#entryLeftwardExtent(state.elements[0]) +
          markerWidthReached(slots, state.beatOffsets[0]),
      })
    );
    const [beatsInMeasure, beatType] = this.effectiveTimeSig;
    const spacing = layOutBar(
      [...own, ...this.sharedVoiceRooms],
      all,
      beatsInMeasure / beatType,
      this.#notesAreaEndX - LEADING_NOTE_GAP_PX
    );
    this.#cachedBarSpacing = {
      ...spacing,
      unisonReserves: this.#unisonReserves,
      own,
      roomAfterByVoice: new Map(
        voices.map(([voiceKey], i) => [voiceKey, spacing.roomAfter[i]])
      ),
    };
    return this.#cachedBarSpacing;
  }

  // The least widths (px) the bar's entries fit in at all, and fit in with
  // none moved for what follows it.
  #contentWidths(): { requiredWidth: number; uncrowdedWidth: number } {
    const { own, requiredWidth, uncrowdedWidth } = this.#barSpacing();
    if (own.length === 0) {
      return { requiredWidth: 0, uncrowdedWidth: 0 };
    }
    const fixedWidth =
      this.describeEndX +
      LEADING_NOTE_GAP_PX +
      this.endBarlineReserve +
      this.endWarningSpace.reserved;
    return {
      requiredWidth: fixedWidth + requiredWidth,
      uncrowdedWidth: fixedWidth + uncrowdedWidth,
    };
  }

  // Least distance (px) from an entry's x to the next one's, or the last's to
  // the end of the notes area. Mirrors the clamps in #layoutVoiceEntries().
  #roomToNext(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    index: number
  ): number {
    const footprint = this.#rightwardFootprint(voiceKey, index);
    const nextBeat = state.beatOffsets[index + 1] ?? Number.POSITIVE_INFINITY;
    const markerWidth = totalMarkerWidth(
      this.#spacingMarkers.slots.filter(
        ({ beat }) =>
          beat > state.beatOffsets[index] + MARKER_BEAT_EPSILON &&
          beat <= nextBeat + MARKER_BEAT_EPSILON
      )
    );
    const next: NoteChordOrRestElementType | undefined =
      state.elements[index + 1];
    if (next === undefined) {
      return Math.max(
        this.#entryInkRight(state, index) + LAST_ENTRY_GAP_PX,
        footprint > 0 || markerWidth > 0
          ? NOTE_SVG_WIDTH + footprint + markerWidth
          : 0
      );
    }
    const leftward = this.#entryLeftwardExtent(next);
    return markerWidth > 0
      ? NOTE_SVG_WIDTH + footprint + markerWidth + leftward
      : computeMinimumEntryAdvance(
          this.#tailFollowerRoom(state, index + 1),
          leftward,
          footprint
        );
  }

  // The right edge of an entry's heads, dots and tails, in px from its left
  // edge.
  #entryInkRight(state: VoiceRenderState, index: number): number {
    const element = state.elements[index];
    const staffYs = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    if (element.nodeName === MUSIC_REST_NODE || staffYs.length === 0) {
      return MIN_NOTE_WIDTH;
    }
    const { headRightX, dotsRightEdgeX, tailRightX } = this.#voicePartGeometry(
      element as NoteElementType | ChordElementType,
      staffYs
    );
    return Math.max(
      headRightX,
      dotsRightEdgeX ?? -Infinity,
      tailRightX ?? -Infinity
    );
  }

  // Where the slot of `markers[index]` starts from its beat alone: just
  // before the entries on its beat, by the same formula as
  // computeColumnOffsets.
  #proportionalMarkerLeft(
    markers: readonly MarkerBeat[],
    index: number
  ): number {
    return (
      this.describeEndX +
      LEADING_NOTE_GAP_PX +
      totalMarkerWidth(markers.slice(0, index)) +
      this.#barSpacing().placeOf(Math.max(0, markers[index].beat))
    );
  }

  // Each entry's x (wrapper px) and leftward extent, floored against the entry
  // before it and kept clear of every marker whose slot is known
  // (`slotLefts` may cover only the earlier markers). Stops before `endBeat`.
  // Reads layout state only, so marker slots can be resolved from it before
  // anything is placed.
  #layoutVoiceEntries(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    slots: readonly MarkerBeat[],
    slotLefts: readonly number[],
    columnX: (i: number) => number,
    endBeat = Number.POSITIVE_INFINITY
  ): { x: number; leftwardWidth: number; rightEdge: number }[] {
    const placements: {
      x: number;
      leftwardWidth: number;
      rightEdge: number;
    }[] = [];
    let previousNoteX: number | null = null;
    let previousRightEdge = this.describeEndX + LEADING_NOTE_GAP_PX;
    let markersPassed = 0;
    for (let i = 0; i < state.elements.length; i++) {
      const beat = state.beatOffsets[i];
      if (beat >= endBeat - MARKER_BEAT_EPSILON) {
        break;
      }
      let markerRight: number | null = null;
      while (
        markersPassed < slotLefts.length &&
        slots[markersPassed].beat <= beat + MARKER_BEAT_EPSILON
      ) {
        markerRight = slotLefts[markersPassed] + slots[markersPassed].width;
        previousRightEdge = Math.max(previousRightEdge, markerRight);
        markersPassed++;
      }

      let x = columnX(i);
      // Collision floor: the proportional position has no built-in minimum
      // gap, so enforce one against the *previous* entry alone.
      if (previousNoteX !== null) {
        x = Math.max(
          x,
          previousNoteX + MIN_NOTE_WIDTH + this.#tailFollowerRoom(state, i)
        );
      }
      // Everything drawn left of this entry (see #entryLeftwardExtent, the
      // single source of truth) must not cross into the describe area.
      const leftwardWidth = this.#entryLeftwardExtent(state.elements[i]);
      if (leftwardWidth > 0) {
        x = Math.max(
          x,
          this.describeEndX + NOTES_AREA_LEFT_MARGIN + leftwardWidth
        );
      }
      x = computeInterNoteSpacing(x, leftwardWidth, previousRightEdge);
      // A rightward-reserving decoration on the previous entry (a written
      // trilling notehead, a trill's finishing grace notes) reserves room
      // whether or not this entry has leftward decorations of its own.
      if (i > 0 && this.#rightwardFootprint(voiceKey, i - 1) > 0) {
        x = Math.max(x, previousRightEdge);
      }
      if (markerRight !== null) {
        x = Math.max(x, markerRight + leftwardWidth);
      }

      const rightEdge =
        x + NOTE_SVG_WIDTH + this.#rightwardFootprint(voiceKey, i);
      placements.push({ x, leftwardWidth, rightEdge });
      previousNoteX = x;
      previousRightEdge = rightEdge;
    }
    return placements;
  }

  // Left edge (wrapper px) of each marker's slot, in `slots` order: right
  // after the last entry, in any voice, that starts before the marker. A
  // barline also keeps to its proportional place (`barlineFloor`) so it sits
  // midway between the beats either side, and to the measure's shared x so
  // it runs through every staff at once.
  #resolveMarkerSlots(
    slots: readonly MarkerBeat[],
    columnXByVoice: ReadonlyMap<VoiceKey, (i: number) => number>,
    barlineFloor: (slotIndex: number) => number
  ): number[] {
    const slotLefts: number[] = [];
    const ownBarlineSlotLefts: BarlineSlotLeft[] = [];
    for (const [slotIndex, slot] of slots.entries()) {
      const changeBeat = slot.beat;
      let left = this.describeEndX + LEADING_NOTE_GAP_PX;
      for (const [voiceKey, columnX] of columnXByVoice) {
        const state = this.#voiceRenderStates.get(voiceKey);
        if (!state) {
          continue;
        }
        const before = this.#layoutVoiceEntries(
          voiceKey,
          state,
          slots,
          slotLefts,
          columnX,
          changeBeat
        );
        if (before.length > 0) {
          left = Math.max(left, before[before.length - 1].rightEdge);
        }
      }
      if (slot.kind === 'barline') {
        left = Math.max(
          left,
          Math.min(barlineFloor(slotIndex), this.#latestSlotLeft(slot))
        );
        ownBarlineSlotLefts.push({ beat: changeBeat, left });
        const shared = this.measureBarlineSlotLefts.find(
          (candidate) =>
            Math.abs(candidate.beat - changeBeat) <= MARKER_BEAT_EPSILON
        );
        if (shared !== undefined) {
          left = Math.max(left, shared.left);
        }
      }
      slotLefts.push(left);
    }
    this.#ownBarlineSlotLefts = ownBarlineSlotLefts;
    return slotLefts;
  }

  // The latest x (wrapper px) a marker's slot may start at for the entries
  // after it to fit.
  #latestSlotLeft(slot: MarkerBeat): number {
    let room = 0;
    for (const [voiceKey, roomAfter] of this.#barSpacing().roomAfterByVoice) {
      const state = this.#voiceRenderStates.get(voiceKey);
      const index =
        state?.beatOffsets.findIndex(
          (beat) => beat >= slot.beat - MARKER_BEAT_EPSILON
        ) ?? -1;
      if (state && index >= 0) {
        room = Math.max(
          room,
          roomAfter[index] + this.#entryLeftwardExtent(state.elements[index])
        );
      }
    }
    return this.describeEndX + this.#notesAreaEndX - room - slot.width;
  }

  // The box a mid-stream clef glyph covers, in beams-container px: measured
  // from the glyph when laid out, otherwise the clef's whole drawing box.
  #clefBeamObstacle(marker: ClefMarker, leftInWrapper: number): BeamObstacle {
    const left = leftInWrapper - this.describeEndX;
    const hostTop = marker.element.getBoundingClientRect().top;
    const glyphRects = Array.from(
      marker.element.shadowRoot?.querySelectorAll('path') ?? []
    )
      .map((path) => path.getBoundingClientRect())
      .filter((rect) => rect.height > 0);
    const [top, bottom] =
      glyphRects.length > 0
        ? [
            Math.min(...glyphRects.map((rect) => rect.top)) - hostTop,
            Math.max(...glyphRects.map((rect) => rect.bottom)) - hostTop,
          ]
        : [0, MID_STREAM_CLEF_SVG_HEIGHT_PX];
    return {
      left,
      right: left + MID_STREAM_CLEF_WIDTH_PX,
      top: MID_STREAM_CLEF_Y_OFFSET + top,
      bottom: MID_STREAM_CLEF_Y_OFFSET + bottom,
    };
  }

  // What this part contributes to a unison with another voice.
  #unisonDescriptor(
    element: NoteElementType | ChordElementType,
    duration: DurationType,
    staffYs: readonly number[]
  ): UnisonPartDescriptor {
    if (isNoteNodeName(element.nodeName)) {
      const note = element as NoteElementType;
      const ownAccidental = pitchAccidental(note.note, note.quarterTone);
      return {
        duration: durationToBase[duration],
        pitchAccidental: ownAccidental,
        shownAccidental:
          note.showAccidental === undefined
            ? ownAccidental
            : note.showAccidental,
        notehead: resolveNoteheadGlyph(note.notehead, duration),
        unpitched: note.unpitched !== null,
        isChord: false,
        scale: entryScale(note),
      };
    }
    const chord = element as ChordElementType;
    const scale = entryScale(chord);
    const headInput = {
      duration,
      staffYCoordinates: staffYs,
      stemUp: chord.stemUp,
      noFlags: chord.noFlags,
      noteheads: chord.toneNoteheads,
      scale,
    };
    const quarterTones = chord.toneQuarterTones;
    return {
      duration: durationToBase[duration],
      pitchAccidental: null,
      shownAccidental: null,
      unpitched: chord.toneUnpitched.some((placement) => placement !== null),
      isChord: true,
      tones: chord.notes.map((tone, index) => {
        const { left, right } = chordToneHeadExtentPx(headInput, index);
        return {
          staffY: staffYs[index],
          pitchAccidental: pitchAccidental(tone.value, quarterTones[index]),
          shownAccidental: chord.noteAccidentals[index] ?? null,
          headCenterX: (left + right) / 2,
          headLeftX: left,
          headRightX: right,
          notehead: resolveNoteheadGlyph(
            chord.toneNoteheads[index] ?? 'normal',
            duration
          ),
        };
      }),
      accidentalReachPx: chord.noteAccidentals.some((a) => a != null)
        ? totalChordAccidentalWidth(
            chord.noteAccidentals,
            [...staffYs],
            [],
            scale
          )
        : 0,
      scale,
    };
  }

  // Element-local head, stem and dot extents a cross-voice offset is
  // measured against.
  #voicePartGeometry(
    element: NoteElementType | ChordElementType,
    staffYs: readonly number[]
  ): VoicePartGeometry {
    const { stemUp, noFlags, duration } = element;
    const scale = entryScale(element);
    let headLeftX: number;
    let headRightX: number;
    if (isNoteNodeName(element.nodeName)) {
      const head = noteHeadGeometry(
        stemUp,
        duration,
        noFlags,
        (element as NoteElementType).notehead,
        scale
      );
      headLeftX = (head.cx - head.halfWidth) * NOTE_SCALE;
      headRightX = (head.cx + head.halfWidth) * NOTE_SCALE;
    } else {
      const extent = chordHeadExtentPx({
        duration,
        staffYCoordinates: staffYs,
        stemUp,
        noFlags,
        noteheads: (element as ChordElementType).toneNoteheads,
        scale,
      });
      headLeftX = extent.left;
      headRightX = extent.right;
    }
    const stemX = isStemlessDuration(duration)
      ? null
      : stemTipPosition(stemUp, duration, noFlags, 0, scale).x * NOTE_SCALE;
    const drawsTails =
      stemUp &&
      !noFlags &&
      !element.noStem &&
      (durationToFlagCountMap.get(durationToBase[duration]) ?? 0) > 0;
    return {
      headLeftX,
      headRightX,
      stemX,
      dotsRightEdgeX: element.augmentationDotsRightEdgePx,
      tailRightX:
        drawsTails && stemX !== null ? stemX + scale * TAIL_UP_WIDTH_PX : null,
      scale,
    };
  }

  // Every decoration reserving room after an entry's right edge, summed.
  // Add new ones here, not at the call sites.
  #rightwardFootprint(voiceKey: VoiceKey, index: number): number {
    const state = this.#voiceRenderStates.get(voiceKey);
    if (!state) {
      return 0;
    }
    const element = state.elements[index];
    const breathMark = breathMarkOf(element);
    // A breath mark above the stave, a swell below it and a glissando or bend
    // beside the note share the gap.
    const gapReserve = Math.max(
      breathMark === null ? 0 : breathMarkReservedWidthPx(breathMark),
      this.#dynamicsReserve(state, index),
      this.#phonemeReserve(state, index),
      this.#signArrowReserve(state, index),
      this.#glissandoReserve(state, index),
      this.#bendReserve(voiceKey, state, index),
      this.#slideOutReserve(voiceKey, state, index)
    );
    return (
      this.#rightwardInkFootprint(voiceKey, state, index) +
      Math.max(0, gapReserve)
    );
  }

  // Room (px) past an entry's SVG box for its phonemes: each one's width, the
  // gaps or shortest arrows between them and after the last, and half the
  // next entry's first phoneme, which stands on its head.
  #phonemeReserve(state: VoiceRenderState, index: number): number {
    const phonemesOf = (element: NoteChordOrRestElementType | undefined) =>
      element === undefined || element.nodeName === MUSIC_REST_NODE
        ? null
        : parsePhonemes((element as NoteOrChordElementType).phonemes ?? null);
    const element = state.elements[index];
    const phonemes = phonemesOf(element);
    if (phonemes === null) {
      return 0;
    }
    const bracket = phonemeBracketWidthPx();
    const widths = phonemes.map(({ text }) => phonemeWidthPx(text));
    let reach =
      NOTE_SVG_WIDTH / 2 + entryCenterShiftPx(element) + widths[0] / 2;
    phonemes.slice(1).forEach((_, k) => {
      const linked = phonemes[k].arrowAfter;
      reach +=
        phonemeSpacingPx(linked) + (linked ? 0 : 2 * bracket) + widths[k + 1];
    });
    const last = phonemes[phonemes.length - 1];
    const nextFirst = phonemesOf(state.elements[index + 1])?.[0];
    reach += last.arrowAfter
      ? phonemeSpacingPx(true)
      : bracket + PHONEME_SPAN_END_GAP_PX;
    if (nextFirst !== undefined) {
      reach +=
        phonemeWidthPx(nextFirst.text) / 2 + (last.arrowAfter ? 0 : bracket);
    }
    return reach - NOTE_SVG_WIDTH;
  }

  // Room (px) past an entry's SVG box for a swell over just this entry and a
  // `dynamic-end` at its end: the start dynamic, the shortest swell and the
  // end marking, each a gap apart.
  #dynamicsReserve(state: VoiceRenderState, index: number): number {
    const element = state.elements[index];
    if (element.nodeName === MUSIC_REST_NODE) {
      return 0;
    }
    const noteOrChord = element as NoteOrChordElementType;
    const oneEntrySwell = this.#staffSwells(state).some(
      (owner) => owner.index === index && owner.lastIndex === index
    );
    const dynamicEnd = this.#dynamicEndsOf(state).find(
      (end) => end.at === index
    );
    if (!oneEntrySwell && dynamicEnd === undefined) {
      return 0;
    }
    const headCenter = NOTE_SVG_WIDTH / 2 + entryCenterShiftPx(element);
    const startClear =
      noteOrChord.dynamic === null
        ? 0
        : headCenter +
          dynamicTextHalfWidth(
            noteOrChord.dynamic,
            noteOrChord.dynamicReminder
          ) +
          dynamicTextTrailingPx(noteOrChord.dynamicText) +
          HAIRPIN_DYNAMIC_GAP_PX;
    const endGap =
      index === state.elements.length - 1
        ? DYNAMIC_END_BARLINE_GAP_PX
        : DYNAMIC_END_NEXT_GAP_PX;
    const endReach =
      dynamicEnd === undefined
        ? 0
        : dynamicEndReachPx(dynamicEnd.marking) -
          DYNAMIC_END_NEXT_GAP_PX +
          endGap;
    const reach = oneEntrySwell
      ? startClear + SWELL_MIN_SPAN_PX + HAIRPIN_DYNAMIC_GAP_PX + endReach
      : Math.max(
          startClear,
          headCenter -
            (dynamicEnd === undefined
              ? 0
              : dynamicTextHalfWidth(dynamicEnd.marking))
        ) + endReach;
    return reach - NOTE_SVG_WIDTH;
  }

  // Room (px) past an entry's SVG box for the glissando line it starts: the
  // rest of what the line needs beyond the blank beside the two heads. A line
  // that runs past another entry has room already.
  #glissandoReserve(state: VoiceRenderState, index: number): number {
    const next: NoteChordOrRestElementType | undefined =
      state.elements[index + 1];
    if (
      !hasGlissandoRole(state.elements[index], 'start') ||
      (next !== undefined && !hasGlissandoRole(next, 'end'))
    ) {
      return 0;
    }
    const headLeftX = NOTE_HEAD_CX_STEM_UP_PX - NOTE_HEAD_RADIUS_PX;
    const blankAfter =
      NOTE_SVG_WIDTH - NOTE_HEAD_CX_STEM_UP_PX - NOTE_HEAD_RADIUS_PX;
    // An accidental or ornament fills the blank before the next head.
    const blankBefore =
      next !== undefined && this.#entryLeftwardExtent(next) === 0
        ? headLeftX
        : 0;
    return Math.max(0, glissandoReserveWidthPx() - blankAfter - blankBefore);
  }

  // The bends entry `index` draws, with the head each starts at and the
  // accidental the bar calls for on its target. A glissando's line takes a
  // bend's place.
  #bendsOf(state: VoiceRenderState, index: number): BendHead[] {
    const element = state.elements[index];
    if (
      element.nodeName === MUSIC_REST_NODE ||
      state.tremoloScaleByIndex.has(index) ||
      (element as NoteElementType | ChordElementType).glissando === 'start'
    ) {
      return [];
    }
    const bends = this.#entryBends(
      element as NoteElementType | ChordElementType
    );
    if (bends.every((bend) => bend === null)) {
      return [];
    }
    const staffYs = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    const headYs = staffYs.map(containerYOfStaffY);
    const dotYs = bendDotYs(
      headYs,
      this.#augmentationDotRowYs(state, index).map(containerYOfStaffY)
    );
    // A contour is measured from the written pitch, in the clef in force at
    // the note, wherever its head is drawn.
    const writtenY = (head: number): number => {
      const { value, octave } = isChordNodeName(element.nodeName)
        ? (element as ChordElementType).notes[head]
        : {
            value: (element as NoteElementType).note,
            octave: (element as NoteElementType).octave,
          };
      return containerYOfStaffY(
        this.#noteToYCoordinateAtBeatOffset(
          value,
          octave ?? undefined,
          state.beatOffsets[index]
        )
      );
    };
    return staffYs.flatMap((staffY, head) => {
      const bend = bends[head] ?? null;
      return bend === null
        ? []
        : [
            {
              y: headYs[head],
              dotY: dotYs[head],
              staffY,
              bend,
              ...((bend.contour ?? null) === null
                ? {}
                : { contourFromY: writtenY(head) }),
            },
          ];
    });
  }

  // The heights (container Y) a contour on entry `index` passes through.
  #contourYsOf(state: VoiceRenderState, index: number): number[] {
    return this.#bendsOf(state, index).flatMap(
      (head) => contourYs({ ...head, y: head.contourFromY ?? head.y }) ?? []
    );
  }

  // Per head, kept for the render pass: layout asks for it often.
  #entryBends(
    element: NoteElementType | ChordElementType
  ): (ResolvedBend | null)[] {
    let bends = this.#bendsByEntry.get(element);
    if (bends === undefined) {
      bends = this.#resolveEntryBends(element);
      this.#bendsByEntry.set(element, bends);
    }
    return bends;
  }

  #resolveEntryBends(
    element: NoteElementType | ChordElementType
  ): (ResolvedBend | null)[] {
    const withAccidental = (
      bend: ResolvedBend | null,
      accidental: AccidentalType | null | undefined
    ): ResolvedBend | null =>
      bend === null || bend.target === null
        ? bend
        : {
            ...bend,
            target: {
              ...bend.target,
              accidental: accidental ?? bend.target.accidental,
            },
          };
    if (isChordNodeName(element.nodeName)) {
      const chord = element as ChordElementType;
      const accidentals = this.#chordBendTargetAccidentals.get(chord);
      return chord.toneBends.map((bend, tone) =>
        withAccidental(bend, accidentals?.[tone])
      );
    }
    const note = element as NoteElementType;
    return [
      isTriangle(note.notehead)
        ? null
        : withAccidental(
            resolveBend(
              note.bend,
              note.bendTo,
              note.bendToQuarterTone,
              note.note,
              note.octave ?? 4,
              note.quarterTone,
              parseBendContour(note.bendContour ?? null)
            ),
            this.#bendTargetAccidentals.get(note)
          ),
    ];
  }

  // Where a bend on entry `index` starts, in px from the entry's left edge:
  // after its heads, dots and trill notes, and after its tail where the line
  // would cross it.
  #bendStart(
    state: VoiceRenderState,
    index: number
  ): {
    inkRight: number;
    tail: { right: number; bottomY: number } | null;
  } {
    const element = state.elements[index] as NoteElementType | ChordElementType;
    const staffYs = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    const { headRightX, dotsRightEdgeX } = this.#voicePartGeometry(
      element,
      staffYs
    );
    const ornaments =
      (state.writtenTrillFootprints.get(index) ?? 0) +
      (state.trillFinishFootprints.get(index) ?? 0);
    return {
      inkRight: Math.max(
        headRightX,
        dotsRightEdgeX ?? -Infinity,
        ornaments > 0
          ? NOTE_SVG_WIDTH +
              this.#augmentationDotFootprint(state, index) +
              ornaments
          : -Infinity
      ),
      tail: chordUpTailInk({
        duration: element.duration,
        staffYCoordinates: staffYs,
        stemUp: element.stemUp,
        noFlags: element.noFlags,
        noStem: element.noStem,
        stemExtension: element.stemExtension,
      }),
    };
  }

  // Room (px) past an entry's SVG box and ink for the bend it draws, less the
  // blank beside the next head.
  #bendReserve(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    index: number
  ): number {
    const heads = this.#bendsOf(state, index);
    if (heads.length === 0) {
      return 0;
    }
    const { inkRight, tail } = this.#bendStart(state, index);
    const next: NoteChordOrRestElementType | undefined =
      state.elements[index + 1];
    const blankBefore =
      next === undefined ||
      this.#markerInBeats(
        state.beatOffsets[index],
        state.beatOffsets[index + 1]
      )
        ? 0
        : Math.max(0, this.#entryInkLeft(state, index + 1));
    return Math.max(
      0,
      Math.max(inkRight, tail?.right ?? -Infinity) +
        bendReserveWidthPx(
          bendTargetsWidthPx(heads, bendTargetWidthPx),
          bendLineLengthPx(heads)
        ) -
        blankBefore -
        NOTE_SVG_WIDTH -
        this.#rightwardInkFootprint(voiceKey, state, index)
    );
  }

  // Whether a clef change or barline falls after one beat, up to another.
  #markerInBeats(after: number, upTo: number): boolean {
    return mergeMarkerBeats(this.ownMarkerBeats, this.measureMarkerBeats).some(
      ({ beat }) =>
        beat > after + MARKER_BEAT_EPSILON && beat <= upTo + MARKER_BEAT_EPSILON
    );
  }

  // The left edge of entry `index`'s ink, in px from its own left edge.
  #entryInkLeft(
    state: VoiceRenderState,
    index: number,
    includeSlide = true
  ): number {
    const element = state.elements[index];
    const extent = this.#entryLeftwardExtent(element, true, includeSlide);
    if (extent > 0 || element.nodeName === MUSIC_REST_NODE) {
      return -extent;
    }
    const noteOrChord = element as NoteElementType | ChordElementType;
    const staffYs = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    return (
      this.#voicePartGeometry(noteOrChord, staffYs).headLeftX -
      ledgerLineOverhangPx(staffYs, noteOrChord.stemUp, entryScale(noteOrChord))
    );
  }

  // The part of #rightwardFootprint that is ink: what a breath mark after
  // the entry starts beyond.
  #rightwardInkFootprint(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    index: number
  ): number {
    const element = state.elements[index];
    return (
      Math.max(
        this.#augmentationDotFootprint(state, index),
        this.#headFootprint(state, index),
        element.nodeName === MUSIC_REST_NODE
          ? 0
          : marksOverhangPx(element as NoteElementType | ChordElementType).right
      ) +
      (state.writtenTrillFootprints.get(index) ?? 0) +
      (state.trillFinishFootprints.get(index) ?? 0) +
      (this.#unisonReserves.get(voiceKey)?.get(index) ?? 0)
    );
  }

  // How far (px) a chord's displaced heads reach past its own SVG box.
  #headFootprint(state: VoiceRenderState, index: number): number {
    const element = state.elements[index];
    if (!isChordNodeName(element?.nodeName ?? '')) {
      return 0;
    }
    const chord = element as ChordElementType;
    const staffYCoordinates = state.chordStaffYCoords.get(chord) ?? [];
    return staffYCoordinates.length < 2
      ? 0
      : Math.max(
          0,
          chordHeadExtentPx({
            duration: chord.duration,
            staffYCoordinates,
            stemUp: state.stemDirections[index],
            noFlags: chord.noFlags,
            noteheads: chord.toneNoteheads,
          }).right - NOTE_SVG_WIDTH
        );
  }

  // How far (px) an entry's duration dots reach past its own SVG box. The
  // written trilling notehead and trill-finish notes start after the dots.
  #augmentationDotFootprint(state: VoiceRenderState, index: number): number {
    const element = state.elements[index];
    const rightEdge = element?.augmentationDotsRightEdgePx ?? null;
    return rightEdge === null ? 0 : Math.max(0, rightEdge - NOTE_SVG_WIDTH);
  }

  // Total px an entry paints / needs left of its own SVG left edge (x = 0), from
  // every decoration drawn before it — wherever the pass that draws it lives:
  // this staff (accidental, grace run, element-local arpeggio sign + hairpin,
  // slide-in), or
  // an ancestor <music-measure>'s cross-staff arpeggio overlay (the span's wave +
  // continuous hairpin). Single source of truth for the "barline constraint" in
  // #spaceElements() and the strut min width in #renderNotes(). Add any new
  // left-of-entry decoration here, not at the call sites.
  //
  // Ties/slurs, ledger lines and tuplet brackets never reach past the
  // entry's own box, so they aren't counted.
  //
  // `includeAccidental` is false only for the non-first entries of the strut
  // min-width sum: their accidental column sits between two entries, so
  // #advanceBeyondStrutTerms() counts it. The first entry's column has only the
  // describe area to its left, so it always counts.
  #entryLeftwardExtent(
    element: NoteChordOrRestElementType,
    includeAccidental = true,
    includeSlide = true
  ): number {
    if (
      !isNoteNodeName(element.nodeName) &&
      !isChordNodeName(element.nodeName)
    ) {
      return 0;
    }
    const el = element as NoteElementType | ChordElementType;
    let extent = includeAccidental ? this.#accidentalExtent(el) : 0;

    extent += computeGraceFootprintWidth(
      el.grace,
      el.resolvedGraceAccidentals,
      el.graceHeadLeftOverhangsPx,
      entryScale(el)
    );

    const partner = crossStaffArpeggioPartner(el);
    // The wave may be authored only on the partner (lower) end, so fall back
    // to the partner's variant.
    const ownArpeggio = footprintArpeggio(el);
    const resolvedArpeggio =
      ownArpeggio ?? (partner !== null ? footprintArpeggio(partner) : null);
    extent += computeArpeggioFootprintWidth(
      resolvedArpeggio,
      elementHasShownAccidental(el),
      partner !== null
    );

    const hairpin = footprintArpeggioHairpin(el, partner);
    extent += computeArpeggioHairpinFootprintWidth(
      hairpin?.kind ?? null,
      hairpin?.from ?? null,
      hairpin?.to ?? null
    );

    if (includeSlide) {
      extent += this.#slideInReserve(el);
    }

    // A head wider than the ellipse, or a displaced one, pushes everything
    // drawn left of it further left; alone, it may reach past its own box.
    return Math.max(
      extent > 0
        ? extent + el.headLeftOverhangPx
        : chordHeadsLeftReachPx(element),
      marksOverhangPx(el).left
    );
  }

  // How far (px) an entry's own accidentals reach left of its box. A cue
  // entry's column is smaller and starts nearer its smaller head.
  #accidentalExtent(element: NoteChordOrRestElementType): number {
    if (isNoteNodeName(element.nodeName)) {
      const note = element as NoteElementType;
      const scale = entryScale(note);
      return note.showAccidental
        ? Math.max(
            0,
            scale *
              (accidentalReach(
                note.showAccidental,
                note.accidentalParenthesized
              ) +
                ACCIDENTAL_NOTE_GAP) -
              cueLeftShiftPx(note.stemUp, scale)
          )
        : 0;
    }
    if (!isChordNodeName(element.nodeName)) {
      return 0;
    }
    const chord = element as ChordElementType;
    const scale = entryScale(chord);
    return chord.staffYCoordinates &&
      chord.noteAccidentals.some((accidental) => accidental != null)
      ? Math.max(
          0,
          totalChordAccidentalWidth(
            chord.noteAccidentals,
            chord.staffYCoordinates,
            chord.noteAccidentalsParenthesized,
            scale
          ) - cueLeftShiftPx(chord.stemUp, scale)
        )
      : 0;
  }

  // Sets the standard x/width/viewBox/height attributes shared by every
  // per-voice overlay container (beams/tuplets/dynamics/trill-lines) — they
  // all cover exactly the same notes area.
  #sizeVoiceContainer(container: SVGSVGElement, remainingWidth: number): void {
    container.setAttribute('x', `${this.describeEndX}`);
    container.setAttribute('width', `${remainingWidth}`);
    container.setAttribute(
      'viewBox',
      `0 0 ${remainingWidth} ${STAFF_TRANSCRIPTION_HEIGHT}`
    );
    container.setAttribute('height', `${STAFF_TRANSCRIPTION_HEIGHT}`);
  }

  // A `beam-over` rest the beam runs through moves away from it by whole
  // spaces until REST_BEAM_CLEARANCE_PX clear.
  #moveRestsClearOfBeams(): void {
    for (const state of this.#voiceRenderStates.values()) {
      state.elements.forEach((element, i) => {
        if (element.nodeName !== MUSIC_REST_NODE) {
          return;
        }
        const over = state.beamRenderer?.beamOverRest(i) ?? null;
        if (over === null) {
          return;
        }
        const top = parseFloat(element.style.top || '0');
        const shift = restShiftClearOfBeam({
          inkTop: top + restInkTopPx(element.duration),
          inkBottom: top + restInkBottomPx(element.duration),
          beamTop: over.top,
          beamBottom: over.bottom,
          beamAbove: over.above,
        });
        element.style.top = `${top + shift}px`;
      });
    }
  }

  // Every real voice's notes and chords, clustered by beat, for the
  // cross-voice pass ('combined'/'shared-rest' already merged or represent
  // every voice at once, so neither has anything left to collide with — see
  // rules/voiceRules.ts). `xOf` is where each entry sits.
  #collectPlacementColumns(
    xOf: (voiceNumber: VoiceNumber, index: number) => number | undefined
  ): { beatOffset: number; placements: VoiceNoteheadPlacement[] }[] {
    const columns: {
      beatOffset: number;
      placements: VoiceNoteheadPlacement[];
    }[] = [];
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      if (typeof voiceKey !== 'number' || state.direction === null) {
        continue;
      }
      for (let i = 0; i < state.elements.length; i++) {
        const element = state.elements[i];
        if (element.nodeName === MUSIC_REST_NODE) {
          continue;
        }
        const noteOrChord = element as NoteElementType | ChordElementType;
        const duration = element.duration as DurationType;
        const staffYs = getStaffYs(
          element,
          state.noteStaffYCoords,
          state.chordStaffYCoords
        );
        const beatOffset = state.beatOffsets[i];
        let column = columns.find(
          (candidate) => Math.abs(candidate.beatOffset - beatOffset) < 1e-9
        );
        if (!column) {
          column = { beatOffset, placements: [] };
          columns.push(column);
        }
        column.placements.push({
          voiceNumber: voiceKey,
          localIndex: i,
          staffYCoordinates: staffYs,
          // The stem as drawn: `stem-direction` can overrule the voice's.
          direction: noteOrChord.stemUp ? 'up' : 'down',
          x: xOf(voiceKey, i),
          hasFlagOrBeam:
            state.beamedIndices.has(i) ||
            (durationToFlagCountMap.get(duration) ?? 0) > 0,
          dotCount: durationToDotCount[duration],
          geometry: this.#voicePartGeometry(noteOrChord, staffYs),
          unison: this.#unisonDescriptor(noteOrChord, duration, staffYs),
        });
      }
    }
    return columns;
  }

  // A unison, or a second between wide heads, moves a part right of its beat x,
  // so the next beat must leave room for it before it is placed: a trial layout finds each move and
  // #rightwardFootprint reserves it on every voice's entry at that beat. Reserving room can move a
  // later unison's parts apart, changing what that one needs, so this repeats
  // until nothing changes; each pass settles at least one more column, in beat
  // order. Returns the marker slots for the final reservation.
  #reserveUnisonRoom(
    isMultiVoice: boolean,
    slots: readonly MarkerBeat[],
    columnXByVoice: ReadonlyMap<VoiceKey, (i: number) => number>,
    barlineFloor: (slotIndex: number) => number
  ): number[] {
    this.#unisonReserves = new Map();
    let slotLefts = this.#resolveMarkerSlots(
      slots,
      columnXByVoice,
      barlineFloor
    );
    if (!isMultiVoice) {
      return slotLefts;
    }
    let passesLeft = Infinity;
    while (passesLeft-- > 0) {
      const xByVoice = new Map<VoiceKey, number[]>();
      for (const [voiceKey, columnX] of columnXByVoice) {
        const state = this.#voiceRenderStates.get(voiceKey);
        if (state) {
          xByVoice.set(
            voiceKey,
            this.#layoutVoiceEntries(
              voiceKey,
              state,
              slots,
              slotLefts,
              columnX
            ).map((placement) => placement.x)
          );
        }
      }
      const columns = this.#collectPlacementColumns(
        (voiceNumber, index) => xByVoice.get(voiceNumber)?.[index]
      ).filter((column) => column.placements.length >= 2);
      if (passesLeft === Infinity) {
        passesLeft = columns.length;
      }
      const reserves = new Map<VoiceKey, Map<number, number>>();
      for (const column of columns) {
        const reserve = Math.max(
          0,
          ...computeCrossVoiceDisplacements(column.placements).map(
            ({ isUnison, voiceNumber, localIndex, xOffset }) => {
              const geometry = column.placements.find(
                (placement) =>
                  placement.voiceNumber === voiceNumber &&
                  placement.localIndex === localIndex
              )?.geometry;
              return isUnison || geometry === undefined
                ? xOffset
                : geometry.headRightX + xOffset - NOTE_SVG_WIDTH;
            }
          )
        );
        if (reserve === 0) {
          continue;
        }
        // Every voice's entry on that beat, rests too, so the next beat
        // stays one column across voices.
        for (const [voiceKey, state] of this.#voiceRenderStates) {
          if (voiceKey === 'shared-rest') {
            continue;
          }
          const index = state.beatOffsets.findIndex(
            (beatOffset) => Math.abs(beatOffset - column.beatOffset) < 1e-9
          );
          if (index >= 0) {
            const voiceReserves =
              reserves.get(voiceKey) ?? new Map<number, number>();
            voiceReserves.set(index, reserve);
            reserves.set(voiceKey, voiceReserves);
          }
        }
      }
      const unchanged =
        reserves.size === this.#unisonReserves.size &&
        [...reserves].every(([voiceKey, voiceReserves]) => {
          const previous = this.#unisonReserves.get(voiceKey);
          return (
            previous?.size === voiceReserves.size &&
            [...voiceReserves].every(
              ([index, reserve]) => previous.get(index) === reserve
            )
          );
        });
      if (unchanged) {
        break;
      }
      this.#unisonReserves = reserves;
      slotLefts = this.#resolveMarkerSlots(slots, columnXByVoice, barlineFloor);
    }
    return slotLefts;
  }

  // The square bracket over a stemless cluster, drawn from final positions.
  #renderUnisonOverlay(
    placementColumns: readonly {
      placements: readonly VoiceNoteheadPlacement[];
    }[],
    remainingWidth: number
  ): void {
    const container = this.#containerFor(
      this.#unisonContainers,
      1,
      'unison-container'
    );
    this.#sizeVoiceContainer(container, remainingWidth);
    container.innerHTML = '';

    // The head at one staff position of a note or chord part, from final
    // positions.
    const headAt = (
      voiceNumber: VoiceNumber,
      localIndex: number,
      staffY: number
    ) => {
      const state = this.#voiceRenderStates.get(voiceNumber);
      const element = state?.elements[localIndex];
      if (!state) {
        return null;
      }
      const x = state.noteXPositions.get(localIndex) ?? 0;
      if (isNoteNodeName(element?.nodeName ?? '')) {
        const note = element as NoteElementType;
        const top = parseFloat(note.style.top || '0');
        const head = noteHeadGeometry(
          note.stemUp,
          note.duration,
          note.noFlags,
          note.notehead,
          entryScale(note)
        );
        return {
          left: x + (head.cx - head.halfWidth) * NOTE_SCALE,
          right: x + (head.cx + head.halfWidth) * NOTE_SCALE,
          centerY: top + head.cy * NOTE_SCALE,
          halfHeight: head.halfHeight * NOTE_SCALE,
        };
      }
      if (isChordNodeName(element?.nodeName ?? '')) {
        const chord = element as ChordElementType;
        const staffYs = state.chordStaffYCoords.get(chord) ?? [];
        const toneIndex = staffYs.indexOf(staffY);
        if (toneIndex < 0) {
          return null;
        }
        const extent = chordToneHeadExtentPx(
          {
            duration: chord.duration,
            staffYCoordinates: staffYs,
            stemUp: chord.stemUp,
            noFlags: chord.noFlags,
            noteheads: chord.toneNoteheads,
            scale: entryScale(chord),
          },
          toneIndex
        );
        const head = noteHeadGeometry(
          chord.stemUp,
          chord.duration,
          chord.noFlags,
          chord.toneNoteheads[toneIndex] ?? 'normal',
          entryScale(chord)
        );
        return {
          left: x + extent.left,
          right: x + extent.right,
          centerY: chordToneHeadCenterY(
            staffY,
            chord.stemUp,
            chord.duration,
            chord.noFlags,
            chord.toneNoteheads[toneIndex] ?? 'normal'
          ),
          halfHeight: head.halfHeight * NOTE_SCALE,
        };
      }
      return null;
    };

    for (const column of placementColumns) {
      for (const cluster of resolveStemlessClusters(column.placements)) {
        const members = cluster.members
          .map((ref) => headAt(ref.voiceNumber, ref.localIndex, cluster.staffY))
          .filter((member): member is NonNullable<typeof member> => !!member);
        if (members.length < 2) {
          continue;
        }
        container.appendChild(
          createUnisonBracketSvg({
            leftX: Math.min(...members.map((member) => member.left)),
            rightX: Math.max(...members.map((member) => member.right)),
            topY:
              Math.min(...members.map((member) => member.centerY)) -
              members[0].halfHeight -
              CLUSTER_BRACKET_RISE_PX,
          })
        );
      }
    }
  }

  #spaceElements(): void {
    const transcribeRect = this.transcribeContainer.getBoundingClientRect();
    let describeEndX: number;
    if (typeof this.#describeContainer.getBBox === 'function') {
      const describeBBox = this.#describeContainer.getBBox();
      describeEndX = describeBBox.x + describeBBox.width;
    } else {
      const describeRect = this.#describeContainer.getBoundingClientRect();
      describeEndX = describeRect.right - transcribeRect.left;
    }
    const startAreaEndX = this.#drawStartRepeat(describeEndX);
    this.#ownDescribeEndX = Math.round(startAreaEndX);
    // Ends where the measure's widest start area does, so a group's start
    // repeats line up.
    this.#startRepeatContainer.setAttribute(
      'transform',
      `translate(${
        this.startRepeat === 'full' ? this.describeEndX - startAreaEndX : 0
      } 0)`
    );
    // A drawn end barline is wider than the plain one, and end-of-measure
    // warnings sit before it, so the notes stop short of both.
    const remainingWidth =
      transcribeRect.width -
      this.describeEndX -
      this.endBarlineReserve -
      this.endWarningSpace.width;
    this.#notesAreaEndX = remainingWidth;
    this.#drawEndWarnings(transcribeRect.width - this.endBarlineReserve);

    // An entry's x is its beat-offset over the measure's fixed beat capacity,
    // scaled by the available width. Neither depends on entry count, so
    // appending moves a placed entry only to make room in a crowded bar, and
    // same-beat entries line up across voices.
    const isMultiVoice = this.#voices.size > 1;

    // Markers are staff-wide: every voice makes room for each one, and every
    // staff in the measure makes room for each other's too, so same-beat
    // entries stay aligned across voices and staves.
    const layoutMarkers = mergeMarkerBeats(
      this.ownMarkerBeats,
      this.measureMarkerBeats
    );
    this.#cachedBarSpacing = null;
    const columnXByVoice = new Map<VoiceKey, (i: number) => number>();
    // The slots this staff fills: its own clef changes (other staves' only
    // shift its entries) and every barline in the measure, which runs
    // through all of its staves.
    const slots = this.#markerSlots(layoutMarkers);
    const slotMarkers = slots.map((slot) => slot.marker);
    this.#spacingMarkers = { all: layoutMarkers, slots: slotMarkers };
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      if (voiceKey !== 'shared-rest') {
        columnXByVoice.set(
          voiceKey,
          (i) =>
            this.describeEndX +
            LEADING_NOTE_GAP_PX +
            columnOffsetAt(this.#barSpacing().columns, state.beatOffsets[i])
        );
      }
    }
    const slotLefts = this.#reserveUnisonRoom(
      isMultiVoice,
      slotMarkers,
      columnXByVoice,
      (slotIndex) =>
        this.#proportionalMarkerLeft(
          layoutMarkers,
          slots[slotIndex].layoutIndex
        )
    );
    const clefObstacles: BeamObstacle[] = [];
    const barlineSlots: {
      left: number;
      width: number;
      type: BarlineType;
      warning: ClefType | null;
    }[] = [];
    slots.forEach((slot, k) => {
      if (slot.clef !== null) {
        const element = slot.clef.element;
        element.style.position = 'absolute';
        element.style.left = `${slotLefts[k]}px`;
        element.style.top = `${MID_STREAM_CLEF_Y_OFFSET}px`;
        element.style.display = '';
        clefObstacles.push(this.#clefBeamObstacle(slot.clef, slotLefts[k]));
      }
      if (slot.marker.kind === 'barline' && slot.marker.barlineType !== null) {
        barlineSlots.push({
          left: slotLefts[k],
          width: slot.marker.width,
          type: slot.marker.barlineType,
          warning: this.#markerWarningAt(slot.marker.beat),
        });
      }
    });
    this.#drawMidBarBarlines(barlineSlots);
    this.#ownVoiceRooms = this.#barSpacing().own;
    this.#markerInk = slotMarkers.map(({ beat, kind }, k) => ({
      beat,
      kind,
      left: slotLefts[k] - this.describeEndX,
    }));

    for (const [voiceKey, state] of this.#voiceRenderStates) {
      state.noteXPositions.clear();
      state.firstGraceHeadXPositions.clear();

      const beamsContainer = this.#containerFor(
        this.#beamsContainers,
        voiceKey,
        'beams-container'
      );
      this.#sizeVoiceContainer(beamsContainer, remainingWidth);

      if (voiceKey === 'shared-rest') {
        // Every voice's silence at once: centred across the notes area, at
        // the undisplaced rest Y.
        const restElement = state.elements[0];
        if (restElement) {
          const x = sharedRestGlyphX(
            this.describeEndX,
            remainingWidth,
            NOTE_SVG_WIDTH
          );
          restElement.style.position = 'absolute';
          restElement.style.left = `${x}px`;
          restElement.style.top = `${restToYCoordinate(
            restElement.duration
          )}px`;
          state.noteXPositions.set(0, x - this.describeEndX);
        }
        continue;
      }

      const placements = this.#layoutVoiceEntries(
        voiceKey,
        state,
        slotMarkers,
        slotLefts,
        columnXByVoice.get(voiceKey) ?? (() => this.describeEndX)
      );

      for (let i = 0; i < state.elements.length; i++) {
        const element = state.elements[i];
        const duration = element.duration as DurationType;
        const { x: xInWrapper, leftwardWidth } = placements[i];

        // Notify beam renderer of final position after any accidental shift, so beam
        // endpoints stay in sync with the DOM positions of the chord elements.
        const xInBeamsContainer = xInWrapper - this.describeEndX;
        state.beamRenderer?.setX(i, xInBeamsContainer);
        state.noteXPositions.set(i, xInBeamsContainer);

        // What a grace-dynamic or a label over the grace notes is placed from.
        const { grace, resolvedGraceAccidentals, graceHeadLeftOverhangsPx } =
          element as NoteElementType | ChordElementType;
        if (element.nodeName !== MUSIC_REST_NODE && grace !== null) {
          state.firstGraceHeadXPositions.set(
            i,
            computeFirstGraceHeadX(
              xInBeamsContainer + this.#graceShiftX(state, i),
              leftwardWidth,
              grace,
              resolvedGraceAccidentals,
              graceHeadLeftOverhangsPx,
              entryScale(element)
            )
          );
        }

        element.style.position = 'absolute';
        element.style.left = `${xInWrapper}px`;

        if (element.nodeName === MUSIC_REST_NODE) {
          if (voiceKey === 'rhythm' && this.#rhythmLineStaffY !== null) {
            element.style.top = `${
              restToYCoordinate(element.duration) +
              this.#rhythmLineStaffY -
              (STAFF_TOP_LINE_Y + STAFF_BOTTOM_LINE_Y) / 2
            }px`;
          } else if (!state.externallyPositionedRestIndices.has(i)) {
            element.style.top = `${restToYCoordinate(
              element.duration,
              state.direction === null
                ? undefined
                : { direction: state.direction }
            )}px`;
          }
        } else if (isNoteNodeName(element.nodeName)) {
          const noteElement = element as NoteElementType;
          const yHeadOffset = computeYHeadOffset(
            noteElement.stemUp,
            duration,
            noteElement.noFlags
          );
          // Pass 2's value: noteToYCoordinate()'s index means voice 1, so it
          // would pick the wrong clef segment for voice 2/3.
          const noteY =
            STAFF_Y_PADDING +
            (state.noteStaffYCoords.get(noteElement) ?? 0) -
            yHeadOffset;
          element.style.top = `${noteY}px`;
        } else {
          // Chord y-positioning is handled internally by the chord's own SVG rendering
          element.style.top = '0px';
        }
      }
    }

    // Beat-offset-clustered noteheads across every real voice, for the
    // cross-voice collision pass below (needs every voice's positions
    // resolved first — see rules/voiceRules.ts#computeCrossVoiceDisplacements).
    const placementColumns = this.#collectPlacementColumns(
      (voiceNumber, index) =>
        this.#voiceRenderStates.get(voiceNumber)?.noteXPositions.get(index)
    );

    for (const state of this.#voiceRenderStates.values()) {
      state.beamRenderer?.setObstacles([
        ...clefObstacles,
        ...this.#arrowBeamObstacles(state),
      ]);
      state.beamRenderer?.spaceAll();
    }

    // Cross-voice collision pass (2+ real voices): a horizontal nudge on top
    // of the beat-position x.
    // Dot rows another voice decides (a dropped lower dot, one shared
    // column); every other element places its own, so stale rows reset.
    const dotRowsByElement = new Map<Element, number[]>();
    const dotShiftByElement = new Map<Element, number>();
    if (isMultiVoice) {
      for (const column of placementColumns) {
        if (column.placements.length < 2) {
          continue;
        }
        for (const rows of resolveCrossVoiceDotRows(column.placements)) {
          const element = this.#voiceRenderStates.get(rows.voiceNumber)
            ?.elements[rows.localIndex];
          if (element) {
            dotRowsByElement.set(element, rows.rowStaffYs);
            dotShiftByElement.set(element, rows.columnShiftPx);
          }
        }
      }
    }
    for (const state of this.#voiceRenderStates.values()) {
      for (const element of state.elements) {
        if (
          isNoteNodeName(element.nodeName) ||
          isChordNodeName(element.nodeName)
        ) {
          (element as NoteElementType | ChordElementType).augmentationDotRows =
            dotRowsByElement.get(element) ?? null;
          if (isNoteNodeName(element.nodeName)) {
            (element as NoteElementType).augmentationDotShiftPx =
              dotShiftByElement.get(element) ?? 0;
          }
        }
      }
    }

    const unisonPartByElement = new Map<Element, UnisonPart>();
    if (isMultiVoice) {
      let anyDisplacement = false;
      let overlappingSemibreves = false;
      for (const column of placementColumns) {
        if (column.placements.length < 2) {
          continue;
        }
        for (const displacement of computeCrossVoiceDisplacements(
          column.placements
        )) {
          const state = this.#voiceRenderStates.get(displacement.voiceNumber);
          if (!state) {
            continue;
          }
          const element = state.elements[displacement.localIndex];
          overlappingSemibreves ||= displacement.overlappingSemibreves;
          if (displacement.omitsHead) {
            unisonPartByElement.set(element, { omitsHead: true });
          }
          const currentLeft = parseFloat(element.style.left || '0');
          element.style.left = `${currentLeft + displacement.xOffset}px`;
          const currentX =
            state.noteXPositions.get(displacement.localIndex) ?? 0;
          const newX = currentX + displacement.xOffset;
          state.noteXPositions.set(displacement.localIndex, newX);
          state.beamRenderer?.setX(displacement.localIndex, newX);
          anyDisplacement = true;
        }
      }
      if (anyDisplacement) {
        for (const state of this.#voiceRenderStates.values()) {
          state.beamRenderer?.spaceAll();
        }
      }
      if (overlappingSemibreves !== this.#warnedSemibreveOverlap) {
        this.#warnedSemibreveOverlap = overlappingSemibreves;
        if (overlappingSemibreves) {
          console.warn(
            '[music-staff] overlapping or crossed semibreves are drawn as separate heads; dividing them into tied stemmed notes shows each part’s progression better.'
          );
        }
      }
    }
    const crossVoiceElements = new Set<NoteElementType | ChordElementType>();
    for (const state of this.#voiceRenderStates.values()) {
      for (const element of state.elements) {
        if (isNoteNodeName(element.nodeName)) {
          (element as NoteElementType).unisonPart =
            unisonPartByElement.get(element) ?? null;
        }
        if (
          isNoteNodeName(element.nodeName) ||
          isChordNodeName(element.nodeName)
        ) {
          crossVoiceElements.add(element as NoteElementType | ChordElementType);
        }
      }
    }
    for (const element of this.#crossVoiceElements) {
      if (!crossVoiceElements.has(element)) {
        resetCrossVoiceState(element);
      }
    }
    this.#crossVoiceElements = crossVoiceElements;

    this.#moveRestsClearOfBeams();

    // Reconcile each beamed stem to the beam as drawn, now X is known. The
    // only stem-length pass a bare resize runs.
    for (const state of this.#voiceRenderStates.values()) {
      if (state.beamRenderer === null) {
        continue;
      }
      for (let i = 0; i < state.elements.length; i++) {
        if (
          !state.beamedIndices.has(i) ||
          state.externallyBeamedIndices.has(i)
        ) {
          continue;
        }
        const element = state.elements[i];
        const extension = state.beamRenderer.stemExtension(i);
        if (isNoteNodeName(element.nodeName)) {
          (element as NoteElementType).stemExtension = extension;
        } else if (isChordNodeName(element.nodeName)) {
          (element as ChordElementType).stemExtension = extension;
        }
      }
    }

    // Signs and fingering go over the beams as drawn, before anything placed
    // beside them.
    this.#layoutMarks();
    this.#layoutRhythmSigns();

    // Bends and labels are placed once x is known, so the budgets count where
    // they really are.
    this.#renderBends(remainingWidth);
    this.#renderSlides(remainingWidth);
    this.#layoutSignLines();
    this.#layoutTechniqueLabels();
    this.#layoutBelowTexts();
    this.#layoutPhonemes();

    // Conservative budgets, before anything above or below the notes is drawn.
    const aboveStaffBudget = this.#estimateAboveStaffBudget();
    const belowStaffBudget = this.#estimateBelowStaffBudget();
    const containerWidth = Math.round(transcribeRect.width);
    const totalHeight =
      STAFF_TRANSCRIPTION_HEIGHT + aboveStaffBudget + belowStaffBudget;
    this.transcribeContainer.style.top =
      aboveStaffBudget > 0 ? `-${aboveStaffBudget}px` : '0px';
    this.transcribeContainer.style.height = `${totalHeight}px`;
    this.transcribeContainer.setAttribute(
      'viewBox',
      `0 -${aboveStaffBudget} ${containerWidth} ${totalHeight}`
    );

    // The containers are absolutely positioned in a fixed-height wrapper, so
    // the budgets only take page space through the host's margin.
    this.reserveVerticalSpace('transcription', {
      top: aboveStaffBudget,
      bottom: belowStaffBudget,
    });

    // Tuplet bracket rendering, per voice key. Note positions are now set
    // so x/y lookups work.
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const tupletContainer = this.#containerFor(
        this.#tupletContainers,
        voiceKey,
        'tuplets-container'
      );
      // Resizes re-run this without #renderNotes()'s clear.
      tupletContainer.innerHTML = '';
      this.#sizeVoiceContainer(tupletContainer, remainingWidth);

      // The cross-staff beam's Y at index i, else this staff's own beam, else
      // null (computeTupletBracketGeometry's staff-coord fallback).
      // A tremolo numeral beyond a beam counts as part of the beam stack.
      const tupletBeamYForIndex = (
        i: number,
        above: boolean
      ): number | null => {
        const edge = beamEdgeYForIndex(i, above);
        if (edge === null || state.stemDirections[i] !== above) {
          return edge;
        }
        const ink = state.tremoloInkPastStemPx[i];
        return above ? edge - ink : edge + ink;
      };
      const beamEdgeYForIndex = (i: number, above: boolean): number | null => {
        const delta = this.#crossStaffTupletBeamY?.get(state.elements[i]);
        if (delta === undefined) {
          return state.beamRenderer?.beamStackEdgeYForIndex(i, above) ?? null;
        }
        const natural = naturalStemTipY(
          i,
          state.elements,
          state.stemDirections,
          state.noteStaffYCoords,
          state.chordStaffYCoords
        );
        return natural === null ? null : natural + delta;
      };

      // Pass 1: inner groups (nestingLevel > 0) — beam-referenced numeral placement.
      const innerGeometriesByGroup = new Map<
        TupletGroup,
        TupletBracketGeometry
      >();
      for (const group of state.tupletGroups) {
        if (group.nestingLevel === 0 || this.#isTupletSuppressed(group)) {
          continue;
        }
        const hasInnerGroups = state.tupletGroups.some(
          (other) =>
            other.nestingLevel > group.nestingLevel &&
            other.indices.every((i) => group.indices.includes(i))
        );
        const geometry = computeTupletBracketGeometry(
          group,
          state.elements,
          state.noteXPositions,
          state.stemDirections,
          state.beamedIndices,
          state.noteStaffYCoords,
          state.chordStaffYCoords,
          null,
          hasInnerGroups,
          tupletBeamYForIndex,
          this.#tupletSideOverride(state, group),
          (i) =>
            state.unbeamedStemTipExtensionsPx[i] + state.tremoloInkPastStemPx[i]
        );
        if (geometry !== null) {
          innerGeometriesByGroup.set(group, geometry);
        }
      }

      // Pass 2: outer groups (nestingLevel=0) — baseY derived from actual inner numeralYs.
      const allGeometries: TupletBracketGeometry[] = [
        ...innerGeometriesByGroup.values(),
      ];
      for (const group of state.tupletGroups) {
        if (group.nestingLevel !== 0 || this.#isTupletSuppressed(group)) {
          continue;
        }
        const outerIndexSet = new Set(group.indices);
        const innerNumeralYs = [...innerGeometriesByGroup.entries()]
          .filter(([innerGroup]) =>
            innerGroup.indices.every((i) => outerIndexSet.has(i))
          )
          .map(([innerGroup, geom]) => {
            // A label taller than the numeral reaches further out.
            const farExtra =
              tupletLabelExtents(tupletDisplayOf(innerGroup), geom.stemUp).far -
              TUPLET_NUMERAL_FONT_SIZE / 2;
            return geom.numeralY + (geom.stemUp ? -farExtra : farExtra);
          });

        const stemUp = this.#tupletBracketAbove(state, group);
        const outerBaseY =
          innerNumeralYs.length > 0
            ? computeOuterBracketBaseY(innerNumeralYs, stemUp)
            : null;

        const hasInnerGroups = innerNumeralYs.length > 0;
        const geometry = computeTupletBracketGeometry(
          group,
          state.elements,
          state.noteXPositions,
          state.stemDirections,
          state.beamedIndices,
          state.noteStaffYCoords,
          state.chordStaffYCoords,
          outerBaseY,
          hasInnerGroups,
          tupletBeamYForIndex,
          this.#tupletSideOverride(state, group),
          (i) =>
            state.unbeamedStemTipExtensionsPx[i] + state.tremoloInkPastStemPx[i]
        );
        if (geometry !== null) {
          allGeometries.push(geometry);
        }
      }

      for (const geometry of allGeometries) {
        tupletContainer.appendChild(createTupletBracketSvg(geometry));
      }
    }

    // Dynamics/hairpins/arpeggiando text, per voice key.
    for (const voiceKey of this.#voiceRenderStates.keys()) {
      const dynamicsContainer = this.#containerFor(
        this.#dynamicsContainers,
        voiceKey,
        'dynamics-container'
      );
      this.#sizeVoiceContainer(dynamicsContainer, remainingWidth);
      this.#renderDynamics(voiceKey);
    }

    // Trill lines/signs/finish-slurs, per voice key.
    for (const voiceKey of this.#voiceRenderStates.keys()) {
      const trillLinesContainer = this.#containerFor(
        this.#trillLinesContainers,
        voiceKey,
        'trill-lines-container'
      );
      this.#sizeVoiceContainer(trillLinesContainer, remainingWidth);
      this.#redrawTrillLines(voiceKey, remainingWidth);
    }

    const placedAboveStaff = this.#renderTechniqueLabels(remainingWidth);
    this.#renderPhonemes(remainingWidth);
    this.#renderSignLines(remainingWidth);
    this.#renderBreathMarks(remainingWidth, placedAboveStaff);

    this.#renderUnisonOverlay(placementColumns, remainingWidth);

    // Octave signs, per voice key.
    for (const voiceKey of this.#voiceRenderStates.keys()) {
      const octaveSignsContainer = this.#containerFor(
        this.#octaveSignsContainers,
        voiceKey,
        'octave-signs-container'
      );
      this.#sizeVoiceContainer(octaveSignsContainer, remainingWidth);
      this.#renderOctaveSigns(voiceKey, remainingWidth);
    }
  }

  // Technique labels sit above everything drawn over their note, in any voice,
  // and above the stave; one that would overlap an earlier label moves up past
  // it. Tremolo labels go first, so they stay nearest their notes.
  #layoutTechniqueLabels(): void {
    const placed: PlacedTechniqueLabel[] = [];
    const carried = this.#carriedTechniqueTexts.filter(({ above }) => above);
    for (const kind of ['tremolo', 'glissando', 'text'] as const) {
      for (const [voiceKey, state] of this.#voiceRenderStates) {
        state.elements.forEach((element, i) => {
          const unwrapped = techniqueLabelsOf(element).find(
            (candidate) => candidate.kind === kind
          );
          if (unwrapped === undefined) {
            return;
          }
          const { label, margin, left, right } = this.#techniqueLabelSpan(
            state,
            i,
            unwrapped
          );
          const span = { left, right };
          const height = techniqueLabelHeightPx(label);
          const bottom = this.#clearOfPlaced(
            this.#techniqueLabelClearBaselineY(voiceKey, state, i, label, span),
            height,
            span,
            [...carried, ...placed]
          );
          placed.push({
            voiceKey,
            element,
            label,
            margin,
            ...span,
            top: bottom - height,
            bottom,
          });
        });
      }
    }
    this.#layoutHarmonicSeries(placed, carried);
    this.#placedTechniqueLabels = placed;
  }

  // Harmonic-series labels go outermost, each with its dashed line to the
  // passage's stop when it has one; the label and line clear the ink under
  // both, level. A line crossing a barline takes the height the composition
  // shares over the bars of its system.
  #layoutHarmonicSeries(
    placed: PlacedTechniqueLabel[],
    carried: readonly PlacedAboveStaffRect[]
  ): void {
    this.#ownSeriesRows.clear();
    const inComposition = this.closest(MUSIC_COMPOSITION) !== null;
    const continuations = this.#harmonicSeriesContinuations;
    const leftEdgeX = -this.describeEndX;
    const rightEdgeX =
      this.#notesAreaEndX + this.endWarningSpace.width + this.endBarlineReserve;
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const roots = state.elements.map(
        (_, i) => this.#noteOrChordAt(state, i)?.harmonicSeries ?? null
      );
      const entering = continuations?.entering.get(voiceKey) ?? null;
      const { spans, warnings } = harmonicSeriesSpans(
        state.elements.map((_, i) => ({
          root: roots[i],
          stop: this.#noteOrChordAt(state, i)?.harmonicSeriesStop ?? false,
        })),
        {
          openStart: entering !== null,
          openEnd: continuations?.leaving.has(voiceKey) ?? false,
        }
      );
      if (!inComposition) {
        for (const { index, message } of warnings) {
          this.#warnSign(state.elements[index], message);
        }
      }
      const labelAt = (i: number, label: TechniqueLabel) =>
        this.#techniqueLabelSpan(state, i, label);
      const nextLabelLeft = (after: number): number => {
        const next = roots.findIndex((root, j) => j > after && root !== null);
        const root = roots[next];
        return root === null || root === undefined
          ? Infinity
          : labelAt(next, harmonicSeriesLabel(root)).left;
      };
      const candidates: PlacedTechniqueLabel[] = [];
      const crossings: Element[] = [];
      const place = (
        anchor: number,
        label: TechniqueLabel | null,
        span: HarmonicSeriesSpan | null,
        startElement: Element
      ) => {
        const drawn = label === null ? null : labelAt(anchor, label);
        let line: PlacedTechniqueLabel['seriesLine'] = undefined;
        if (span !== null) {
          const x1 =
            drawn === null
              ? leftEdgeX
              : drawn.right + HARMONIC_SERIES_START_GAP_PX;
          const x2 =
            span.end === null
              ? rightEdgeX
              : Math.min(
                  (state.noteXPositions.get(span.end) ?? 0) +
                    this.#entryInkRight(state, span.end) +
                    HARMONIC_SERIES_END_GAP_PX,
                  nextLabelLeft(span.start ?? -1) - HARMONIC_SERIES_NEXT_GAP_PX
                );
          if (x2 > x1) {
            line = {
              x1,
              x2,
              y: 0,
              hook: span.end !== null,
              fromEdge: drawn === null,
            };
          }
        }
        const left = drawn?.left ?? line?.x1;
        const right = line?.x2 ?? drawn?.right;
        if (left === undefined || right === undefined) {
          return;
        }
        const rect = { left, right };
        const shown = drawn?.label ?? {
          kind: 'series' as const,
          lines: [],
          italic: false,
          anchor: 'ink' as const,
        };
        let bottom = this.#techniqueLabelClearBaselineY(
          voiceKey,
          state,
          anchor,
          shown,
          rect
        );
        if (line?.hook) {
          bottom -= Math.max(
            0,
            HARMONIC_SERIES_HOOK_PX - HARMONIC_SERIES_LINE_RAISE_PX
          );
        }
        bottom = this.#clearOfPlaced(
          bottom,
          TECHNIQUE_LABEL_FONT_SIZE_PX,
          rect,
          [...carried, ...placed]
        );
        candidates.push({
          voiceKey,
          element: state.elements[anchor],
          label: shown,
          margin: drawn?.margin ?? rect.left,
          ...rect,
          top: 0,
          bottom,
          seriesLine: line,
        });
        if (
          line !== undefined &&
          (span?.start === null || span?.end === null)
        ) {
          crossings.push(startElement);
        }
      };
      const enteringSpan = spans.find(({ start }) => start === null) ?? null;
      if (entering !== null && enteringSpan !== null) {
        const first = this.#nextNoteOrChordIndex(state, -1) ?? 0;
        const root = (entering.start as NoteElementType | ChordElementType)
          .harmonicSeries;
        place(
          first,
          entering.restate && root !== null
            ? harmonicSeriesLabel(root, true)
            : null,
          enteringSpan,
          entering.start
        );
      }
      roots.forEach((root, i) => {
        if (root !== null) {
          place(
            i,
            harmonicSeriesLabel(root),
            spans.find(({ start }) => start === i) ?? null,
            state.elements[i]
          );
        }
      });
      if (candidates.length === 0) {
        continue;
      }
      // A voice's labels and lines in one bar are level, at the highest any
      // needs; one crossing a barline at the height shared over its system.
      const level = Math.min(...candidates.map(({ bottom }) => bottom));
      let bottom = level;
      for (const crossing of crossings) {
        this.#ownSeriesRows.set(
          crossing,
          level - HARMONIC_SERIES_LINE_RAISE_PX
        );
        const shared = continuations?.rows.get(crossing);
        if (shared !== undefined) {
          bottom = Math.min(bottom, shared + HARMONIC_SERIES_LINE_RAISE_PX);
        }
      }
      for (const candidate of candidates) {
        if (candidate.seriesLine !== undefined) {
          candidate.seriesLine.y = bottom - HARMONIC_SERIES_LINE_RAISE_PX;
        }
        placed.push({
          ...candidate,
          top: bottom - TECHNIQUE_LABEL_FONT_SIZE_PX,
          bottom,
        });
      }
    }
  }

  #renderTechniqueLabels(remainingWidth: number): PlacedAboveStaffRect[] {
    for (const voiceKey of this.#voiceRenderStates.keys()) {
      const container = this.#containerFor(
        this.#techniqueLabelContainers,
        voiceKey,
        'technique-labels-container'
      );
      this.#sizeVoiceContainer(container, remainingWidth);
      container.innerHTML = '';
    }
    // Again, now the trills under them are lifted.
    this.#layoutTechniqueLabels();
    this.#layoutBelowTexts();
    for (const { voiceKey, label, margin, bottom, seriesLine } of [
      ...this.#placedTechniqueLabels,
      ...this.#placedBelowTexts,
    ]) {
      const container = this.#techniqueLabelContainers.get(voiceKey);
      if (label.lines.length > 0) {
        container?.appendChild(createTechniqueLabel(margin, bottom, label));
      }
      if (seriesLine !== undefined) {
        const { x1, x2, y, hook, fromEdge } = seriesLine;
        container?.appendChild(
          createHarmonicSeriesLineSvg(x1, x2, y, hook, fromEdge)
        );
      }
    }
    return [
      ...this.#placedTechniqueLabels,
      ...this.#carriedTechniqueTexts.filter(({ above }) => above),
    ];
  }

  // Where a label starts and ends (container px), wrapped to fit. A glissando
  // label shifts left rather than run past the notes area, but not past its
  // start.
  #techniqueLabelSpan(
    state: VoiceRenderState,
    i: number,
    unwrapped: TechniqueLabel
  ): { label: TechniqueLabel; margin: number; left: number; right: number } {
    if (unwrapped.kind === 'text') {
      return this.#techniqueTextSpan(state, i, unwrapped, true);
    }
    const label = wrapTechniqueLabel(unwrapped, this.#notesAreaEndX);
    const x = state.noteXPositions.get(i) ?? 0;
    const width = techniqueLabelWidthPx(label);
    let left = x + trillSignLeftX(state.stemDirections[i]);
    if (label.anchor === 'ink') {
      const element = state.elements[i] as NoteElementType | ChordElementType;
      const graceWidth = computeGraceFootprintWidth(
        element.grace,
        element.resolvedGraceAccidentals,
        element.graceHeadLeftOverhangsPx,
        entryScale(element)
      );
      const extent = this.#entryLeftwardExtent(element) - graceWidth;
      left = extent > 0 ? x - extent : left;
    } else if (label.anchor === 'grace') {
      const graceHeadX = state.firstGraceHeadXPositions.get(i);
      left =
        graceHeadX === undefined
          ? left
          : graceHeadX -
            entryScale(state.elements[i]) * GRACE_SCALE * NOTE_HEAD_RADIUS_PX;
    }
    if (label.kind === 'glissando' && this.#notesAreaEndX > 0) {
      left = Math.max(0, Math.min(left, this.#notesAreaEndX - width));
    }
    return { label, margin: left, left, right: left + width };
  }

  // Technique text below the stave sits nearest it of the rows there, clear
  // of the ink under it; one that would overlap an earlier one moves down
  // past it. Dynamics, phonemes and lyrics go beneath.
  // Each voice's phonemes: below the stave and every voice's ink there, a
  // later voice's row below an earlier one's, at least as low as the row the
  // bars of its runs share. Before the budgets and the dynamics row, which
  // goes below it.
  #layoutPhonemes(): void {
    this.#placedPhonemes.clear();
    const inkYs = [...this.#voiceRenderStates.values()].flatMap((state) =>
      this.#belowInkYs(state)
    );
    let floorY: number | null = this.phonemeFloorY();
    const keys = [...this.#voiceRenderStates.keys()].sort((a, b) =>
      String(a).localeCompare(String(b))
    );
    for (const voiceKey of keys) {
      const state = this.#voiceRenderStates.get(voiceKey);
      if (state === undefined) {
        continue;
      }
      const own = this.#ownPhonemeRowY(state, inkYs, floorY);
      if (own === null) {
        continue;
      }
      const shared = this.#phonemeContinuations.rows.get(voiceKey);
      const baselineY = Math.max(own, shared ?? own);
      this.#placedPhonemes.set(voiceKey, {
        baselineY,
        ...this.#placePhonemes(voiceKey, state),
      });
      floorY =
        baselineY +
        PHONEME_FONT_SIZE_PX * PHONEME_DESCENT_RATIO +
        PHONEME_ROW_GAP_PX -
        PHONEME_INK_GAP_PX;
    }
  }

  /**
   * Where a vocal staff's lyrics end (container Y), which phonemes go
   * below; null without lyrics.
   */
  protected phonemeFloorY(): number | null {
    return null;
  }

  /** Lays the staff out again when it has phonemes, as after lyrics move. */
  protected relayPhonemes(): void {
    const has = [...this.#voiceRenderStates.values()].some((state) =>
      state.elements.some(
        (element) =>
          element.nodeName !== MUSIC_REST_NODE &&
          parsePhonemes(
            (element as NoteOrChordElementType).phonemes ?? null
          ) !== null
      )
    );
    if (has) {
      this.#renderNotes();
    }
  }

  /** A client Y in the staff's drawing (container) coordinates. */
  protected clientToContainerY(clientY: number): number {
    const matrix = this.transcribeContainer.getScreenCTM?.();
    return matrix
      ? (clientY - matrix.f) / matrix.d
      : clientY - this.transcribeContainer.getBoundingClientRect().top;
  }

  // A voice's own phoneme baseline before sharing, or null without phonemes.
  #ownPhonemeRowY(
    state: VoiceRenderState,
    inkYs: readonly number[],
    floorY: number | null
  ): number | null {
    const has = state.elements.some(
      (element) =>
        element.nodeName !== MUSIC_REST_NODE &&
        parsePhonemes((element as NoteOrChordElementType).phonemes ?? null) !==
          null
    );
    return has
      ? phonemeRowY({
          staffBottomY: containerYOfStaffY(STAFF_BOTTOM_LINE_Y),
          inkYs: floorY === null ? inkYs : [...inkYs, floorY],
        })
      : null;
  }

  /**
   * The row each voice's phonemes need in this staff (local px), before
   * any shared with other bars.
   */
  ownPhonemeRows(): ReadonlyMap<VoiceKey, number> {
    const inkYs = [...this.#voiceRenderStates.values()].flatMap((state) =>
      this.#belowInkYs(state)
    );
    const rows = new Map<VoiceKey, number>();
    let floorY: number | null = this.phonemeFloorY();
    const keys = [...this.#voiceRenderStates.keys()].sort((a, b) =>
      String(a).localeCompare(String(b))
    );
    for (const voiceKey of keys) {
      const state = this.#voiceRenderStates.get(voiceKey);
      const own =
        state === undefined ? null : this.#ownPhonemeRowY(state, inkYs, floorY);
      if (own !== null) {
        rows.set(voiceKey, own);
        floorY =
          own +
          PHONEME_FONT_SIZE_PX * PHONEME_DESCENT_RATIO +
          PHONEME_ROW_GAP_PX -
          PHONEME_INK_GAP_PX;
      }
    }
    return rows;
  }

  // Every ink of a voice below the stave the phonemes clear: heads, stems,
  // marks, rests, slurs, ties, tuplets, bends and text below.
  #belowInkYs(state: VoiceRenderState): number[] {
    return [
      ...state.elements.flatMap((_, i) =>
        [
          this.#entryInkY(state, i, false),
          this.#restInkY(state, i, false),
          ...this.#entryLeftInkYs(state, i, false),
          this.#tieReachY(state, i, false),
        ].filter((y): y is number => y !== null)
      ),
      ...[
        this.#slurReachY(state, false),
        this.#tupletExtremeY(state, false, true),
        this.#arrowAndBendReachY(state, false),
      ].filter((y): y is number => y !== null),
      ...[
        ...this.#placedBelowTexts,
        ...this.#carriedTechniqueTexts.filter((text) => !text.above),
      ].map(({ bottom }) => bottom),
    ];
  }

  // One voice's phonemes and the arrows between them inside this bar.
  #placePhonemes(
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): Omit<VoicePhonemes, 'baselineY'> {
    const entries: PhonemeEntry[] = state.elements.map((element) => ({
      phonemes:
        element.nodeName === MUSIC_REST_NODE
          ? null
          : parsePhonemes((element as NoteOrChordElementType).phonemes ?? null),
      rest: element.nodeName === MUSIC_REST_NODE,
    }));
    const runs = resolvePhonemeRuns(entries);
    const inComposition = this.closest(MUSIC_COMPOSITION) !== null;
    const containerLeft =
      this.transcribeContainer.getBoundingClientRect().left + this.describeEndX;
    const runOf = new Map<string, PhonemeRun>();
    for (const run of runs) {
      for (const { entry, index } of run.items) {
        runOf.set(`${entry}/${index}`, run);
      }
      const last = run.items[run.items.length - 1];
      const element = state.elements[last.entry];
      const dangling =
        run.end === 'dangling' || (run.end === 'open' && !inComposition);
      if (dangling && !this.#warnedPhonemes.has(element)) {
        this.#warnedPhonemes.add(element);
        console.warn(
          '[music-staff] a phoneme arrow leads to no phoneme on the next note; the bracket closes after it',
          element
        );
      } else if (!dangling) {
        this.#warnedPhonemes.delete(element);
      }
    }
    const placed: PlacedPhoneme[] = [];
    entries.forEach(({ phonemes }, i) => {
      if (phonemes === null) {
        return;
      }
      const element = state.elements[i];
      const lastIndex = phonemes.length - 1;
      const run = runOf.get(`${i}/${lastIndex}`);
      const next =
        run?.items[
          run.items.findIndex(
            (item) => item.entry === i && item.index === lastIndex
          ) + 1
        ];
      const handed = this.#phonemeContinuations.nextAnchors.get(element);
      const nextAnchor =
        next !== undefined
          ? this.#headCenterX(state, next.entry)
          : run?.end === 'open' && handed !== undefined
          ? handed - containerLeft
          : null;
      const headX = this.#headCenterX(state, i);
      const widths = phonemes.map(({ text }) => phonemeWidthPx(text));
      const xs = phonemeXs({
        headX,
        nextX: nextAnchor ?? this.#phonemeSpanEndX(voiceKey, state, i),
        arrowOut: nextAnchor !== null,
        widths,
      });
      phonemes.forEach(({ text }, index) => {
        const itemRun = runOf.get(`${i}/${index}`);
        const first = itemRun?.items[0];
        const last = itemRun?.items[itemRun.items.length - 1];
        placed.push({
          element,
          index,
          text,
          centerX: xs[index],
          width: widths[index],
          open:
            first?.entry === i &&
            first.index === index &&
            !(
              i === entries.findIndex((entry) => entry.phonemes !== null) &&
              index === 0 &&
              this.#phonemeContinuations.continued.has(element)
            ),
          close:
            last?.entry === i &&
            last.index === index &&
            !(itemRun?.end === 'open' && handed !== undefined),
        });
      });
    });
    const arrows: VoicePhonemes['arrows'] = [];
    for (const run of runs) {
      run.items.slice(1).forEach((item, k) => {
        const before = run.items[k];
        const from = placed.find(
          (phoneme) =>
            phoneme.element === state.elements[before.entry] &&
            phoneme.index === before.index
        );
        const to = placed.find(
          (phoneme) =>
            phoneme.element === state.elements[item.entry] &&
            phoneme.index === item.index
        );
        if (from === undefined || to === undefined) {
          return;
        }
        const arrow = phonemeArrow(
          from.centerX + from.width / 2,
          to.centerX - to.width / 2
        );
        if (arrow === null) {
          if (!this.#warnedPhonemes.has(from.element)) {
            this.#warnedPhonemes.add(from.element);
            console.warn(
              '[music-staff] no room for a phoneme arrow; it is not drawn',
              from.element
            );
          }
          return;
        }
        arrows.push(arrow);
      });
    }
    return { phonemes: placed, arrows };
  }

  // Where an entry's last phoneme ends with no arrow out: half a space
  // before the next entry's ink, or 1.5 spaces before the barline.
  #phonemeSpanEndX(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number
  ): number {
    const next = this.#nextEntryAfter(voiceKey, state, i);
    if (next === null) {
      return this.#notesAreaEndX - PHONEME_BARLINE_GAP_PX;
    }
    return (
      (next.state.noteXPositions.get(next.index) ?? 0) -
      this.#entryLeftwardExtent(next.state.elements[next.index]) -
      PHONEME_SPAN_END_GAP_PX
    );
  }

  #renderPhonemes(remainingWidth: number): void {
    for (const voiceKey of this.#voiceRenderStates.keys()) {
      const container = this.#containerFor(
        this.#phonemeContainers,
        voiceKey,
        'phonemes-container'
      );
      this.#sizeVoiceContainer(container, remainingWidth);
      container.innerHTML = '';
      const placed = this.#placedPhonemes.get(voiceKey);
      if (placed === undefined) {
        continue;
      }
      const { baselineY, phonemes, arrows } = placed;
      for (const { text, centerX, width, open, close } of phonemes) {
        if (open) {
          container.appendChild(
            createPhonemeBracketSvg('open', centerX - width / 2, baselineY)
          );
        }
        container.appendChild(createPhonemeSvg(text, centerX, baselineY));
        if (close) {
          container.appendChild(
            createPhonemeBracketSvg('close', centerX + width / 2, baselineY)
          );
        }
      }
      for (const { fromX, toX, head } of arrows) {
        container.appendChild(
          createPhonemeArrowSvg(fromX, toX, phonemeArrowY(baselineY), head)
        );
      }
    }
  }

  // The bottom (container Y) of every voice's phoneme row, or null.
  #phonemesBottomY(): number | null {
    const ys = [...this.#placedPhonemes.values()].map(
      ({ baselineY }) =>
        baselineY + PHONEME_FONT_SIZE_PX * PHONEME_DESCENT_RATIO
    );
    return ys.length === 0 ? null : Math.max(...ys);
  }

  /**
   * An entry's drawn phonemes (client px): each one's edges, and the height
   * its arrows run at. Empty when it has none here.
   */
  phonemeBoxes(
    element: Element
  ): { left: number; right: number; arrowY: number }[] {
    for (const [voiceKey, { baselineY, phonemes }] of this.#placedPhonemes) {
      const own = phonemes.filter((phoneme) => phoneme.element === element);
      if (own.length === 0) {
        continue;
      }
      const matrix = this.#phonemeContainers
        .get(voiceKey)
        ?.getScreenCTM?.() ?? { a: 1, d: 1, e: 0, f: 0 };
      return own.map(({ centerX, width }) => ({
        left: matrix.a * (centerX - width / 2) + matrix.e,
        right: matrix.a * (centerX + width / 2) + matrix.e,
        arrowY: matrix.d * phonemeArrowY(baselineY) + matrix.f,
      }));
    }
    return [];
  }

  /**
   * Set by the ancestor <music-composition> for phoneme runs over a
   * barline. Compared by content.
   */
  get phonemeContinuations(): PhonemeContinuations {
    return this.#phonemeContinuations;
  }

  set phonemeContinuations(value: PhonemeContinuations) {
    const current = this.#phonemeContinuations;
    const near = (a: number | undefined, b: number | undefined) =>
      a !== undefined && b !== undefined && Math.abs(a - b) < 0.5;
    const sameAnchors =
      current.nextAnchors.size === value.nextAnchors.size &&
      [...value.nextAnchors].every(([element, x]) =>
        near(current.nextAnchors.get(element), x)
      );
    const sameContinued =
      current.continued.size === value.continued.size &&
      [...value.continued].every((element) => current.continued.has(element));
    const sameRows =
      current.rows.size === value.rows.size &&
      [...value.rows].every(([key, y]) => near(current.rows.get(key), y));
    if (sameAnchors && sameContinued && sameRows) {
      return;
    }
    this.#phonemeContinuations = value;
    this.#renderNotes();
  }

  #layoutBelowTexts(): void {
    const entries: {
      voiceKey: VoiceKey;
      state: VoiceRenderState;
      i: number;
      text: TechniqueLabel;
    }[] = [];
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      state.elements.forEach((element, i) => {
        const text = techniqueTextOf(element);
        if (text !== null && hasTechniqueTextBelow(element)) {
          entries.push({ voiceKey, state, i, text });
        }
      });
    }
    entries.sort(
      (a, b) =>
        this.#techniqueTextAnchorX(a.state, a.i) -
        this.#techniqueTextAnchorX(b.state, b.i)
    );
    const placed: PlacedTechniqueLabel[] = [];
    const carried = this.#carriedTechniqueTexts.filter(({ above }) => !above);
    for (const { voiceKey, state, i, text } of entries) {
      const fitted = this.#techniqueTextSpan(state, i, text, false);
      const { label } = fitted;
      const height = techniqueLabelHeightPx(label);
      const rowTop = this.#belowTextRowTop(state, i, fitted);
      const own = this.#ownBelowInk(state, i);
      const placement =
        own === null
          ? { left: fitted.margin, top: rowTop }
          : belowTextPlacement({
              anchorX: fitted.margin,
              width: fitted.right - fitted.margin,
              inkLeft: own.left,
              inkBottom: own.bottom,
              previousRight: this.#previousBelowInkRight(state, i, rowTop),
              rowTop,
            });
      const shift = placement.left - fitted.margin;
      const span = { left: fitted.left + shift, right: fitted.right + shift };
      const top =
        shift === 0
          ? placement.top
          : Math.max(placement.top, this.#belowTextRowTop(state, i, span));
      const clearTop = this.#clearOfPlacedBelow(top, height, span, [
        ...carried,
        ...placed,
      ]);
      placed.push({
        voiceKey,
        element: state.elements[i],
        label,
        margin: fitted.margin + shift,
        ...span,
        top: clearTop,
        bottom: clearTop + height,
      });
    }
    this.#placedBelowTexts = placed;
  }

  // The top (container Y) of the row below the stave a text over `span`
  // takes: clear of the stave, of every other entry's ink and of the curves
  // under it, and of the ink in later bars it runs on over. Its own entry's
  // ink is #ownBelowInk.
  #belowTextRowTop(
    state: VoiceRenderState,
    i: number,
    span: { left: number; right: number }
  ): number {
    let bottom =
      STAFF_Y_PADDING + STAFF_BOTTOM_LINE_Y - NOTE_HEAD_Y_OFFSET_CORRECTION;
    const consider = (y: number | null): void => {
      if (y !== null) {
        bottom = Math.max(bottom, y);
      }
    };
    for (const [otherKey, otherState] of this.#voiceRenderStates) {
      for (const j of otherState.noteXPositions.keys()) {
        if (otherState === state && j === i) {
          continue;
        }
        consider(this.#inkTopUnderLabel(otherKey, otherState, j, span, false));
      }
    }
    consider(this.#connectorTopUnderLabel(span, false));
    consider(this.#techniqueTextRunOn?.get(state.elements[i])?.inkY ?? null);
    return bottom + TECHNIQUE_TEXT_BELOW_GAP_PX;
  }

  // Entry i's own ink below the stave that a text at its head may end
  // before: its heads and ledger lines there, a down-stem with its beam or
  // tail, and the ties it starts. Null for a rest or with nothing below.
  #ownBelowInk(
    state: VoiceRenderState,
    i: number
  ): { left: number; bottom: number } | null {
    const element = state.elements[i];
    if (element.nodeName === MUSIC_REST_NODE) {
      return null;
    }
    const staffYs = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    const x = state.noteXPositions.get(i) ?? 0;
    const { headLeftX } = this.#voicePartGeometry(
      element as NoteElementType | ChordElementType,
      staffYs
    );
    const bottom = Math.max(
      ...[
        this.#entryInkY(state, i, false),
        this.#tieReachY(state, i, false),
      ].filter((y): y is number => y !== null)
    );
    const staffBottom =
      STAFF_Y_PADDING + STAFF_BOTTOM_LINE_Y - NOTE_HEAD_Y_OFFSET_CORRECTION;
    return bottom <= staffBottom
      ? null
      : {
          left:
            x +
            headLeftX -
            ledgerLineOverhangPx(
              [...staffYs],
              state.stemDirections[i],
              entryScale(state.elements[i])
            ),
          bottom,
        };
  }

  // The right edge (container px) of the nearest earlier entry, in any voice,
  // whose ink reaches below `rowTop`; 0, the notes area's start, with none.
  #previousBelowInkRight(
    state: VoiceRenderState,
    i: number,
    rowTop: number
  ): number {
    const x = state.noteXPositions.get(i) ?? 0;
    let right = 0;
    for (const other of this.#voiceRenderStates.values()) {
      for (const [j, otherX] of other.noteXPositions) {
        if (otherX >= x || (other === state && j === i)) {
          continue;
        }
        const element = other.elements[j];
        const inkBottom =
          element.nodeName === MUSIC_REST_NODE
            ? this.#restInkY(other, j, false)
            : this.#entryInkY(other, j, false);
        if (inkBottom === null || inkBottom <= rowTop) {
          continue;
        }
        right = Math.max(
          right,
          otherX +
            (element.nodeName === MUSIC_REST_NODE
              ? NOTE_SVG_WIDTH / 2 + REST_HALF_WIDTH_PX
              : this.#voicePartGeometry(
                  element as NoteElementType | ChordElementType,
                  getStaffYs(
                    element,
                    other.noteStaffYCoords,
                    other.chordStaffYCoords
                  )
                ).headRightX)
        );
      }
    }
    return right + TECHNIQUE_LABEL_GAP_PX;
  }

  // A text's top moved down past the placed texts it would overlap.
  #clearOfPlacedBelow(
    from: number,
    height: number,
    { left, right }: { left: number; right: number },
    placed: readonly PlacedAboveStaffRect[]
  ): number {
    let top = from;
    let moved = true;
    while (moved) {
      moved = false;
      for (const other of placed) {
        const overlapsAcross = other.left < right && left < other.right;
        const overlapsDown =
          top < other.bottom + TECHNIQUE_LABEL_GAP_PX &&
          top + height + TECHNIQUE_LABEL_GAP_PX > other.top;
        if (overlapsAcross && overlapsDown) {
          top = other.bottom + TECHNIQUE_LABEL_GAP_PX;
          moved = true;
        }
      }
    }
    return top;
  }

  // Where a technique text's margin stands: the head's left edge, the first
  // grace head's with grace notes, a rest's left edge, or a slide-in's left
  // end.
  #techniqueTextAnchorX(state: VoiceRenderState, i: number): number {
    const x = state.noteXPositions.get(i) ?? 0;
    if (state.elements[i].nodeName === MUSIC_REST_NODE) {
      return x + NOTE_SVG_WIDTH / 2 - REST_HALF_WIDTH_PX;
    }
    const slideIn = this.#slidesOf(state, i).find(
      ({ slide }) => slide.side === 'in'
    );
    if (slideIn !== undefined) {
      return this.#slideInX(state, i) - slideSizePx(slideIn.slide.style).width;
    }
    const graceHeadX = state.firstGraceHeadXPositions.get(i);
    return graceHeadX === undefined
      ? x + trillSignLeftX(state.stemDirections[i])
      : graceHeadX - GRACE_SCALE * NOTE_HEAD_RADIUS_PX;
  }

  // The margin of the next technique text on one side of this staff, in any
  // voice, or null.
  #nextTechniqueTextX(
    state: VoiceRenderState,
    i: number,
    above: boolean
  ): number | null {
    const anchorX = this.#techniqueTextAnchorX(state, i);
    let next: number | null = null;
    for (const other of this.#voiceRenderStates.values()) {
      other.elements.forEach((element, j) => {
        if (
          (other === state && j === i) ||
          techniqueTextOf(element) === null ||
          hasTechniqueTextBelow(element) === above
        ) {
          return;
        }
        const x = this.#techniqueTextAnchorX(other, j);
        if (x > anchorX && (next === null || x < next)) {
          next = x;
        }
      });
    }
    return next;
  }

  // A technique text's margin and extent: from its anchor, shifted left and
  // then wrapped to stay inside the row (see TechniqueTextRunOn), or the notes
  // area without a composition.
  #techniqueTextSpan(
    state: VoiceRenderState,
    i: number,
    unwrapped: TechniqueLabel,
    above: boolean
  ): { label: TechniqueLabel; margin: number; left: number; right: number } {
    const anchorX = this.#techniqueTextAnchorX(state, i);
    const runOn = this.#techniqueTextRunOn?.get(state.elements[i]);
    const fit = (label: TechniqueLabel) => {
      const width = techniqueLabelWidthPx(label);
      return {
        width,
        ...techniqueTextSpan({
          anchorX,
          width,
          minX: 0,
          rowRight: Math.max(
            this.#notesAreaEndX,
            runOn?.maxRight ?? this.#notesAreaEndX
          ),
          nextTextX: this.#nextTechniqueTextX(state, i, above),
          ownBarRight: this.#notesAreaEndX,
        }),
      };
    };
    let label = unwrapped;
    let span = fit(label);
    if (span.left + span.width > span.maxRight + 0.5) {
      label = wrapTechniqueLabel(label, span.maxRight - span.left);
      span = fit(label);
    }
    return {
      label,
      margin: span.left,
      left: span.left - techniqueLabelHangPx(label),
      right: span.left + span.width,
    };
  }

  // A label's baseline clear of its own entry and of the ink under it: other
  // voices' for a tremolo label, everything's for a longer glissando label.
  #techniqueLabelClearBaselineY(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number,
    label: TechniqueLabel,
    span: { left: number; right: number }
  ): number {
    let baseline = this.#techniqueLabelBaselineY(voiceKey, state, i);
    const runOnInkY =
      label.kind === 'text'
        ? this.#techniqueTextRunOn?.get(state.elements[i])?.inkY ?? null
        : null;
    if (runOnInkY !== null) {
      baseline = Math.min(baseline, runOnInkY - TECHNIQUE_LABEL_GAP_PX);
    }
    for (const top of [
      this.#connectorTopUnderLabel(span),
      this.#signInkTopOver(span),
    ]) {
      if (top !== null) {
        baseline = Math.min(baseline, top - TECHNIQUE_LABEL_GAP_PX);
      }
    }
    for (const [otherKey, otherState] of this.#voiceRenderStates) {
      if (label.kind === 'tremolo' && otherKey === voiceKey) {
        continue;
      }
      for (const j of otherState.noteXPositions.keys()) {
        const inkTop =
          label.kind === 'tremolo'
            ? this.#entryOverlaps(otherState, j, span)
              ? this.#entryInkY(otherState, j, true) ??
                this.#restInkY(otherState, j, true)
              : null
            : this.#inkTopUnderLabel(otherKey, otherState, j, span);
        if (inkTop !== null) {
          baseline = Math.min(baseline, inkTop - TECHNIQUE_LABEL_GAP_PX);
        }
      }
    }
    return baseline;
  }

  // The top (container Y) of the slurs, ties and glissando lines under a
  // label's span (the bottom, for text below), or null with none. They are
  // drawn after the labels, so these
  // are where they are expected; a line to another staff isn't.
  #connectorTopUnderLabel(span: LabelSpan, above = true): number | null {
    const tops: number[] = [];
    const consider = (top: number | null): void => {
      if (top !== null) {
        tops.push(top);
      }
    };
    for (const state of this.#voiceRenderStates.values()) {
      for (const { startIndex, endIndex, y } of this.#slurReaches(
        state,
        above
      )) {
        const slurOf = (index: number): ConnectorRole | null =>
          (state.elements[index] as NoteOrChordElementType).slur ?? null;
        const openStart = slurOf(startIndex) !== 'start';
        const openEnd = slurOf(endIndex) !== 'end';
        consider(
          arcTopUnder(
            {
              from: {
                x: openStart ? 0 : this.#headCenterX(state, startIndex),
                y: this.#entryInkY(state, startIndex, above) ?? y,
              },
              to: {
                x: openEnd
                  ? this.#notesAreaEndX
                  : this.#headCenterX(state, endIndex),
                y: this.#entryInkY(state, endIndex, above) ?? y,
              },
              reachY: y,
              openStart,
              openEnd,
            },
            span,
            above
          )
        );
      }
      state.elements.forEach((element, i) => {
        const y = this.#tieReachY(state, i, above);
        if (y === null || !tiesOn((element as NoteOrChordElementType).tie)) {
          return;
        }
        const next = i + 1 < state.elements.length;
        consider(
          lineTopUnder(
            { x: this.#headCenterX(state, i), y },
            {
              x: next ? this.#headCenterX(state, i + 1) : this.#notesAreaEndX,
              y,
            },
            span
          )
        );
      });
    }
    for (const { from, to, shape, hint } of this.#glissandoLines()) {
      const amplitude = shape === 'wave' ? GLISSANDO_WAVE_AMPLITUDE_PX : 0;
      const lineTop = lineTopUnder(from, to, span, above);
      consider(
        lineTop === null ? null : lineTop + (above ? -amplitude : amplitude)
      );
      if (hint !== null && above) {
        const box = lineLabelBox(
          from,
          to,
          GLISSANDO_HINT_LABELS[hint],
          amplitude
        );
        consider(
          box.left <= span.right && box.right >= span.left ? box.top : null
        );
      }
    }
    return outermostOrNull(tops, above);
  }

  // How far (container Y) entry i's ties are expected to reach toward one side:
  // a voice's own ties keep to its side, others curve away from the stem, and a
  // chord's outward both ways. Null with none there.
  #tieReachY(
    state: VoiceRenderState,
    i: number,
    above: boolean
  ): number | null {
    const element = state.elements[i];
    if (
      element.nodeName === MUSIC_REST_NODE ||
      ((element as NoteOrChordElementType).tie ?? null) === null
    ) {
      return null;
    }
    const voiceSide = voiceSideOf(state);
    const stemTowardSide = state.stemDirections[i] === above;
    const reachesSide =
      voiceSide === null
        ? !stemTowardSide || isChordNodeName(element.nodeName)
        : (voiceSide === 'above') === above;
    // Ties stay at the heads, under any signs.
    const edge = stemTowardSide
      ? this.#outerHeadEdgeY(state, i, above)
      : this.#entryInkY(state, i, above, false);
    return !reachesSide || edge === null
      ? null
      : edge +
          (above ? -1 : 1) *
            (SLUR_NOTEHEAD_OFFSET_PX + TIE_REACH_PX - STAFF_Y_STEP);
  }

  // The outer edge (container Y) of entry i's outermost head toward one side.
  // Null for a rest.
  #outerHeadEdgeY(
    state: VoiceRenderState,
    i: number,
    above: boolean
  ): number | null {
    const headYs = getStaffYs(
      state.elements[i],
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    if (headYs.length === 0) {
      return null;
    }
    const headY = above ? Math.min(...headYs) : Math.max(...headYs);
    return containerYOfStaffY(headY) + (above ? -1 : 1) * STAFF_Y_STEP;
  }

  #headCenterX(state: VoiceRenderState, index: number): number {
    const x = state.noteXPositions.get(index) ?? 0;
    const element = state.elements[index];
    const shift = entryCenterShiftPx(element);
    if (
      element.nodeName !== MUSIC_REST_NODE &&
      resolveNoteheadGlyph(entryNotehead(element), element.duration) === 'whole'
    ) {
      return x + NOTE_SVG_WIDTH / 2 + shift;
    }
    return (
      x +
      (state.stemDirections[index]
        ? NOTE_HEAD_CX_STEM_UP_PX
        : NOTE_HEAD_CX_STEM_DOWN_PX) +
      shift
    );
  }

  // Where the glissando lines starting on this staff are expected, as far as
  // the end of the bar. One whose end is on another staff of the measure is
  // left out.
  #glissandoLines(): {
    from: LinePoint;
    to: LinePoint;
    shape: GlissandoShape;
    hint: GlissandoHint | null;
  }[] {
    const lines: {
      from: LinePoint;
      to: LinePoint;
      shape: GlissandoShape;
      hint: GlissandoHint | null;
    }[] = [];
    for (const state of this.#voiceRenderStates.values()) {
      state.elements.forEach((element, i) => {
        for (const start of this.#glissandoEnds(state, i, 'start')) {
          const endIndex = state.elements.findIndex(
            (_, j) =>
              j > i &&
              this.#glissandoEnds(state, j, 'end').some(({ source }) =>
                endsGlissando(source, start.source)
              )
          );
          const endHeads =
            endIndex < 0
              ? this.#glissandoEndStaffYs(element, start.source)
              : this.#glissandoEnds(state, endIndex, 'end')
                  .filter(({ source }) => endsGlissando(source, start.source))
                  .flatMap(({ headYs }) => headYs);
          if (endHeads.length === 0) {
            continue;
          }
          const rises = Math.min(...endHeads) < Math.min(...start.headYs);
          lines.push({
            from: {
              x: this.#headCenterX(state, i) + entryHeadHalfWidthPx(element),
              y: rises ? Math.min(...start.headYs) : Math.max(...start.headYs),
            },
            to: {
              x:
                endIndex < 0
                  ? this.#notesAreaEndX
                  : this.#headCenterX(state, endIndex) -
                    entryHeadHalfWidthPx(state.elements[endIndex]),
              y: rises ? Math.max(...endHeads) : Math.min(...endHeads),
            },
            shape: start.source.glissandoShape,
            hint: start.source.glissandoHint,
          });
        }
      });
    }
    return lines;
  }

  // An entry's glissando starts or ends and the heads (container Y) each may
  // use: the chord's, or one tone's.
  #glissandoEnds(
    state: VoiceRenderState,
    index: number,
    role: ConnectorRole
  ): { source: NoteOrChordElementType; headYs: number[] }[] {
    const element = state.elements[index];
    if (
      element.nodeName === MUSIC_REST_NODE ||
      !hasGlissandoRole(element, role)
    ) {
      return [];
    }
    const headYs = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    ).map(containerYOfStaffY);
    const noteOrChord = element as NoteOrChordElementType;
    if (noteOrChord.glissando === role) {
      return [{ source: noteOrChord, headYs }];
    }
    return Array.from(element.children).flatMap((tone, i) =>
      (tone as NoteElementType).glissando === role && headYs[i] !== undefined
        ? [{ source: tone as NoteElementType, headYs: [headYs[i]] }]
        : []
    );
  }

  // The heads (container Y) a glissando carrying on past the bar ends at: the
  // next matching end on the same staff of a later measure.
  #glissandoEndStaffYs(
    element: Element,
    start: NoteOrChordElementType
  ): number[] {
    const measure = element.closest(MUSIC_MEASURE);
    const stavesOf = (parent: Element): Element[] =>
      Array.from(parent.querySelectorAll(STAFF_TAGS));
    const ordinal =
      measure === null
        ? -1
        : stavesOf(measure).indexOf(this as unknown as Element);
    if (measure === null || ordinal < 0) {
      return [];
    }
    for (
      let later = measure.nextElementSibling;
      later !== null;
      later = later.nextElementSibling
    ) {
      const ends = Array.from(
        stavesOf(later)[ordinal]?.querySelectorAll('[glissando="end"]') ?? []
      ) as NoteOrChordElementType[];
      const end = ends.find((candidate) => endsGlissando(candidate, start));
      if (end !== undefined) {
        const staffYs = isChordNodeName(end.nodeName)
          ? (end as ChordElementType).staffYCoordinates ?? []
          : [(end as NoteElementType).staffY];
        return staffYs
          .filter((staffY): staffY is number => typeof staffY === 'number')
          .map(containerYOfStaffY);
      }
    }
    return [];
  }

  // The top (container Y) of entry j's rest; null for a note, or where the
  // rest is hidden.
  #restInkY(state: VoiceRenderState, j: number, above: boolean): number | null {
    const element = state.elements[j];
    return element.nodeName !== MUSIC_REST_NODE ||
      element.hasAttribute('hidden') ||
      element.style.visibility === 'hidden' ||
      element.style.display === 'none'
      ? null
      : parseFloat(element.style.top || '0') +
          (above ? restInkTopPx : restInkBottomPx)(element.duration);
  }

  #entryOverlaps(
    state: VoiceRenderState,
    index: number,
    { left, right }: { left: number; right: number }
  ): boolean {
    const x = state.noteXPositions.get(index) ?? 0;
    return x <= right && x + NOTE_SVG_WIDTH >= left;
  }

  // The top (container Y) of what entry j draws under a label's span, or the
  // bottom for text below: its note, decorations, accidentals, grace notes
  // and bend. Null with nothing there.
  #inkTopUnderLabel(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    j: number,
    span: { left: number; right: number },
    above = true,
    tupletsOnly = false
  ): number | null {
    const tops: number[] = [];
    const consider = (
      ink: { left: number; right: number } | null,
      top: number | null
    ): void => {
      if (
        ink !== null &&
        top !== null &&
        ink.left <= span.right &&
        ink.right >= span.left
      ) {
        tops.push(top);
      }
    };
    const x = state.noteXPositions.get(j) ?? 0;
    const element = state.elements[j];
    if (element.nodeName === MUSIC_REST_NODE) {
      consider(
        {
          left: x + NOTE_SVG_WIDTH / 2 - REST_HALF_WIDTH_PX,
          right: x + NOTE_SVG_WIDTH / 2 + REST_HALF_WIDTH_PX,
        },
        this.#restInkY(state, j, above)
      );
      return outermostOrNull(tops, above);
    }
    const { headLeftX, headRightX } = this.#voicePartGeometry(
      element as NoteElementType | ChordElementType,
      getStaffYs(element, state.noteStaffYCoords, state.chordStaffYCoords)
    );
    const heads = { left: x + headLeftX, right: x + headRightX };
    consider(heads, this.#entryInkY(state, j, above));
    consider(
      heads,
      above
        ? this.#aboveStaffDecorationTopY(voiceKey, state, j, tupletsOnly)
        : this.#belowTupletBottomY(state, j)
    );
    const column = this.#accidentalColumn(state, j);
    for (const { accidental, headCenterY } of this.#shownAccidentals(
      state,
      j
    )) {
      const extent = accidentalVerticalExtent(accidental);
      consider(
        column,
        above ? headCenterY - extent.above : headCenterY + extent.below
      );
    }
    const graceRight = x + this.#graceShiftX(state, j);
    consider(
      {
        left: graceRight - this.#entryLeftwardExtent(element),
        right: graceRight,
      },
      this.#graceInkY(state, j, above)
    );
    const slideInk = this.#slideInk.get(element) ?? null;
    if (slideInk !== null) {
      consider(slideInk, above ? slideInk.top : slideInk.bottom);
    }
    const bendInk = this.#bendInk.get(element) ?? null;
    if (bendInk !== null && bendInk.contours.length > 0) {
      for (const segments of bendInk.contours) {
        consider(bendInk, contourTopUnder(segments, span, above));
      }
    } else if (above) {
      consider(bendInk, bendInk?.top ?? null);
    }
    return outermostOrNull(tops, above);
  }

  // The bottom (container Y) of a tuplet bracket below the stave over entry
  // i, or null.
  #belowTupletBottomY(state: VoiceRenderState, i: number): number | null {
    let bottom: number | null = null;
    for (const group of state.tupletGroups) {
      if (
        group.indices.includes(i) &&
        !this.#isTupletSuppressed(group) &&
        !this.#tupletBracketAbove(state, group)
      ) {
        const y = this.#tupletGroupExtremeY(state, group, false);
        bottom = bottom === null ? y : Math.max(bottom, y);
      }
    }
    return bottom;
  }

  // How far (px) right of the room reserved for them an entry's grace notes
  // stand: a chord with no accidental draws its own against its heads.
  #graceShiftX(state: VoiceRenderState, index: number): number {
    const element = state.elements[index];
    if (
      !isChordNodeName(element.nodeName) ||
      elementHasShownAccidental(element as ChordElementType)
    ) {
      return 0;
    }
    return this.#voicePartGeometry(
      element as ChordElementType,
      getStaffYs(element, state.noteStaffYCoords, state.chordStaffYCoords)
    ).headLeftX;
  }

  // The top (container Y) of entry `index`'s leading grace notes, or null with
  // none.
  #graceInkY(
    state: VoiceRenderState,
    index: number,
    above: boolean
  ): number | null {
    const element = state.elements[index] as NoteElementType | ChordElementType;
    const { grace } = element;
    const [headStaffY] = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    const reference = isNoteNodeName(element.nodeName)
      ? {
          value: (element as NoteElementType).note,
          octave: (element as NoteElementType).octave,
        }
      : (element as ChordElementType).notes[0];
    if (grace === null || headStaffY === undefined || reference === undefined) {
      return null;
    }
    const descriptors = buildGraceNoteDescriptors(
      grace,
      element.graceOctave ?? [],
      reference.value[0] as NoteLetter,
      reference.octave ?? 4
    );
    applyResolvedGraceAccidentals(
      descriptors,
      element.resolvedGraceAccidentals
    );
    if (isUnpitchedNote(element)) {
      flattenUnpitchedGraces(descriptors);
    }
    const ratio = entryScale(element);
    return above
      ? graceInkTopY(
          descriptors,
          element.graceDuration,
          containerYOfStaffY(headStaffY),
          ratio
        )
      : graceHeadsBottomY(descriptors, containerYOfStaffY(headStaffY), ratio);
  }

  // A label's baseline moved up past the placed labels it would overlap.
  #clearOfPlaced(
    from: number,
    height: number,
    { left, right }: { left: number; right: number },
    placed: readonly PlacedAboveStaffRect[]
  ): number {
    let baseline = from;
    let moved = true;
    while (moved) {
      moved = false;
      for (const other of placed) {
        const overlapsAcross = other.left < right && left < other.right;
        const overlapsDown =
          baseline - height < other.bottom + TECHNIQUE_LABEL_GAP_PX &&
          baseline + TECHNIQUE_LABEL_GAP_PX > other.top;
        if (overlapsAcross && overlapsDown) {
          baseline = other.top - TECHNIQUE_LABEL_GAP_PX;
          moved = true;
        }
      }
    }
    return baseline;
  }

  // An entry's slides, each at the head it leaves or enters (container Y):
  // a chord's own slide into its lowest head from below or its highest from
  // above, and out of its highest upward or its lowest downward; a slotted
  // tone's own at that tone.
  #slidesOf(
    state: VoiceRenderState,
    index: number
  ): { slide: Slide; y: number }[] {
    const element = state.elements[index];
    if (
      !isNoteNodeName(element.nodeName) &&
      !isChordNodeName(element.nodeName)
    ) {
      return [];
    }
    const entry = element as NoteElementType | ChordElementType;
    const ys = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    ).map(containerYOfStaffY);
    if (ys.length === 0) {
      return [];
    }
    const own = (entry.drawnSlides ?? []).map((slide) => ({
      slide,
      y:
        (slide.side === 'in') === (slide.direction === 'up')
          ? Math.max(...ys)
          : Math.min(...ys),
    }));
    const tones = isChordNodeName(element.nodeName)
      ? (entry as ChordElementType).toneSlides.flatMap((slides, tone) =>
          ys[tone] === undefined
            ? []
            : slides.map((slide) => ({ slide, y: ys[tone] }))
        )
      : [];
    return [...own, ...tones];
  }

  // Room (px) left of an entry's other ink for its slide-in.
  #slideInReserve(element: NoteElementType | ChordElementType): number {
    const slides = [
      ...(element.drawnSlides ?? []),
      ...(isChordNodeName(element.nodeName)
        ? (element as ChordElementType).toneSlides.flat()
        : []),
    ].filter(({ side }) => side === 'in');
    return Math.max(
      0,
      ...slides.map(({ direction, style }) => slideReservePx(direction, style))
    );
  }

  // Where a slide-in meets entry `index` (container px): a gap before its
  // ink other than the slide.
  #slideInX(state: VoiceRenderState, index: number): number {
    return (
      (state.noteXPositions.get(index) ?? 0) +
      this.#entryInkLeft(state, index, false) -
      SLIDE_INK_GAP_PX
    );
  }

  // Where a slide-out leaves entry `index` (px from its left edge): a gap
  // after its heads, dots and an up-stem tail.
  #slideOutStart(state: VoiceRenderState, index: number): number {
    const { inkRight, tail } = this.#bendStart(state, index);
    return Math.max(inkRight, tail?.right ?? -Infinity) + SLIDE_INK_GAP_PX;
  }

  // Room (px) past an entry's SVG box and ink for its slide-out at its
  // shortest, less the blank beside the next head; given more, it runs on to
  // its full length.
  #slideOutReserve(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    index: number
  ): number {
    const slides = this.#slidesOf(state, index).filter(
      ({ slide }) => slide.side === 'out'
    );
    if (slides.length === 0) {
      return 0;
    }
    const next: NoteChordOrRestElementType | undefined =
      state.elements[index + 1];
    const blankBefore =
      next === undefined ||
      this.#markerInBeats(
        state.beatOffsets[index],
        state.beatOffsets[index + 1]
      )
        ? 0
        : Math.max(0, this.#entryInkLeft(state, index + 1));
    return Math.max(
      0,
      this.#slideOutStart(state, index) +
        SLIDE_MIN_FRACTION *
          Math.max(
            ...slides.map(({ slide }) => slideSizePx(slide.style).width)
          ) +
        SLIDE_NEXT_GAP_PX -
        blankBefore -
        NOTE_SVG_WIDTH -
        this.#rightwardInkFootprint(voiceKey, state, index)
    );
  }

  // Each slide-in ends before its entry's other ink; each slide-out runs from
  // after its heads, shortened to stop short of what comes next, and dropped
  // where that leaves too little of it.
  #renderSlides(remainingWidth: number): void {
    this.#slideInk.clear();
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const container = this.#containerFor(
        this.#slideContainers,
        voiceKey,
        'slides-container'
      );
      this.#sizeVoiceContainer(container, remainingWidth);
      container.innerHTML = '';
      for (let i = 0; i < state.elements.length; i++) {
        const slides = this.#slidesOf(state, i);
        if (slides.length === 0) {
          continue;
        }
        const element = state.elements[i];
        const x = state.noteXPositions.get(i) ?? 0;
        const boxes: InkRect[] = [];
        let bottom = -Infinity;
        for (const { slide, y } of slides) {
          let at: number;
          let fraction = 1;
          if (slide.side === 'in') {
            at = this.#slideInX(state, i);
          } else {
            at = x + this.#slideOutStart(state, i);
            const { height } = slideSizePx(slide.style);
            const limit = this.#bendLimit(voiceKey, state, i, [
              y,
              slide.direction === 'up' ? y - height : y + height,
            ]);
            const room =
              limit.kind === 'length'
                ? limit.length
                : limit.left - SLIDE_NEXT_GAP_PX - at;
            const fits = slideOutFraction(room, slide.style);
            if (fits === null) {
              if (remainingWidth > 0 && !this.#warnedSlides.has(element)) {
                this.#warnedSlides.add(element);
                console.warn(
                  '[music-staff] no room for a slide-out before what comes next; it is not drawn',
                  element
                );
              }
              continue;
            }
            fraction = fits;
          }
          const path = createSlideSvg(slide, at, y, fraction);
          if (path === null) {
            continue;
          }
          container.appendChild(path);
          const { from, to } = slideGeometry({ ...slide, x: at, y, fraction });
          const half =
            slide.style === 'wavy' ? SLIDE_SAWTOOTH_HEIGHT_PX / 2 : 0;
          boxes.push({
            left: Math.min(from.x, to.x),
            right: Math.max(from.x, to.x),
            top: Math.min(from.y, to.y) - half,
          });
          bottom = Math.max(bottom, Math.max(from.y, to.y) + half);
        }
        if (boxes.length > 0) {
          this.#slideInk.set(element, {
            left: Math.min(...boxes.map(({ left }) => left)),
            right: Math.max(...boxes.map(({ right }) => right)),
            top: Math.min(...boxes.map(({ top }) => top)),
            bottom,
          });
        }
      }
    }
  }

  // Each bend runs from its note to just before the next entry, or before the
  // barline or clef change that comes first.
  #renderBends(remainingWidth: number): void {
    this.#bendInk.clear();
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const container = this.#containerFor(
        this.#bendContainers,
        voiceKey,
        'bends-container'
      );
      this.#sizeVoiceContainer(container, remainingWidth);
      container.innerHTML = '';
      for (let i = 0; i < state.elements.length; i++) {
        const heads = this.#bendsOf(state, i);
        if (heads.length === 0) {
          continue;
        }
        const x = state.noteXPositions.get(i) ?? 0;
        const { inkRight, tail } = this.#bendStart(state, i);
        const headYs = heads.map(({ y }) => y);
        const layout = layoutBends({
          heads,
          inkRight: Math.max(
            x + inkRight,
            this.#otherVoicesInkRight(voiceKey, state, i, headYs)
          ),
          tail: tail && { right: x + tail.right, bottomY: tail.bottomY },
          limit: this.#bendLimit(voiceKey, state, i, [
            ...headYs,
            ...heads.flatMap(({ y, bend: { target } }) =>
              target === null ? [] : [y - target.steps * STAFF_Y_STEP]
            ),
            ...spanOfYs(this.#contourYsOf(state, i)),
          ]),
          targetWidthPx: bendTargetWidthPx,
        });
        const element = state.elements[i] as NoteOrChordElementType;
        if (layout === null) {
          // An unlaid-out staff has no width yet.
          if (remainingWidth > 0 && !this.#warnedBends.has(element)) {
            this.#warnedBends.add(element);
            console.warn(
              '[staff] no room for a bend beside its note; it is not drawn'
            );
          }
          continue;
        }
        container.appendChild(createBendSvg(layout));
        const amplitude = ({ shape }: BendLine) =>
          shape === 'wave' ? GLISSANDO_WAVE_AMPLITUDE_PX : 0;
        this.#bendInk.set(element, {
          left: layout.lines[0].from.x,
          right: layout.rightX,
          top: Math.min(
            ...layout.lines.map(
              (line) =>
                Math.min(
                  line.from.y,
                  line.to.y,
                  ...(line.contour ?? []).map(({ y }) => y)
                ) - amplitude(line)
            ),
            this.#bendTargetReachY(state, i, true) ?? Infinity
          ),
          bottom: Math.max(
            ...layout.lines.map(
              (line) =>
                Math.max(
                  line.from.y,
                  line.to.y,
                  ...(line.contour ?? []).map(({ y }) => y)
                ) + amplitude(line)
            ),
            this.#bendTargetReachY(state, i, false) ?? -Infinity
          ),
          contours: layout.lines.flatMap(({ contour }) =>
            contour === null ? [] : [contourSegments(contour)]
          ),
        });
      }
    }
  }

  // An entry's dot rows (staff Y), empty with no dots.
  #augmentationDotRowYs(
    state: VoiceRenderState,
    index: number
  ): readonly number[] {
    const element = state.elements[index] as NoteElementType | ChordElementType;
    if (durationToDotCount[element.duration] === 0) {
      return [];
    }
    if (element.augmentationDotRows !== null) {
      return element.augmentationDotRows;
    }
    const staffYs = getStaffYs(
      element,
      state.noteStaffYCoords,
      state.chordStaffYCoords
    );
    return isNoteNodeName(element.nodeName)
      ? staffYs.map(resolveNoteDotStaffY)
      : resolveChordDotStaffYs(staffYs);
  }

  // Where a bend on entry i stops (container px), by what its own voice plays
  // next and any other voice's heads there level with it.
  #bendLimit(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number,
    bendYs: readonly number[]
  ): BendLimit {
    const next = this.#nextEntryAfter(voiceKey, state, i);
    const nextBeat =
      next === null
        ? Number.POSITIVE_INFINITY
        : next.state.beatOffsets[next.index];
    const marker = this.#markerInk.find(
      ({ beat }) =>
        beat > state.beatOffsets[i] + MARKER_BEAT_EPSILON &&
        beat <= nextBeat + MARKER_BEAT_EPSILON
    );
    if (marker !== undefined) {
      return {
        kind: marker.kind === 'barline' ? 'barline' : 'ink',
        left: marker.left,
      };
    }
    if (next === null) {
      return { kind: 'barline', left: this.#notesAreaEndX };
    }
    const lefts = [this.#entryInkLeftX(next.state, next.index)];
    for (const { otherState, j } of this.#otherVoiceEntriesBeside(
      voiceKey,
      nextBeat,
      bendYs
    )) {
      lefts.push(this.#entryInkLeftX(otherState, j));
    }
    return { kind: 'ink', left: Math.min(...lefts) };
  }

  #entryInkLeftX(state: VoiceRenderState, index: number): number {
    return (
      (state.noteXPositions.get(index) ?? 0) + this.#entryInkLeft(state, index)
    );
  }

  // Other voices' notes and chords on a beat with a head within a space of
  // one of `ys` (container Y).
  #otherVoiceEntriesBeside(
    voiceKey: VoiceKey,
    beat: number,
    ys: readonly number[]
  ): { otherState: VoiceRenderState; j: number; staffYs: number[] }[] {
    return [...this.#voiceRenderStates].flatMap(([otherKey, otherState]) =>
      otherKey === voiceKey
        ? []
        : otherState.elements.flatMap((element, j) => {
            const staffYs = getStaffYs(
              element,
              otherState.noteStaffYCoords,
              otherState.chordStaffYCoords
            );
            const beside =
              Math.abs(otherState.beatOffsets[j] - beat) <=
                MARKER_BEAT_EPSILON &&
              staffYs.some((staffY) =>
                ys.some(
                  (y) =>
                    Math.abs(y - containerYOfStaffY(staffY)) <=
                    STAFF_LINE_SPACING
                )
              );
            return beside ? [{ otherState, j, staffYs }] : [];
          })
    );
  }

  // The right edge (container px) of other voices' heads and dots beside
  // entry i's own heads, which its bend starts after too.
  #otherVoicesInkRight(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number,
    headYs: readonly number[]
  ): number {
    return Math.max(
      ...this.#otherVoiceEntriesBeside(
        voiceKey,
        state.beatOffsets[i],
        headYs
      ).map(({ otherState, j, staffYs }) => {
        const { headRightX, dotsRightEdgeX } = this.#voicePartGeometry(
          otherState.elements[j] as NoteElementType | ChordElementType,
          staffYs
        );
        return (
          (otherState.noteXPositions.get(j) ?? 0) +
          Math.max(headRightX, dotsRightEdgeX ?? -Infinity)
        );
      })
    );
  }

  // A breath mark sits above the stave in the gap after its entry, above
  // whatever is under it there in any voice, and above a label or mark placed
  // before it that it would overlap.
  #renderBreathMarks(
    remainingWidth: number,
    placed: PlacedAboveStaffRect[]
  ): void {
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const container = this.#containerFor(
        this.#breathMarkContainers,
        voiceKey,
        'breath-marks-container'
      );
      this.#sizeVoiceContainer(container, remainingWidth);
      container.innerHTML = '';
      for (let i = 0; i < state.elements.length; i++) {
        const kind = breathMarkOf(state.elements[i]);
        if (kind === null) {
          continue;
        }
        const centerX = this.#breathMarkCenterX(voiceKey, state, i);
        const halfWidth = breathMarkWidthPx(kind) / 2;
        const left = centerX - halfWidth;
        const right = centerX + halfWidth;
        let bottom = this.#breathMarkBottomY(voiceKey, state, i, {
          left,
          right,
        });
        for (const [otherKey, otherState] of this.#voiceRenderStates) {
          if (otherKey === voiceKey) {
            continue;
          }
          for (const [j, x] of otherState.noteXPositions) {
            if (x > right || x + NOTE_SVG_WIDTH < left) {
              continue;
            }
            const inkTop = this.#entryInkY(otherState, j, true);
            if (inkTop !== null) {
              bottom = Math.min(bottom, inkTop - BREATH_MARK_INK_GAP_PX);
            }
          }
        }
        const height = breathMarkHeightPx(kind);
        let moved = true;
        while (moved) {
          moved = false;
          for (const other of placed) {
            const overlapsAcross = other.left < right && left < other.right;
            const overlapsDown =
              bottom - height < other.bottom + BREATH_MARK_INK_GAP_PX &&
              bottom + BREATH_MARK_INK_GAP_PX > other.top;
            if (overlapsAcross && overlapsDown) {
              bottom = other.top - BREATH_MARK_INK_GAP_PX;
              moved = true;
            }
          }
        }
        placed.push({ left, right, top: bottom - height, bottom });
        container.appendChild(createBreathMarkSvg(kind, centerX, bottom));
      }
    }
  }

  // Centre x (container) of entry i's breath mark: midway between its right
  // ink edge and the next entry's left edge in its voice, or the end of the
  // notes area.
  #breathMarkCenterX(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number
  ): number {
    const x = state.noteXPositions.get(i) ?? 0;
    const next = this.#nextEntryAfter(voiceKey, state, i);
    return breathMarkCenterX({
      noteRightX:
        x + NOTE_SVG_WIDTH + this.#rightwardInkFootprint(voiceKey, state, i),
      nextLeftX:
        next === null
          ? this.#notesAreaEndX
          : (next.state.noteXPositions.get(next.index) ?? 0) -
            this.#entryLeftwardExtent(next.state.elements[next.index]),
    });
  }

  // A marking's centre moved left so its `dynamic-text` ends by the row's
  // end (the notes area's without a composition), but not past the notes
  // area's start.
  #dynamicCenterClearOfRowEnd(
    centerX: number,
    marking: DynamicMarking,
    bracketed: boolean,
    text: string | null
  ): number {
    if (text === null) {
      return centerX;
    }
    const halfWidth = dynamicTextHalfWidth(marking, bracketed);
    const limit = Math.max(
      this.#notesAreaEndX,
      this.#rowRightX ?? this.#notesAreaEndX
    );
    const overflow = centerX + halfWidth + dynamicTextTrailingPx(text) - limit;
    return overflow > 0
      ? Math.max(Math.min(centerX, halfWidth), centerX - overflow)
      : centerX;
  }

  // Swells this staff draws, each with the last entry of its chain. One
  // whose chain runs on past the bar inside a composition is the
  // composition's, as is one an earlier bar's swell covers.
  #staffSwells(state: VoiceRenderState): SwellOwner[] {
    return resolveSwellOwners(state.elements).owners.filter(
      (owner) =>
        !this.#swellCarriesOn(state, owner.lastIndex) &&
        !this.#swellContinuations.covered.has(state.elements[owner.index])
    );
  }

  #swellCarriesOn(state: VoiceRenderState, lastIndex: number): boolean {
    return (
      this.closest(MUSIC_COMPOSITION) !== null &&
      lastIndex === state.elements.length - 1 &&
      tiesOn((state.elements[lastIndex] as NoteOrChordElementType).tie ?? null)
    );
  }

  // Each `dynamic-end` this staff draws, at the entry whose span it ends: its
  // own, its swell's chain's last, or one the composition hands over.
  #dynamicEndsOf(state: VoiceRenderState): {
    at: number;
    marking: DynamicMarking;
    owner: NoteOrChordElementType;
  }[] {
    const ends: {
      at: number;
      marking: DynamicMarking;
      owner: NoteOrChordElementType;
    }[] = [];
    const { owners } = resolveSwellOwners(state.elements);
    state.elements.forEach((element, index) => {
      if (element.nodeName === MUSIC_REST_NODE) {
        return;
      }
      const noteOrChord = element as NoteOrChordElementType;
      const inherited = this.#swellContinuations.dynamicEnds.get(element);
      if (inherited !== undefined) {
        ends.push({ at: index, marking: inherited, owner: noteOrChord });
      }
      const marking = noteOrChord.dynamicEnd ?? null;
      if (marking === null) {
        return;
      }
      const owner = owners.find((candidate) => candidate.index === index);
      const at = owner?.lastIndex ?? index;
      if (owner !== undefined && this.#swellCarriesOn(state, at)) {
        return;
      }
      ends.push({ at, marking, owner: noteOrChord });
    });
    return ends;
  }

  #beatLength(state: VoiceRenderState, i: number): number {
    return i + 1 < state.beatOffsets.length
      ? state.beatOffsets[i + 1] - state.beatOffsets[i]
      : durationContribution(
          state.elements[i],
          i,
          state.tupletsByIndex,
          new Set(),
          state.tremoloScaleByIndex
        );
  }

  // An entry's own dynamic as a hairpin endpoint, centred under its head.
  #ownDynamicText(
    element: NoteOrChordElementType,
    x: number
  ): HairpinEndpointText | null {
    return element.dynamic === null
      ? null
      : {
          marking: element.dynamic,
          bracketed: element.dynamicReminder,
          text: element.dynamicText ?? null,
          centerX: x + NOTE_SVG_WIDTH / 2 + entryCenterShiftPx(element),
        };
  }

  // Where a swell over a chain ending at `lastIndex` stops: `rawEndX` before
  // the next entry's ink (or the end of the notes area), `endX` also short of
  // the chain's `dynamic-end`, else the next entry's dynamic.
  #swellEnd(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    owner: SwellOwner
  ): {
    rawEndX: number;
    endX: number;
    dynamicEnd: HairpinEndpointText | null;
  } {
    const { lastIndex } = owner;
    const next = this.#nextEntryAfter(voiceKey, state, lastIndex);
    const nextElement = next === null ? null : next.state.elements[next.index];
    const nextX =
      next === null ? null : next.state.noteXPositions.get(next.index) ?? 0;
    const rawEndX =
      nextElement === null || nextX === null
        ? this.#notesAreaEndX - HAIRPIN_DYNAMIC_GAP_PX
        : nextX -
          this.#entryLeftwardExtent(nextElement) -
          HAIRPIN_DYNAMIC_GAP_PX;
    const marking =
      this.#dynamicEndsOf(state).find((end) => end.at === lastIndex)?.marking ??
      null;
    const dynamicEnd =
      marking === null
        ? null
        : {
            marking,
            centerX: this.#dynamicEndCenterX(
              voiceKey,
              state,
              lastIndex,
              marking
            ),
          };
    const nextDynamic =
      nextElement === null ||
      nextX === null ||
      nextElement.nodeName === MUSIC_REST_NODE
        ? null
        : this.#ownDynamicText(nextElement as NoteOrChordElementType, nextX);
    return {
      rawEndX,
      endX: hairpinEndClearOf(rawEndX, dynamicEnd ?? nextDynamic),
      dynamicEnd,
    };
  }

  // Where the middle beat of a swell's chain is drawn.
  #swellMidX(
    state: VoiceRenderState,
    owner: SwellOwner,
    rawEndX: number
  ): number {
    const xOf = (k: number) => state.noteXPositions.get(k) ?? 0;
    const pieces = [];
    for (let k = owner.index; k <= owner.lastIndex; k++) {
      pieces.push({
        row: 0,
        startBeat: state.beatOffsets[k],
        endBeat: state.beatOffsets[k] + this.#beatLength(state, k),
        startX: xOf(k),
        endX: k < owner.lastIndex ? xOf(k + 1) : rawEndX,
      });
    }
    return swellMidpoint(pieces).x;
  }

  #swellSegments(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    owner: SwellOwner,
    centerY: number
  ): HairpinSegment[] | null {
    const element = state.elements[owner.index] as NoteOrChordElementType;
    if (element.swell === null) {
      return null;
    }
    const x = state.noteXPositions.get(owner.index) ?? 0;
    const end = this.#swellEnd(voiceKey, state, owner);
    const midX = this.#swellMidX(state, owner, end.rawEndX);
    return resolveSwellRow({
      shape: element.swell,
      rawStartX: x,
      endX: end.endX,
      midX,
      centerY,
      startText: this.#ownDynamicText(element, x),
      minGap: swellGapForPhonemes(
        midX,
        (this.#placedPhonemes.get(voiceKey)?.phonemes ?? []).map(
          ({ centerX, width }) => ({
            left: centerX - width / 2,
            right: centerX + width / 2,
          })
        )
      ),
    });
  }

  // A `dynamic-end` at the end of entry `at`'s span, clear of the next
  // entry's ink and own dynamic, or of the barline.
  #dynamicEndCenterX(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    at: number,
    marking: DynamicMarking
  ): number {
    const element = state.elements[at];
    const next = this.#nextEntryAfter(voiceKey, state, at);
    const nextElement = next === null ? null : next.state.elements[next.index];
    const nextX =
      next === null ? null : next.state.noteXPositions.get(next.index) ?? 0;
    const nextDynamic =
      nextElement === null ||
      nextX === null ||
      nextElement.nodeName === MUSIC_REST_NODE
        ? null
        : this.#ownDynamicText(nextElement as NoteOrChordElementType, nextX);
    return dynamicEndCenterX({
      marking,
      nextInkLeftX:
        nextElement === null || nextX === null
          ? null
          : nextX - this.#entryLeftwardExtent(nextElement),
      nextDynamicLeftX:
        nextDynamic === null
          ? null
          : nextDynamic.centerX -
            dynamicTextHalfWidth(nextDynamic.marking, nextDynamic.bracketed),
      barlineX: this.#notesAreaEndX,
      minCenterX:
        (state.noteXPositions.get(at) ?? 0) +
        NOTE_SVG_WIDTH / 2 +
        entryCenterShiftPx(element),
    });
  }

  // The entry after entry i, where a breath mark or swell on i stops: the
  // earliest later beat in
  // its own voice or the combined-voices track (where its own next note may
  // have moved), or in any track for a combined chord. Null at the end of
  // the bar.
  #nextEntryAfter(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number
  ): { state: VoiceRenderState; index: number } | null {
    const beat = state.beatOffsets[i];
    let next: { state: VoiceRenderState; index: number; beat: number } | null =
      null;
    for (const [otherKey, otherState] of this.#voiceRenderStates) {
      const candidateTrack =
        otherKey === voiceKey ||
        otherKey === 'combined' ||
        (voiceKey === 'combined' && otherKey !== 'shared-rest');
      if (!candidateTrack) {
        continue;
      }
      otherState.beatOffsets.forEach((otherBeat, index) => {
        if (otherBeat > beat && (next === null || otherBeat < next.beat)) {
          next = { state: otherState, index, beat: otherBeat };
        }
      });
    }
    return next;
  }

  // Bottom (container Y) of entry i's breath mark before it clears other
  // voices and placed labels: above the stave, a beam across the gap, what is
  // drawn over the entry, and either neighbour's ink inside `xRange` (both,
  // with no x yet, as the budget estimates it). With no x, the entry's own
  // label counts too.
  #breathMarkBottomY(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number,
    xRange: { left: number; right: number } | null
  ): number {
    const next = this.#nextEntryAfter(voiceKey, state, i);
    const inkTopYs: (number | null)[] = [];
    const neighbours = [{ state, index: i }, ...(next === null ? [] : [next])];
    for (const neighbour of neighbours) {
      const x = neighbour.state.noteXPositions.get(neighbour.index) ?? 0;
      if (
        xRange === null ||
        (x <= xRange.right && x + NOTE_SVG_WIDTH >= xRange.left)
      ) {
        inkTopYs.push(this.#entryInkY(neighbour.state, neighbour.index, true));
      }
    }
    // A beam across the gap joins two entries of one track.
    if (
      next !== null &&
      next.state === state &&
      state.stemDirections[i] &&
      state.stemDirections[next.index]
    ) {
      const startEdge = state.beamRenderer?.beamStackEdgeYForIndex(i, true);
      const endEdge = state.beamRenderer?.beamStackEdgeYForIndex(
        next.index,
        true
      );
      if (
        startEdge !== null &&
        startEdge !== undefined &&
        endEdge !== null &&
        endEdge !== undefined
      ) {
        inkTopYs.push(Math.min(startEdge, endEdge));
      }
    }
    inkTopYs.push(this.#aboveStaffDecorationTopY(voiceKey, state, i));
    const entryX = state.noteXPositions.get(i) ?? 0;
    inkTopYs.push(
      this.#signInkTopOver(
        xRange ?? { left: entryX, right: entryX + NOTE_SVG_WIDTH }
      )
    );
    if (xRange === null && techniqueLabelsOf(state.elements[i]).length > 0) {
      inkTopYs.push(this.#techniqueLabelTopY(voiceKey));
    }
    return breathMarkBottomY({
      staffTopLineY:
        STAFF_Y_PADDING + STAFF_TOP_LINE_Y - NOTE_HEAD_Y_OFFSET_CORRECTION,
      inkTopYs,
    });
  }

  // Topmost Y (container) any of this voice's breath marks reaches before
  // stacking, allowing one more row for each other voice with marks or
  // labels. Null without marks.
  #breathMarkTopY(voiceKey: VoiceKey, state: VoiceRenderState): number | null {
    let top: number | null = null;
    for (let i = 0; i < state.elements.length; i++) {
      const kind = breathMarkOf(state.elements[i]);
      if (kind === null) {
        continue;
      }
      const markTop =
        this.#breathMarkBottomY(voiceKey, state, i, null) -
        breathMarkHeightPx(kind);
      top = top === null ? markTop : Math.min(top, markTop);
    }
    if (top === null) {
      return null;
    }
    // A label of any entry or voice may reach over the mark.
    for (const { top: labelTop } of this.#placedTechniqueLabels) {
      top = Math.min(
        top,
        labelTop - BREATH_MARK_INK_GAP_PX - breathMarkHeightPx('tick')
      );
    }
    const otherRows = [...this.#voiceRenderStates].filter(
      ([otherKey, otherState]) =>
        otherKey !== voiceKey &&
        otherState.elements.some((element) => breathMarkOf(element) !== null)
    ).length;
    return (
      top -
      otherRows *
        (breathMarkHeightPx('tick') +
          BREATH_MARK_INK_GAP_PX +
          TECHNIQUE_LABEL_FONT_SIZE_PX)
    );
  }

  // Baseline (container Y) of entry i's first label, before it moves past
  // other labels or other ink: a gap above the stave, the entry's own ink,
  // a tuplet bracket over it, a trill sign or line over it, and this voice's
  // above-staff dynamics row.
  #techniqueLabelBaselineY(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number
  ): number {
    let top =
      STAFF_Y_PADDING + STAFF_TOP_LINE_Y - NOTE_HEAD_Y_OFFSET_CORRECTION;
    for (const y of [
      this.#entryInkY(state, i, true),
      this.#aboveStaffDecorationTopY(voiceKey, state, i),
    ]) {
      if (y !== null) {
        top = Math.min(top, y);
      }
    }
    return top - TECHNIQUE_LABEL_GAP_PX;
  }

  // Topmost Y (container) of what is drawn above the stave over entry i: a
  // tuplet bracket over it, a trill sign or line over it, and this voice's
  // above-staff dynamics row (the bracket alone with `tupletsOnly`). Null with
  // none.
  #aboveStaffDecorationTopY(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    i: number,
    tupletsOnly = false
  ): number | null {
    let top: number | null = null;
    const consider = (y: number | null): void => {
      if (y !== null) {
        top = top === null ? y : Math.min(top, y);
      }
    };
    for (const group of state.tupletGroups) {
      if (
        group.indices.includes(i) &&
        !this.#isTupletSuppressed(group) &&
        this.#tupletBracketAbove(state, group)
      ) {
        consider(this.#tupletGroupExtremeY(state, group, true));
      }
    }
    if (tupletsOnly) {
      return top;
    }
    for (const span of resolveTrillSpans(state.elements)) {
      const covers =
        i >= span.startIndex &&
        (span.hasLine
          ? span.endBeforeIndex === null || i < span.endBeforeIndex
          : i <= span.lastTiedIndex);
      if (covers) {
        const start = state.elements[span.startIndex] as
          | NoteElementType
          | ChordElementType;
        consider(
          TRILL_ABOVE_STAFF_BOTTOM_Y -
            TRILL_SIGN_HEIGHT_PX -
            (start.trillSignExtraLift ?? 0)
        );
      }
    }
    if (this.#dynamicsSidesInUse(voiceKey, state).has('above')) {
      consider(
        this.#dynamicsBaselineForSide(voiceKey, state, 'above') -
          DYNAMICS_FONT_SIZE
      );
    }
    return top;
  }

  // Places every note's or chord's marks: the stack above (signs, the stress
  // marks outside them, a diagram above, the fingering reference) over its own
  // ink and the stave, and a diagram below under them; then lines up the
  // stacks of neighbouring entries in a voice. A short slur at the heads lifts
  // its notes' stacks over it, and a fermata goes over the stack and every
  // slur there. Slurs are drawn later by whichever level owns them, so their
  // anchors and arcs are predicted here with the same rules.
  #layoutMarks(): void {
    this.#markTopYs.clear();
    this.#markBottomYs.clear();
    this.#signBlocks.clear();
    const placed = new Set<NoteElementType | ChordElementType>();
    const staffTopLineY = containerYOfStaffY(STAFF_TOP_LINE_Y);
    const staffBottomLineY = containerYOfStaffY(STAFF_BOTTOM_LINE_Y);
    for (const state of this.#voiceRenderStates.values()) {
      const lifts: number[] = [];
      const marksOf = state.elements.map((element) =>
        isNoteNodeName(element.nodeName) || isChordNodeName(element.nodeName)
          ? (element as NoteElementType | ChordElementType).marks
          : null
      );
      const splits = state.elements.map((_, i) =>
        marksOf[i] === null ? null : this.#articulationSplit(state, i)
      );
      const heightsOf = state.elements.map((element, i): number[] => {
        const marks = marksOf[i];
        const split = splits[i];
        return marks === null || split === null
          ? []
          : aboveMarkHeightsPx(
              marks,
              outsideArticulationHeightPx({
                split,
                scale: entryScale(element),
                unitPx: NOTE_SCALE,
              })
            );
      });
      const placements = state.elements.map((element, i): number | null => {
        const inkTopY = this.#entryInkY(state, i, true, false);
        const split = splits[i];
        if (split === null || inkTopY === null || heightsOf[i].length === 0) {
          return null;
        }
        const noteOrChord = element as NoteElementType | ChordElementType;
        const headCenterY = this.#headCenterYAbove(state, i) ?? inkTopY;
        const scale = entryScale(element);
        const { articulation, stress } = split.inside;
        const articulationAbove =
          !state.stemDirections[i] &&
          noteOrChord.articulationStemAnchorBeamLevels === null &&
          (articulation !== null || stress !== null);
        const placement = aboveStackPlacement({
          inkTopY,
          articulation: articulationAbove
            ? {
                topY:
                  headCenterY -
                  articulationStackDepth(articulation, stress, scale) *
                    NOTE_SCALE,
                bottomY:
                  headCenterY -
                  articulationStackNearDepth(articulation, stress, scale) *
                    NOTE_SCALE,
              }
            : null,
          staffTopLineY,
        });
        lifts[i] = placement.articulationLiftPx;
        return placement.bottomY;
      });
      const slurs = this.#predictedSlurs(state);
      const headAnchor = (i: number): CurvePoint =>
        this.#slurAnchorAtHeads(state, i, splits[i], lifts[i] ?? 0);
      const bottoms = placements.map((bottomY, i): number | null => {
        if (bottomY === null) {
          return null;
        }
        const halfWidth = this.#aboveStackHalfWidthPx(marksOf[i]);
        const centerX = this.#headCenterX(state, i);
        let clearY = bottomY;
        for (const slur of slurs) {
          if (
            !slur.atHeads ||
            slur.start === null ||
            slur.end === null ||
            (slur.start !== i && slur.end !== i)
          ) {
            continue;
          }
          const reach = curveReachAcross(
            headAnchor(slur.start),
            headAnchor(slur.end),
            'above',
            DEFAULT_BULGE_HEIGHT,
            centerX - halfWidth,
            centerX + halfWidth
          );
          clearY = Math.min(
            clearY,
            reach - CURVE_MID_THICKNESS_PX / 2 - SIGN_GAP_PX
          );
        }
        return clearY;
      });
      const tops = state.elements.map((_, i): number | null => {
        const marks = marksOf[i];
        const inkBottomY = this.#entryInkY(state, i, false, false);
        return marks === null ||
          inkBottomY === null ||
          belowMarksHeightPx(marks) === 0
          ? null
          : belowStackTopY({ inkBottomY, staffBottomLineY });
      });
      const levelledBottoms = levelStackRows(
        bottoms,
        true,
        this.#signArrowPairs(state)
      );
      const levelledTops = levelStackRows(tops, false);
      const stackTops = levelledBottoms.map((bottomY, i) =>
        bottomY === null ? null : bottomY - stackHeightPx(heightsOf[i])
      );
      const fermataBottoms = state.elements.map((element, i) => {
        const split = splits[i];
        const stackTopY = stackTops[i];
        if (split === null || !split.fermata || stackTopY === null) {
          return null;
        }
        const halfWidth = FERMATA_HALF_WIDTH * NOTE_SCALE * entryScale(element);
        const centerX = this.#headCenterX(state, i);
        return fermataBottomY(
          stackTopY,
          this.#slurReachesOver(state, i, slurs, {
            headAnchor,
            stackTops,
            x0: centerX - halfWidth,
            x1: centerX + halfWidth,
          })
        );
      });
      state.elements.forEach((element, i) => {
        const marks = marksOf[i];
        const bottomY = levelledBottoms[i];
        const topY = levelledTops[i];
        if (marks === null || (bottomY === null && topY === null)) {
          return;
        }
        const noteOrChord = element as NoteElementType | ChordElementType;
        const fermataY = fermataBottoms[i];
        const block =
          bottomY === null
            ? null
            : signBlock(marks, this.#headCenterX(state, i), bottomY);
        if (block !== null) {
          this.#signBlocks.set(element, block);
        }
        noteOrChord.markPlacement = {
          aboveBottomY: bottomY === null ? null : staffYOfContainerY(bottomY),
          articulationLiftPx: lifts[i] ?? 0,
          belowTopY: topY === null ? null : staffYOfContainerY(topY),
          fermataBottomY:
            fermataY === null ? null : staffYOfContainerY(fermataY),
        };
        const stackTopY = stackTops[i];
        const split = splits[i];
        if (fermataY !== null && split !== null) {
          this.#markTopYs.set(
            element,
            fermataY -
              stackedFermataHeightPx({
                split,
                scale: entryScale(element),
                unitPx: NOTE_SCALE,
              })
          );
        } else if (stackTopY !== null) {
          this.#markTopYs.set(element, stackTopY);
        }
        if (topY !== null) {
          this.#markBottomYs.set(element, topY + belowMarksHeightPx(marks));
        }
        placed.add(noteOrChord);
      });
    }
    for (const element of this.#markedElements) {
      if (!placed.has(element)) {
        element.markPlacement = null;
      }
    }
    this.#markedElements = placed;
  }

  // Entry i's note or chord; null for a rest.
  #noteOrChordAt(
    state: VoiceRenderState,
    i: number
  ): NoteElementType | ChordElementType | null {
    const element = state.elements[i];
    return element !== undefined &&
      (isNoteNodeName(element.nodeName) || isChordNodeName(element.nodeName))
      ? (element as NoteElementType | ChordElementType)
      : null;
  }

  // The next note or chord after entry i in its voice, past rests; null at
  // the bar's end.
  #nextNoteOrChordIndex(state: VoiceRenderState, i: number): number | null {
    for (let j = i + 1; j < state.elements.length; j++) {
      if (this.#noteOrChordAt(state, j) !== null) {
        return j;
      }
    }
    return null;
  }

  // Entries joined by a sign arrow, whose sign rows line up as one.
  #signArrowPairs(state: VoiceRenderState): [number, number][] {
    const pairs: [number, number][] = [];
    state.elements.forEach((_, i) => {
      if (this.#noteOrChordAt(state, i)?.signArrow !== true) {
        return;
      }
      const j = this.#nextNoteOrChordIndex(state, i);
      if (j !== null) {
        pairs.push([i, j]);
      }
    });
    return pairs;
  }

  // Where an arrow meets entry i's signs (container px); with none, the
  // head's centre.
  #signBoxOf(state: VoiceRenderState, i: number): SignBox {
    const block = this.#signBlocks.get(state.elements[i]);
    if (block === undefined) {
      const x = this.#headCenterX(state, i);
      return { left: x, right: x, y: 0, signed: false };
    }
    return {
      left: block.bottom.left,
      right: block.right,
      y: block.bottom.centerY,
      signed: true,
    };
  }

  #warnSign(element: Element, message: string): void {
    if (this.#signWarnings.get(element) !== message) {
      this.#signWarnings.set(element, message);
      console.warn(`[music-staff] ${message}`, element);
    }
  }

  // Room (px) past an entry's SVG box for the shortest sign arrow with a
  // head, from its signs (or its head's centre) to the next entry's.
  #signArrowReserve(state: VoiceRenderState, index: number): number {
    const element = this.#noteOrChordAt(state, index);
    if (element === null || !element.signArrow) {
      return 0;
    }
    const next = this.#nextNoteOrChordIndex(state, index);
    const nextSigns =
      next === null ? [] : this.#noteOrChordAt(state, next)?.sign ?? [];
    const ownSigns = element.sign ?? [];
    const ownHalf =
      ownSigns.length === 0
        ? 0
        : Math.max(...ownSigns.map(signWidthPx)) / 2 + SIGN_ARROW_GAP_PX;
    const nextHalf = nextSigns.length === 0 ? 0 : signWidthPx(nextSigns[0]) / 2;
    return (
      NOTE_SVG_WIDTH / 2 +
      entryCenterShiftPx(state.elements[index]) +
      ownHalf +
      SIGN_ARROW_HEADED_MIN_PX +
      SIGN_ARROW_GAP_PX +
      nextHalf -
      NOTE_SVG_WIDTH
    );
  }

  // Topmost ink (container Y) under a passage line over `span`: every
  // entry's own ink and marks, tuplet brackets, and the slurs, ties and
  // glissandos there. Null with none.
  #signLineInkTopY(span: { left: number; right: number }): number | null {
    const tops: number[] = [];
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      for (const j of state.noteXPositions.keys()) {
        const top = this.#inkTopUnderLabel(
          voiceKey,
          state,
          j,
          span,
          true,
          true
        );
        if (top !== null) {
          tops.push(top);
        }
      }
    }
    const connectorTop = this.#connectorTopUnderLabel(span);
    if (connectorTop !== null) {
      tops.push(connectorTop);
    }
    return tops.length === 0 ? null : Math.min(...tops);
  }

  // A rhythm line's note's signs, as marks of their own: the note leaves
  // them to the staff.
  #rhythmSignMarks(element: NoteChordOrRestElementType): NoteMarks | null {
    if (!isNoteNodeName(element.nodeName)) {
      return null;
    }
    const note = element as NoteElementType;
    const marks = resolveNoteMarks({
      sign: note.sign,
      signDirection: note.signDirection,
      fingering: null,
      fingeringDirection: 'vertical',
      fingeringPlacement: 'above',
      fingeringRef: null,
    });
    return marks === null || marks.signs.length === 0 ? null : marks;
  }

  // Where the rhythm line's heads sit (staff Y): over the stave, clear of
  // every other track's ink and the signs above it, with room under the
  // heads for its ties and its own signs.
  #rhythmLineHeadStaffY(
    states: ReadonlyMap<VoiceKey, VoiceRenderState>,
    rhythmElements: readonly NoteChordOrRestElementType[]
  ): number {
    let ownInkTopY: number | null = null;
    for (const [voiceKey, state] of states) {
      state.elements.forEach((element, j) => {
        let top = this.#entryInkY(state, j, true, false);
        if (top === null) {
          return;
        }
        // A tuplet's bracket stays with its notes, under the line.
        top = Math.min(
          top,
          this.#aboveStaffDecorationTopY(voiceKey, state, j, true) ?? top
        );
        const marks =
          isNoteNodeName(element.nodeName) || isChordNodeName(element.nodeName)
            ? (element as NoteElementType | ChordElementType).marks
            : null;
        if (marks !== null) {
          top -= SIGN_GAP_PX + stackHeightPx(aboveMarkHeightsPx(marks));
        }
        ownInkTopY = ownInkTopY === null ? top : Math.min(ownInkTopY, top);
      });
    }
    const signsPx = Math.max(
      0,
      ...rhythmElements.map((element) => {
        const marks = this.#rhythmSignMarks(element);
        return marks === null ? 0 : stackHeightPx(signItemHeightsPx(marks));
      })
    );
    if (this.rhythmOnly) {
      return (STAFF_TOP_LINE_Y + STAFF_BOTTOM_LINE_Y) / 2;
    }
    const headY = rhythmLineY({
      staffTopY: containerYOfStaffY(STAFF_TOP_LINE_Y),
      ownInkTopY,
      belowHeadPx:
        signsPx > 0
          ? RHYTHM_LINE_SIGN_DROP_PX + signsPx
          : RHYTHM_LINE_TIE_ROOM_PX,
    });
    return headY - STAFF_Y_PADDING + NOTE_HEAD_Y_OFFSET_CORRECTION;
  }

  // The rhythm line's signs, stacked down from under its ties.
  #layoutRhythmSigns(): void {
    this.#rhythmSigns = [];
    const state = this.#voiceRenderStates.get('rhythm');
    if (state === undefined || this.#rhythmLineStaffY === null) {
      return;
    }
    const topY =
      containerYOfStaffY(this.#rhythmLineStaffY) + RHYTHM_LINE_SIGN_DROP_PX;
    state.elements.forEach((element, i) => {
      const marks = this.#rhythmSignMarks(element);
      const block =
        marks === null
          ? null
          : signBlockBelow(marks, this.#headCenterX(state, i), topY);
      if (marks === null || block === null) {
        return;
      }
      this.#signBlocks.set(element, block);
      block.centers.forEach(({ x, y }, k) =>
        this.#rhythmSigns.push({ sign: marks.signs[k], x, y })
      );
    });
  }

  // Places each voice's passage lines (over every entry between their ends,
  // level, clear of the ink under them), the arrows from one entry's signs to
  // the next one's, and the sign trills to the end of their tie chains.
  #layoutSignLines(): void {
    this.#placedSignLines.clear();
    this.#signInk.clear();
    this.#ownSignLineRows.clear();
    const inComposition = this.closest(MUSIC_COMPOSITION) !== null;
    const continuations = this.#signLineContinuations;
    const staffTopLineY = containerYOfStaffY(STAFF_TOP_LINE_Y);
    const leftEdgeX = -this.describeEndX;
    const rightEdgeX =
      this.#notesAreaEndX + this.endWarningSpace.width + this.endBarlineReserve;
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const placed: PlacedSignLines = {
        lines: [],
        restated: [],
        arrows: [],
        trills: [],
      };
      // A rhythm line's signs hang under its heads: its lines keep to them.
      const rhythmSignTopY =
        voiceKey === 'rhythm' && this.#rhythmLineStaffY !== null
          ? containerYOfStaffY(this.#rhythmLineStaffY) +
            RHYTHM_LINE_SIGN_DROP_PX
          : null;
      const entering = continuations?.entering.get(voiceKey) ?? null;
      const { spans, warnings } = signLineSpans(
        state.elements.map((element, i) => {
          const entry = this.#noteOrChordAt(state, i);
          return {
            signLine: entry?.signLine ?? null,
            signed: this.#signBlocks.has(element),
            rest: entry === null,
          };
        }),
        {
          openStart: entering !== null,
          openEnd:
            inComposition &&
            (continuations === null || continuations.leaving.has(voiceKey)),
        }
      );
      if (!inComposition) {
        for (const { index, message } of warnings) {
          this.#warnSign(state.elements[index], message);
        }
      }
      for (const span of spans) {
        const startElement =
          span.start === null ? entering?.start : state.elements[span.start];
        if (startElement === undefined) {
          continue;
        }
        let x1: number;
        let signY: number;
        let restated: { sign: NoteSign; x: number; half: number } | null = null;
        const startBlock =
          span.start === null ? undefined : this.#signBlocks.get(startElement);
        if (startBlock !== undefined) {
          x1 = startBlock.top.right + SIGN_LINE_START_GAP_PX;
          signY = startBlock.top.centerY;
        } else {
          const signs =
            (startElement as NoteElementType | ChordElementType).sign ?? [];
          const first = this.#nextNoteOrChordIndex(state, -1);
          if (
            entering?.restate === true &&
            signs.length > 0 &&
            first !== null
          ) {
            const sign = signs[signs.length - 1];
            const x = this.#headCenterX(state, first);
            const half = signWidthPx(sign) / 2;
            restated = { sign, x, half };
            x1 = x + half + SIGN_LINE_START_GAP_PX;
            signY =
              rhythmSignTopY !== null
                ? rhythmSignTopY + signHeightPx(sign) / 2
                : staffTopLineY -
                  SIGN_STAFF_CLEARANCE_PX -
                  signHeightPx(sign) / 2;
          } else {
            x1 = leftEdgeX;
            signY = rhythmSignTopY ?? staffTopLineY - SIGN_STAFF_CLEARANCE_PX;
          }
        }
        // It stops short of the end entry's own signs.
        const endBlock =
          span.end === null
            ? undefined
            : this.#signBlocks.get(state.elements[span.end]);
        const x2 =
          span.end === null
            ? rightEdgeX
            : endBlock !== undefined
            ? endBlock.left - SIGN_LINE_END_GAP_PX
            : (state.noteXPositions.get(span.end) ?? 0) +
              this.#entryInkRight(state, span.end) +
              SIGN_LINE_END_GAP_PX;
        const inkTop = this.#signLineInkTopY({
          left: restated === null ? x1 : restated.x - restated.half,
          right: x2,
        });
        let y =
          inkTop === null || rhythmSignTopY !== null
            ? signY
            : Math.min(
                signY,
                inkTop - SIGN_GAP_PX - (restated === null ? 0 : restated.half)
              );
        if (span.start === null || span.end === null) {
          this.#ownSignLineRows.set(startElement, y);
          const shared = continuations?.rows.get(startElement);
          if (shared !== undefined) {
            y = Math.min(y, shared);
          }
        }
        placed.lines.push({ x1, x2, y, hook: span.hook });
        if (restated !== null) {
          placed.restated.push({ sign: restated.sign, x: restated.x, y });
        }
      }
      state.elements.forEach((element, i) => {
        const entry = this.#noteOrChordAt(state, i);
        if (entry === null || !entry.signArrow) {
          return;
        }
        const next = this.#nextNoteOrChordIndex(state, i);
        if (next === null) {
          if (!inComposition) {
            this.#warnSign(
              element,
              'sign-arrow leads to no next note; drawing no arrow'
            );
          }
          return;
        }
        if (!this.#signBlocks.has(state.elements[next])) {
          this.#warnSign(
            element,
            'sign-arrow leads to a note with no sign; drawing no arrow'
          );
          return;
        }
        const arrow = signArrowSegments(
          this.#signBoxOf(state, i),
          this.#signBoxOf(state, next)
        );
        if (arrow === null) {
          this.#warnSign(
            element,
            'no room for the sign arrow; drawing no arrow'
          );
          return;
        }
        placed.arrows.push(arrow);
      });
      state.elements.forEach((element, i) => {
        const block = this.#signBlocks.get(element);
        if (
          block === undefined ||
          this.#noteOrChordAt(state, i)?.drawnSignTrill !== true
        ) {
          return;
        }
        let last = i;
        while (
          last + 1 < state.elements.length &&
          tiesOn(this.#noteOrChordAt(state, last)?.tie) &&
          this.#noteOrChordAt(state, last + 1) !== null
        ) {
          last++;
        }
        const leaves =
          last === state.elements.length - 1 &&
          tiesOn(this.#noteOrChordAt(state, last)?.tie);
        const x1 = block.right + SIGN_TRILL_GAP_PX;
        const x2 =
          leaves && inComposition
            ? rightEdgeX
            : this.#phonemeSpanEndX(voiceKey, state, last);
        if (x2 > x1) {
          placed.trills.push({ x1, x2, y: block.middleY });
        }
      });
      this.#placedSignLines.set(voiceKey, placed);
      this.#signInk.set(voiceKey, [
        ...placed.lines.map(({ x1, x2, y }) => ({
          left: x1,
          right: x2,
          top: y,
        })),
        ...placed.restated.map(({ sign, x, y }) => ({
          left: x - signWidthPx(sign) / 2,
          right: x + signWidthPx(sign) / 2,
          top: y - signHeightPx(sign) / 2,
        })),
        ...placed.arrows.map(({ x1, x2, y }) => ({
          left: x1,
          right: x2,
          top: y - SIGN_ARROW_HEAD_WIDTH_PX / 2,
        })),
        ...placed.trills.map(({ x1, x2, y }) => ({
          left: x1,
          right: x2,
          top: y - TRILL_WAVE_HEIGHT_PX / 2,
        })),
      ]);
    }
  }

  // Topmost Y (container) of the passage lines, arrows and sign trills over
  // `span` (any voice's, or `voiceKey`'s only); null with none.
  #signInkTopOver(
    span: { left: number; right: number } | null,
    voiceKey: VoiceKey | null = null
  ): number | null {
    const tops = [...this.#signInk]
      .filter(([key]) => voiceKey === null || key === voiceKey)
      .flatMap(([, rects]) => rects)
      .filter(
        (rect) =>
          span === null || (rect.left <= span.right && rect.right >= span.left)
      )
      .map((rect) => rect.top);
    return tops.length === 0 ? null : Math.min(...tops);
  }

  #renderSignLines(remainingWidth: number): void {
    for (const voiceKey of this.#voiceRenderStates.keys()) {
      const container = this.#containerFor(
        this.#signLineContainers,
        voiceKey,
        'sign-lines-container'
      );
      this.#sizeVoiceContainer(container, remainingWidth);
      container.innerHTML = '';
      const placed = this.#placedSignLines.get(voiceKey);
      if (placed === undefined) {
        continue;
      }
      for (const { x1, x2, y, hook } of placed.lines) {
        container.appendChild(createSignLineSvg(x1, x2, y, hook));
      }
      for (const { sign, x, y } of placed.restated) {
        container.appendChild(createSignGlyph(sign, x, y));
      }
      if (voiceKey === 'rhythm') {
        for (const { sign, x, y } of this.#rhythmSigns) {
          container.appendChild(createSignGlyph(sign, x, y));
        }
      }
      for (const { x1, x2, y, head } of placed.arrows) {
        container.appendChild(createSignArrowSvg(x1, x2, y, head));
      }
      for (const { x1, x2, y } of placed.trills) {
        const trill = createSignTrillSvg(x1, x2, y);
        if (trill !== null) {
          container.appendChild(trill);
        }
      }
    }
  }

  /**
   * Where an arrow meets an entry's signs, and the middle of its signs a
   * sign trill runs at (client px). Null for an entry not drawn here.
   */
  signBoxes(element: Element): { box: SignBox; middleY: number } | null {
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      const i = state.elements.indexOf(element as NoteChordOrRestElementType);
      if (i < 0 || this.#noteOrChordAt(state, i) === null) {
        continue;
      }
      const matrix = this.#signLineContainers
        .get(voiceKey)
        ?.getScreenCTM?.() ?? { a: 1, d: 1, e: 0, f: 0 };
      const box = this.#signBoxOf(state, i);
      const block = this.#signBlocks.get(element);
      const toClientX = (x: number) => matrix.a * x + matrix.e;
      const toClientY = (y: number) => matrix.d * y + matrix.f;
      return {
        box: {
          left: toClientX(box.left),
          right: toClientX(box.right),
          y: toClientY(box.y),
          signed: box.signed,
        },
        middleY: toClientY(block?.middleY ?? box.y),
      };
    }
    return null;
  }

  /**
   * The height each passage line crossing this bar's barlines needs here
   * (local px), by its start entry, before any shared with other bars.
   */
  ownSignLineRows(): ReadonlyMap<Element, number> {
    return this.#ownSignLineRows;
  }

  /**
   * The height each harmonic-series line crossing this bar's barlines needs
   * here (local px), by its label's entry, before any shared with other bars.
   */
  ownHarmonicSeriesRows(): ReadonlyMap<Element, number> {
    return this.#ownSeriesRows;
  }

  /**
   * Set by the ancestor <music-composition> for harmonic-series lines over a
   * barline. Compared by content.
   */
  get harmonicSeriesContinuations(): HarmonicSeriesContinuations | null {
    return this.#harmonicSeriesContinuations;
  }

  set harmonicSeriesContinuations(value: HarmonicSeriesContinuations | null) {
    if (passageContinuationsEqual(this.#harmonicSeriesContinuations, value)) {
      return;
    }
    this.#harmonicSeriesContinuations = value;
    this.#renderNotes();
  }

  /**
   * Set by the ancestor <music-composition> for passage lines over a
   * barline. Compared by content.
   */
  get signLineContinuations(): SignLineContinuations | null {
    return this.#signLineContinuations;
  }

  set signLineContinuations(value: SignLineContinuations | null) {
    if (passageContinuationsEqual(this.#signLineContinuations, value)) {
      return;
    }
    this.#signLineContinuations = value;
    this.#renderNotes();
  }

  // Entry i's articulation, split around its marks; null for a rest.
  #articulationSplit(
    state: VoiceRenderState,
    i: number
  ): ArticulationSplit | null {
    const element = state.elements[i];
    if (
      !isNoteNodeName(element.nodeName) &&
      !isChordNodeName(element.nodeName)
    ) {
      return null;
    }
    const noteOrChord = element as NoteElementType | ChordElementType;
    return splitArticulationForSigns({
      articulation: noteOrChord.articulation ?? null,
      stress: noteOrChord.stress ?? null,
      marks: noteOrChord.marks,
      articulationAbove:
        !state.stemDirections[i] &&
        noteOrChord.articulationStemAnchorBeamLevels === null,
    });
  }

  // Container Y of entry i's top head's centre; null for a rest.
  #headCenterYAbove(state: VoiceRenderState, i: number): number | null {
    const edgeY = this.#outerHeadEdgeY(state, i, true);
    return edgeY === null ? null : edgeY + STAFF_Y_STEP;
  }

  #aboveStackHalfWidthPx(marks: NoteMarks | null): number {
    return marks === null
      ? 0
      : Math.max(marksWidthPx(marks), ...marks.signs.map(signHeightPx)) / 2;
  }

  // The x a slur end on entry i takes: its head's centre, as the connector
  // builder reads it off the element's box.
  #slurAnchorX(state: VoiceRenderState, i: number): number {
    const element = state.elements[i];
    return (
      (state.noteXPositions.get(i) ?? 0) +
      NOTE_SVG_WIDTH / 2 +
      entryCenterShiftPx(element)
    );
  }

  // Where a slur above ends on entry i at its heads, clear of the length marks
  // under its signs.
  #slurAnchorAtHeads(
    state: VoiceRenderState,
    i: number,
    split: ArticulationSplit | null,
    liftPx: number
  ): CurvePoint {
    const headCenterY = this.#headCenterYAbove(state, i) ?? 0;
    let y = headCenterY - SLUR_NOTEHEAD_OFFSET_PX;
    const inside = split?.inside ?? null;
    if (
      inside !== null &&
      !state.stemDirections[i] &&
      (inside.articulation !== null || inside.stress !== null)
    ) {
      const topY =
        headCenterY -
        articulationStackDepth(
          inside.articulation,
          inside.stress,
          entryScale(state.elements[i])
        ) *
          NOTE_SCALE -
        liftPx;
      y = Math.min(y, topY - SLUR_ARTICULATION_CLEARANCE_PX);
    }
    return { x: this.#slurAnchorX(state, i), y };
  }

  // The slurs over a voice's entries that this staff can place: each `slur`
  // pair, open where it continues past the bar, and each `slur-group` segment
  // touching it. `atHeads` marks a short slur that stays at the heads.
  #predictedSlurs(state: VoiceRenderState): PredictedSlur[] {
    const slurs: PredictedSlur[] = [];
    const isEntry = (i: number): boolean => {
      const name = state.elements[i].nodeName;
      return isNoteNodeName(name) || isChordNodeName(name);
    };
    const open: number[] = [];
    const voiceSide = voiceSideOf(state);
    state.elements.forEach((element, i) => {
      if (!isEntry(i)) {
        return;
      }
      const role = (element as NoteElementType | ChordElementType).slur;
      if (role === 'start') {
        open.push(i);
        return;
      }
      if (role !== 'end') {
        return;
      }
      const start = open.pop() ?? null;
      let atHeads = false;
      if (start !== null) {
        let entriesBetween = 0;
        for (let k = start + 1; k < i; k++) {
          entriesBetween += isEntry(k) ? 1 : 0;
        }
        const passesStems =
          state.stemDirections[start] || state.stemDirections[i];
        atHeads = slurStaysAtHeads({
          entriesBetween,
          signsAbove: [start, i].some(
            (k) =>
              ((state.elements[k] as NoteElementType | ChordElementType).marks
                ?.signs.length ?? 0) > 0
          ),
          side: voiceSide ?? (passesStems ? 'below' : 'above'),
          passesStems,
        });
      }
      slurs.push({ start, end: i, atHeads, group: false });
    });
    for (const start of open) {
      slurs.push({ start, end: null, atHeads: false, group: false });
    }
    const root: ParentNode =
      this.closest(MUSIC_COMPOSITION) ?? this.closest(MUSIC_MEASURE) ?? this;
    const membersByGroup = new Map<string, Element[]>();
    state.elements.forEach((element, i) => {
      if (!isEntry(i)) {
        return;
      }
      const groupId = (element as NoteElementType | ChordElementType).slurGroup;
      if (groupId === null) {
        return;
      }
      let members = membersByGroup.get(groupId);
      if (members === undefined) {
        members = Array.from(
          root.querySelectorAll<Element>('[slur-group]')
        ).filter(
          (member) =>
            member.getAttribute('slur-group') === groupId &&
            (isNoteNodeName(member.nodeName) ||
              isChordNodeName(member.nodeName))
        );
        membersByGroup.set(groupId, members);
      }
      const at = members.indexOf(element);
      const previous = at > 0 ? members[at - 1] : null;
      const next = at >= 0 && at < members.length - 1 ? members[at + 1] : null;
      if (previous !== null) {
        const p = state.elements.indexOf(
          previous as NoteChordOrRestElementType
        );
        slurs.push({
          start: p < 0 ? null : p,
          end: i,
          atHeads: false,
          group: true,
        });
      }
      if (
        next !== null &&
        !state.elements.includes(next as NoteChordOrRestElementType)
      ) {
        slurs.push({ start: i, end: null, atHeads: false, group: true });
      }
    });
    return slurs;
  }

  // Where each slur over entry i reaches across [x0, x1] (container Y, above):
  // a slur ending or starting there from its anchor, one passing over it from
  // the arc between its ends. A slur continuing past the bar is taken as
  // level with its anchor at the bar's edge.
  #slurReachesOver(
    state: VoiceRenderState,
    i: number,
    slurs: readonly PredictedSlur[],
    context: {
      headAnchor: (k: number) => CurvePoint;
      stackTops: readonly (number | null)[];
      x0: number;
      x1: number;
    }
  ): number[] {
    const { headAnchor, stackTops, x0, x1 } = context;
    const markedAnchor = (k: number): CurvePoint => {
      const atHeads = headAnchor(k);
      const stackTopY = stackTops[k];
      return {
        x: atHeads.x,
        y:
          stackTopY === null
            ? atHeads.y
            : Math.min(atHeads.y, stackTopY - SLUR_ARTICULATION_CLEARANCE_PX),
      };
    };
    const anchorOf = (slur: PredictedSlur, k: number): CurvePoint => {
      const own = slur.atHeads ? headAnchor(k) : markedAnchor(k);
      if (!slur.group) {
        return own;
      }
      const inner = slurs.find(
        (other) =>
          !other.group &&
          ((other.start === k && slur.start === k) ||
            (other.end === k && slur.end === k))
      );
      if (inner === undefined) {
        return own;
      }
      const innerY = (inner.atHeads ? headAnchor(k) : markedAnchor(k)).y;
      return { x: own.x, y: anchorYPastSharedEnd(own.y, innerY, 'above') };
    };
    const leftEdgeX = this.describeEndX;
    const rightEdgeX = this.describeEndX + this.#notesAreaEndX;
    const reaches: number[] = [];
    for (const slur of slurs) {
      const { start, end } = slur;
      const covers =
        (start === null || start <= i) && (end === null || end >= i);
      if (!covers || (start === null && end === null)) {
        continue;
      }
      const bulge = DEFAULT_BULGE_HEIGHT + (slur.group ? BULGE_STEP_PX : 0);
      const from =
        start === null
          ? { x: leftEdgeX, y: anchorOf(slur, end as number).y }
          : anchorOf(slur, start);
      const to =
        end === null
          ? { x: rightEdgeX, y: anchorOf(slur, start as number).y }
          : anchorOf(slur, end);
      let reach = curveReachAcross(from, to, 'above', bulge, x0, x1);
      const stackTopY = stackTops[i];
      if (start !== i && end !== i && stackTopY !== null) {
        reach = Math.min(reach, stackTopY - SLUR_ARTICULATION_CLEARANCE_PX);
      }
      reaches.push(reach);
    }
    return reaches;
  }

  // Outermost Y (container) a voice's marks reach toward one side; null with
  // none.
  #markReachY(state: VoiceRenderState, above: boolean): number | null {
    const reaches = above ? this.#markTopYs : this.#markBottomYs;
    return outermostOrNull(
      state.elements.flatMap((element) => {
        const y = reaches.get(element);
        return y === undefined ? [] : [y];
      }),
      above
    );
  }

  // Outermost ink (container Y) of entry i toward one side: its head there,
  // then a stem pointing that way with its beam and tremolo numeral, a stemless
  // head's strokes, or the marks past a head whose stem points away. Null for
  // a rest.
  #entryInkY(
    state: VoiceRenderState,
    i: number,
    above: boolean,
    withMarks = true
  ): number | null {
    const headEdgeY = this.#outerHeadEdgeY(state, i, above);
    if (headEdgeY === null) {
      return null;
    }
    const markY = withMarks
      ? (above ? this.#markTopYs : this.#markBottomYs).get(state.elements[i])
      : undefined;
    if (markY !== undefined) {
      return outermost(
        [markY, this.#entryInkY(state, i, above, false) ?? markY],
        above
      );
    }
    const sign = above ? -1 : 1;
    const headCenterY = headEdgeY - sign * STAFF_Y_STEP;
    const noteOrChord = state.elements[i] as NoteElementType | ChordElementType;
    const stemTowardSide = state.stemDirections[i] === above;
    let reach = STAFF_Y_STEP;
    if (isStemlessDuration(noteOrChord.duration)) {
      if (stemTowardSide) {
        reach = Math.max(
          reach,
          stemlessTremoloReachPx({
            tremolo: noteOrChord.tremolo ?? null,
            stemMark: noteOrChord.stemMark,
            tuplet: noteOrChord.tremoloTuplet ?? null,
            duration: noteOrChord.duration,
            headY:
              headCenterY + NOTE_HEAD_Y_OFFSET_CORRECTION - STAFF_Y_PADDING,
            stemUp: above,
          })
        );
      }
    } else if (stemTowardSide) {
      const beamEdge = state.beamRenderer?.beamStackEdgeYForIndex(i, above);
      const tip =
        beamEdge !== null && beamEdge !== undefined
          ? beamEdge + sign * state.tremoloInkPastStemPx[i]
          : this.#extremeStemTipY(state, [i], above);
      if (tip !== null) {
        reach = Math.max(reach, sign * (tip - headCenterY));
      }
    } else {
      const inside = this.#articulationSplit(state, i)?.inside;
      reach = Math.max(
        reach,
        articulationStackDepth(
          inside?.articulation ?? null,
          inside?.stress ?? null
        ) * NOTE_SCALE
      );
    }
    return headCenterY + sign * reach;
  }

  // Topmost Y (container) a technique text of an earlier bar reaches over
  // this staff. Null with none.
  #carriedTextTopY(): number | null {
    return outermostOrNull(
      this.#carriedTechniqueTexts
        .filter(({ above }) => above)
        .map(({ top }) => top),
      true
    );
  }

  // Topmost Y (container) any of this voice's technique labels reaches. Null
  // without labels.
  #techniqueLabelTopY(voiceKey: VoiceKey): number | null {
    const tops = this.#placedTechniqueLabels
      .filter((placed) => placed.voiceKey === voiceKey)
      .map(({ top }) => top);
    return tops.length === 0 ? null : Math.min(...tops);
  }

  #renderDynamics(voiceKey: VoiceKey): void {
    const state = this.#voiceRenderStates.get(voiceKey);
    if (!state) {
      return;
    }
    const container = this.#containerFor(
      this.#dynamicsContainers,
      voiceKey,
      'dynamics-container'
    );
    // Resizes re-run this without #renderNotes()'s clear.
    container.innerHTML = '';
    const defaultSide = this.#defaultDynamicsSide(voiceKey, state);
    const baselineFor = (side: DynamicsSide) =>
      this.#dynamicsBaselineForSide(voiceKey, state, side);
    for (let i = 0; i < state.elements.length; i++) {
      const element = state.elements[i];
      if (element.nodeName === MUSIC_REST_NODE) {
        continue;
      }
      const noteOrChord = element as INoteElement | IChordElement;
      // `dynamic-shared` moves this marking to a measure-level overlay
      // centered between this staff and its neighbor (see
      // measure.ts#redrawMeasureDynamics) instead of this staff's own local
      // placement — never render both.
      const markingSide = this.#markingPlacement(
        element as NoteOrChordElementType,
        defaultSide
      );
      if (
        noteOrChord.dynamic !== null &&
        !noteOrChord.dynamicShared &&
        markingSide !== 'measure'
      ) {
        const noteX = state.noteXPositions.get(i) ?? 0;
        const bracketed = noteOrChord.dynamicReminder;
        const text = noteOrChord.dynamicText ?? null;
        const centerX = this.#dynamicCenterClearOfRowEnd(
          noteX + NOTE_SVG_WIDTH / 2 + entryCenterShiftPx(element),
          noteOrChord.dynamic,
          bracketed,
          text
        );
        container.appendChild(
          createDynamicMarkingSvg(
            noteOrChord.dynamic,
            centerX,
            baselineFor(markingSide),
            { bracketed }
          )
        );
        if (text !== null) {
          container.appendChild(
            createDynamicTextSvg(
              text,
              noteOrChord.dynamic,
              centerX,
              baselineFor(markingSide),
              { bracketed }
            )
          );
        }
      }

      // A grace-dynamic is independent of the host's `dynamic` (both can
      // show) and sits under the first grace note.
      if (noteOrChord.graceDynamic !== null) {
        const firstGraceHeadX = state.firstGraceHeadXPositions.get(i);
        if (firstGraceHeadX !== undefined) {
          container.appendChild(
            createDynamicMarkingSvg(
              noteOrChord.graceDynamic,
              firstGraceHeadX,
              baselineFor(defaultSide)
            )
          );
        }
      }
    }

    const pairing = this.#pairVoiceHairpins(state);
    const voicePairs = pairing.pairs;
    const owners = this.#staffSwells(state);
    const conflicting = this.#conflictingSwells(state, pairing, owners);
    const { overridden } = resolveSwellOwners(state.elements);
    for (const index of overridden) {
      this.#warnSwellOnce(
        state.elements[index] as NoteOrChordElementType,
        '[music-staff] swell is not drawn: an earlier swell on its tie chain covers it'
      );
    }
    for (const owner of owners) {
      const noteOrChord = state.elements[owner.index] as NoteOrChordElementType;
      const side =
        this.#crossStaffDynamicsOverrides?.get(noteOrChord)?.hairpin ??
        defaultSide;
      const segments = conflicting.has(noteOrChord)
        ? null
        : this.#swellSegments(
            voiceKey,
            state,
            owner,
            side === 'measure' ? 0 : baselineFor(side) - HAIRPIN_AXIS_RISE_PX
          );
      if (segments === null) {
        this.#warnSwellOnce(
          noteOrChord,
          conflicting.has(noteOrChord)
            ? '[music-staff] swell is not drawn: a hairpin starts, ends or runs over its tie chain'
            : '[music-staff] swell is not drawn: its dynamics leave no room for it'
        );
        continue;
      }
      this.#warnedSwells.delete(noteOrChord);
      if (side !== 'measure') {
        container.appendChild(createSwellSvg(segments, HAIRPIN_OPEN_HEIGHT));
      }
    }

    for (const { at, marking, owner } of this.#dynamicEndsOf(state)) {
      const side =
        this.#crossStaffDynamicsOverrides?.get(owner)?.hairpin ?? defaultSide;
      if (side === 'measure') {
        continue;
      }
      const markingSvg = createDynamicMarkingSvg(
        marking,
        this.#dynamicEndCenterX(voiceKey, state, at, marking),
        baselineFor(side)
      );
      markingSvg.classList.add('dynamic-end');
      container.appendChild(markingSvg);
    }

    for (const pair of voicePairs) {
      if (pair.errors.length > 0) {
        console.warn(pair.errors);
      }
      const side = this.#hairpinPlacement(pair, defaultSide);
      if (side === 'measure') {
        continue;
      }
      container.appendChild(
        createHairpinSvg(
          pair.kind,
          pair.startX,
          pair.endX,
          baselineFor(side) - HAIRPIN_AXIS_RISE_PX,
          HAIRPIN_OPEN_HEIGHT
        )
      );
    }

    this.#renderArpeggiandoText(voiceKey);
  }

  // An octave line sits outside all other notation: its nominal row is
  // pushed past this voice's other above/below-staff decorations, then past
  // the notes it covers.
  #octaveSignRowY(
    span: OctaveSpan,
    raisesPitch: boolean,
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): number {
    const fixedNominalY = raisesPitch
      ? OCTAVE_SIGN_ABOVE_STAFF_Y
      : OCTAVE_SIGN_BELOW_STAFF_Y;
    const otherEdgeY = raisesPitch
      ? this.#otherAboveStaffDecorationTopY(voiceKey, state)
      : this.#otherBelowStaffDecorationBottomY(voiceKey, state);
    const nominalY =
      otherEdgeY === null
        ? fixedNominalY
        : raisesPitch
        ? Math.min(
            fixedNominalY,
            otherEdgeY - OCTAVE_SIGN_NOTEHEAD_CLEARANCE_PX
          )
        : Math.max(
            fixedNominalY,
            otherEdgeY + OCTAVE_SIGN_NOTEHEAD_CLEARANCE_PX
          );

    const extremalStaffY = resolveOctaveSpanExtremalStaffY(
      span,
      raisesPitch,
      (i) =>
        getStaffYs(
          state.elements[i],
          state.noteStaffYCoords,
          state.chordStaffYCoords
        )
    );
    if (extremalStaffY === null) {
      return nominalY;
    }
    const headY =
      STAFF_Y_PADDING + extremalStaffY - NOTE_HEAD_Y_OFFSET_CORRECTION;
    const contentClearY = raisesPitch
      ? headY - NOTE_HEAD_RADIUS_PX - OCTAVE_SIGN_NOTEHEAD_CLEARANCE_PX
      : headY + NOTE_HEAD_RADIUS_PX + OCTAVE_SIGN_NOTEHEAD_CLEARANCE_PX;
    return raisesPitch
      ? Math.min(nominalY, contentClearY)
      : Math.max(nominalY, contentClearY);
  }

  #renderOctaveSigns(voiceKey: VoiceKey, remainingWidth?: number): void {
    const state = this.#voiceRenderStates.get(voiceKey);
    if (!state) {
      return;
    }
    const container = this.#containerFor(
      this.#octaveSignsContainers,
      voiceKey,
      'octave-signs-container'
    );
    // Resizes re-run this without #renderNotes()'s clear.
    container.innerHTML = '';
    const width =
      remainingWidth ??
      this.transcribeContainer.getBoundingClientRect().width -
        this.describeEndX;

    const { spans, warnings, standaloneLocoIndices } = resolveOctaveSpans(
      state.elements
    );
    // The only warning is an unterminated span. Inside a composition it may
    // carry on into the next measure, which only the composition's
    // track-wide pass can tell, so that pass warns instead.
    if (this.closest(MUSIC_COMPOSITION) === null) {
      for (const warning of warnings) {
        console.warn(warning);
      }
    }

    const trillSpansByStartIndex = new Map(
      resolveTrillSpans(state.elements).map((trillSpan) => [
        trillSpan.startIndex,
        trillSpan,
      ])
    );

    for (const { run: span, y, continues } of this.#octaveRunLayouts(
      spans,
      voiceKey,
      state
    )) {
      const startNoteX = state.noteXPositions.get(span.startIndex) ?? 0;
      const signWidth = octaveSignWidth(span.amount, span.mode);
      const signX = startNoteX - OCTAVE_SIGN_LEADING_GAP_PX - signWidth;
      const stopNoteX = state.noteXPositions.get(span.stopIndex) ?? startNoteX;
      // + OCTAVE_SIGN_CORNER_PX accounts for the corner glyph's own foot
      // stroke, which draws backward from this anchor — without it, the
      // corner's true leftmost ink lands OCTAVE_SIGN_CORNER_PX short of the
      // trailing gap this is meant to guarantee.
      let endX =
        stopNoteX +
        NOTE_SVG_WIDTH +
        this.#augmentationDotFootprint(state, span.stopIndex) +
        OCTAVE_SIGN_TRAILING_GAP_PX +
        OCTAVE_SIGN_CORNER_PX;
      // The closing note's own trill (if it has an active line) reaches
      // further right than its bare notehead — never let the octave line's
      // corner land short of where that trill line itself ends.
      const closingTrillSpan = trillSpansByStartIndex.get(span.stopIndex);
      if (closingTrillSpan?.hasLine) {
        const trillEndX = this.#trillLineEndX(state, closingTrillSpan, width);
        endX = Math.max(endX, trillEndX);
      }
      // A bend the closing note draws is covered too.
      const bendInk = this.#bendInk.get(state.elements[span.stopIndex]);
      if (bendInk !== undefined) {
        endX = Math.max(endX, bendInk.right + OCTAVE_SIGN_CORNER_PX);
      }
      const raisesPitch = isOctaveRaise(span.amount);

      container.appendChild(
        createOctaveSignSvg(span.amount, signX, y, span.mode)
      );
      container.appendChild(
        createOctaveExtensionLineSvg(
          signX + signWidth,
          continues ? width : endX,
          y
        )
      );
      if (continues) {
        continue;
      }
      container.appendChild(createOctaveCornerSvg(endX, y, raisesPitch));
      if (span.closedBy === 'loco') {
        container.appendChild(
          createOctaveLocoLabelSvg(endX + OCTAVE_LOCO_GAP_PX, y, false)
        );
      }
    }

    for (const index of standaloneLocoIndices) {
      const noteX = state.noteXPositions.get(index) ?? 0;
      // Under a double-stemmed beam the reminder ends before its note, like
      // an octave sign's numeral, rather than running under the beam. Like
      // the numeral it reserves no leftward room: it sits clear of the staff
      // lines, and pushing its note right would pull it off the beat it
      // shares with the other hand.
      const x = state.externallyBeamedIndices.has(index)
        ? noteX - OCTAVE_SIGN_LEADING_GAP_PX - OCTAVE_LOCO_ESTIMATED_WIDTH_PX
        : noteX;
      // No open span here to derive raise/lower placement from — default to
      // the sopra position as a neutral choice for a standalone reminder.
      const y = OCTAVE_SIGN_ABOVE_STAFF_Y;
      container.appendChild(createOctaveLocoLabelSvg(x, y, true));
    }
  }

  // Each run as drawn: its row — the system-wide one when the span carries
  // on past this measure (see octaveContinuations) — and whether it is the
  // run that carries on. Shared by drawing and the vertical budget so the
  // two can't disagree.
  #octaveRunLayouts(
    spans: readonly OctaveSpan[],
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): { run: OctaveSpan; y: number; continues: boolean }[] {
    return spans.flatMap((span) => {
      const row = this.#octaveContinuations?.get(
        state.elements[span.startIndex]
      );
      const continuation = row?.starts ? row : undefined;
      const runs = this.#octaveSpanRuns(span, state);
      return runs.map((run, i) => ({
        run,
        y:
          continuation?.rowY ??
          this.#octaveSignRowY(run, isOctaveRaise(run.amount), voiceKey, state),
        continues: continuation !== undefined && i === runs.length - 1,
      }));
    });
  }

  // The runs a span is drawn as — split where the measure breaks a
  // one-hand line around the other hand's notes of a shared beam.
  #octaveSpanRuns(span: OctaveSpan, state: VoiceRenderState): OctaveSpan[] {
    const breaks = this.#crossStaffOctaveBreakAfter;
    if (breaks === null || breaks.size === 0) {
      return [span];
    }
    return splitOctaveSpanIntoRuns(
      span,
      new Set(
        span.members
          .filter((member) => breaks.has(state.elements[member.index]))
          .map((member) => member.index)
      )
    );
  }

  // `sempre arpeggiando` (abbreviated `sempre arpegg.`): from an element marked
  // arpeggiate="start" until the next arpeggiate="end" (or the end of the
  // staff), every note/chord that carries no explicit `arpeggio` gets an
  // implied `up` sign. Elements with their own `arpeggio` (including
  // `non-arpeggiate`) are left untouched. Runs before spacing so the implied
  // signs are counted in the leftward footprint.
  //
  // An element dropped mid-passage keeps its implied sign unless cleared here
  // (when no other staff took it).
  #resolveArpeggiandoPassages(
    elements: NoteChordOrRestElementType[],
    previousElements: NoteChordOrRestElementType[] = []
  ): void {
    const next = new Set(elements);
    for (const element of previousElements) {
      if (
        next.has(element) ||
        (!isNoteNodeName(element.nodeName) &&
          !isChordNodeName(element.nodeName))
      ) {
        continue;
      }
      const parent = element.parentElement;
      if (parent !== null && isStaffNodeName(parent.nodeName)) {
        continue;
      }
      (element as NoteElementType | ChordElementType).impliedArpeggio = null;
    }

    let inPassage = false;
    for (const element of elements) {
      if (
        !isNoteNodeName(element.nodeName) &&
        !isChordNodeName(element.nodeName)
      ) {
        continue;
      }
      const noteOrChord = element as NoteElementType | ChordElementType;
      // start is inclusive (the marked element rolls); end is exclusive (the
      // marked element is the first one after the passage).
      if (noteOrChord.arpeggiate === 'start') {
        inPassage = true;
      } else if (noteOrChord.arpeggiate === 'end') {
        inPassage = false;
      }
      noteOrChord.impliedArpeggio =
        inPassage && noteOrChord.arpeggio === null ? 'up' : null;
    }
  }

  #renderArpeggiandoText(voiceKey: VoiceKey): void {
    const state = this.#voiceRenderStates.get(voiceKey);
    if (!state) {
      return;
    }
    const container = this.#containerFor(
      this.#dynamicsContainers,
      voiceKey,
      'dynamics-container'
    );
    for (let i = 0; i < state.elements.length; i++) {
      const element = state.elements[i];
      if (
        !isNoteNodeName(element.nodeName) &&
        !isChordNodeName(element.nodeName)
      ) {
        continue;
      }
      if (
        (element as NoteElementType | ChordElementType).arpeggiate !== 'start'
      ) {
        continue;
      }
      const noteX = state.noteXPositions.get(i) ?? 0;
      container.appendChild(
        createSempreArpeggiandoText(
          noteX,
          STAFF_TOP_LINE_Y - ARPEGGIO_TEXT_ABOVE_STAFF_PX
        )
      );
    }
  }

  // The chord's own reference pitch for trill-pitch resolution: its topmost
  // (highest-pitch) note — staffYCoordinates is declaration order, not pitch
  // order, hence the Math.min lookup, mirroring the same pattern used for the
  // grace-slur's top-note anchoring in svgCreator/chord.ts.
  #resolveChordTrillPitch(
    chordElement: ChordElementType,
    staffYCoordinates: number[]
  ) {
    const notes = chordElement.notes;
    if (notes.length === 0 || staffYCoordinates.length === 0) {
      return null;
    }
    const topNoteIndex = staffYCoordinates.indexOf(
      Math.min(...staffYCoordinates)
    );
    return resolveTrillPitch(
      notes[topNoteIndex].value,
      notes[topNoteIndex].octave ?? 4,
      this.#effectiveKeySig,
      this.#effectiveMode,
      chordElement.trillAccidental,
      chordElement.trillNote,
      chordElement.trillQuarterTone
    );
  }

  #hasDynamicsMarkedElement(): boolean {
    return this.#allElements.some((element) => {
      if (
        !isNoteNodeName(element.nodeName) &&
        !isChordNodeName(element.nodeName)
      ) {
        return false;
      }
      const noteOrChord = element as NoteOrChordElementType;
      return (
        noteOrChord.dynamic !== null ||
        noteOrChord.crescendo !== null ||
        noteOrChord.decrescendo !== null
      );
    });
  }

  #hasTrillMarkedElement(): boolean {
    return this.#allElements.some((element) => {
      if (isNoteNodeName(element.nodeName)) {
        return (element as NoteElementType).trill;
      }
      if (isChordNodeName(element.nodeName)) {
        return (element as ChordElementType).trill;
      }
      return false;
    });
  }

  // Px to raise a trill's line (drawn here) and sign (drawn by the note, via
  // trillSignExtraLift) together past any other voice's up-stem content and
  // any voice's signs in [startX, endX]. Never lowers them.
  #trillLineLift(ownVoiceKey: VoiceKey, startX: number, endX: number): number {
    let lift = 0;
    for (const [otherKey, otherState] of this.#voiceRenderStates) {
      if (otherKey === ownVoiceKey) {
        continue;
      }
      const upStemOverlapping = otherState.elements
        .map((_, i) => i)
        .filter((i) => {
          if (!otherState.stemDirections[i]) {
            return false;
          }
          const x = otherState.noteXPositions.get(i);
          return x !== undefined && x + NOTE_SVG_WIDTH >= startX && x <= endX;
        });
      const extreme = this.#extremeStemTipY(
        otherState,
        upStemOverlapping,
        true
      );
      if (extreme !== null) {
        const requiredY = extreme - TRILL_ABOVE_STAFF_GAP_PX;
        lift = Math.max(lift, TRILL_ABOVE_STAFF_BOTTOM_Y - requiredY);
      }
    }
    const signInkTop = this.#signInkTopOver({ left: startX, right: endX });
    if (signInkTop !== null) {
      lift = Math.max(
        lift,
        TRILL_ABOVE_STAFF_BOTTOM_Y - (signInkTop - TRILL_ABOVE_STAFF_GAP_PX)
      );
    }
    // Signs under the line, in any voice.
    for (const state of this.#voiceRenderStates.values()) {
      for (const [i, x] of state.noteXPositions) {
        const signTopY = this.#markTopYs.get(state.elements[i]);
        if (
          signTopY !== undefined &&
          x + NOTE_SVG_WIDTH >= startX &&
          x <= endX
        ) {
          lift = Math.max(
            lift,
            TRILL_ABOVE_STAFF_BOTTOM_Y - (signTopY - TRILL_ABOVE_STAFF_GAP_PX)
          );
        }
      }
    }
    return lift;
  }

  // Draws each same-measure trill line (+ end-notch) and, in written mode,
  // the parenthesized trilling notehead.
  #redrawTrillLines(voiceKey: VoiceKey, remainingWidth?: number): void {
    const state = this.#voiceRenderStates.get(voiceKey);
    if (!state) {
      return;
    }
    const container = this.#containerFor(
      this.#trillLinesContainers,
      voiceKey,
      'trill-lines-container'
    );
    // Resizes re-run this without #renderNotes()'s clear.
    container.innerHTML = '';
    const width =
      remainingWidth ??
      this.transcribeContainer.getBoundingClientRect().width -
        this.describeEndX;

    for (const span of resolveTrillSpans(state.elements)) {
      const startElement = state.elements[span.startIndex] as
        | NoteElementType
        | ChordElementType;
      const resolvedTrillPitch = startElement.resolvedTrillPitch;

      // Overlap is checked from the sign's left edge, line or no line.
      const stemUp = state.stemDirections[span.startIndex] ?? true;
      const startNoteX = state.noteXPositions.get(span.startIndex) ?? 0;
      const signLeftOffset = trillSignLeftX(stemUp);
      const signStartX = startNoteX + signLeftOffset;
      const endX = span.hasLine
        ? this.#trillLineEndX(state, span, width)
        : signStartX + TRILL_SIGN_WIDTH_PX;
      const lift = this.#trillLineLift(voiceKey, signStartX, endX);
      startElement.trillSignExtraLift = lift;

      if (resolvedTrillPitch?.written === true) {
        this.#drawWrittenTrillNote(
          state,
          container,
          span.startIndex,
          span.writtenNoteAnchorIndex,
          resolvedTrillPitch
        );
      }

      if (!span.hasLine) {
        continue;
      }

      const startX = signStartX + TRILL_SIGN_WIDTH_PX + TRILL_SIGN_LINE_GAP_PX;
      const y = TRILL_ABOVE_STAFF_BOTTOM_Y - lift;

      const line = createTrillLineSvg({
        startX,
        endX,
        bottomY: y,
        double: span.double,
      });
      if (line) {
        container.appendChild(line);
      }
      if (span.stopped) {
        container.appendChild(createTrillNotchSvg(endX, y, span.double));
      }
    }

    this.#drawTrillFinishSlurs(state, container);
  }

  // Where the line/notch ends, given a resolved trill span.
  #trillLineEndX(
    state: VoiceRenderState,
    span: TrillLineSpan,
    width: number
  ): number {
    if (span.stopped) {
      // Cut short rather than running to the next notehead — stop just past
      // this trill's own last tied note.
      const lastNoteX = state.noteXPositions.get(span.lastTiedIndex) ?? width;
      return lastNoteX + NOTE_SVG_WIDTH;
    }
    if (span.endBeforeIndex !== null) {
      return (
        (state.noteXPositions.get(span.endBeforeIndex) ?? width) -
        TRILL_LINE_END_GAP_PX
      );
    }
    return width;
  }

  // Approximate rendered center X and precise head Y (staff space) of the
  // note/chord at `index` — the "to-next" trill-finish slur's far endpoint
  // (see #drawTrillFinishSlurs). Returns null for a rest (nothing to slur
  // to) or an out-of-range index.
  #referenceHeadPosition(
    state: VoiceRenderState,
    index: number
  ): { xCenter: number; y: number } | null {
    const element = state.elements[index];
    if (element === undefined || element.nodeName === MUSIC_REST_NODE) {
      return null;
    }
    const noteX = state.noteXPositions.get(index) ?? 0;
    const xCenter = noteX + NOTE_SVG_WIDTH / 2 + entryCenterShiftPx(element);
    if (isNoteNodeName(element.nodeName)) {
      const noteElement = element as NoteElementType;
      const rawY =
        state.noteStaffYCoords.get(noteElement) ??
        this.noteToYCoordinate(
          noteElement.note,
          noteElement.octave ?? 4,
          index
        );
      return {
        xCenter,
        y: STAFF_Y_PADDING + rawY - NOTE_HEAD_Y_OFFSET_CORRECTION,
      };
    }
    const chordElement = element as ChordElementType;
    const staffYCoords = state.chordStaffYCoords.get(chordElement) ?? [];
    if (staffYCoords.length === 0) {
      return null;
    }
    return {
      xCenter,
      y: STAFF_Y_PADDING + staffYCoords[0] - NOTE_HEAD_Y_OFFSET_CORRECTION,
    };
  }

  // Draws the "to-next" half of a trill-finish slur, which reaches the next
  // element; the note draws the "to-main" half. Recomputes the note's layout
  // rather than reading its DOM.
  #drawTrillFinishSlurs(
    state: VoiceRenderState,
    container: SVGSVGElement
  ): void {
    for (let i = 0; i < state.elements.length; i++) {
      const element = state.elements[i];
      if (
        !isNoteNodeName(element.nodeName) &&
        !isChordNodeName(element.nodeName)
      ) {
        continue;
      }
      const hostElement = element as NoteElementType | ChordElementType;
      const trillFinish = hostElement.trillFinish;
      if (trillFinish === null || trillFinish.length === 0) {
        continue;
      }
      if (
        hostElement.trillFinishSlur !== 'to-next' &&
        hostElement.trillFinishSlur !== 'both'
      ) {
        continue;
      }
      const nextIndex = i + 1;
      if (nextIndex >= state.elements.length) {
        continue;
      }
      const targetPosition = this.#referenceHeadPosition(state, nextIndex);
      if (targetPosition === null) {
        continue;
      }

      let referenceLetter: NoteLetter;
      let referenceOctave: Octave;
      if (isNoteNodeName(element.nodeName)) {
        const noteElement = element as NoteElementType;
        referenceLetter = noteElement.note[0] as NoteLetter;
        referenceOctave = noteElement.octave ?? 4;
      } else {
        const chordElement = element as ChordElementType;
        if (chordElement.notes.length === 0) {
          continue;
        }
        referenceLetter = chordElement.notes[0].value[0] as NoteLetter;
        referenceOctave = chordElement.notes[0].octave ?? 4;
      }

      const descriptors = buildGraceNoteDescriptors(
        trillFinish,
        hostElement.trillFinishOctave ?? [],
        referenceLetter,
        referenceOctave
      );
      applyResolvedGraceAccidentals(
        descriptors,
        hostElement.resolvedTrillFinishAccidentals
      );
      const layout = computeGraceLayout(descriptors);
      const lastLocalIndex = descriptors.length - 1;
      const hostX = state.noteXPositions.get(i) ?? 0;
      const ratio = entryScale(hostElement);
      const lastHeadX =
        hostX +
        NOTE_SVG_WIDTH +
        this.#augmentationDotFootprint(state, i) +
        GRACE_MAIN_GAP_PX +
        ratio * layout.headXCenters[lastLocalIndex];

      const lastPitch = trillFinish[lastLocalIndex];
      const lastOctave =
        (hostElement.trillFinishOctave ?? [])[lastLocalIndex] ??
        referenceOctave;
      const lastRawY = this.noteToYCoordinate(lastPitch, lastOctave, i);
      const lastHeadY =
        STAFF_Y_PADDING + lastRawY - NOTE_HEAD_Y_OFFSET_CORRECTION;

      const slur = createOrnamentConnectorSlur(
        lastHeadX,
        lastHeadY,
        ratio * TRILL_FINISH_HEAD_RY,
        targetPosition.xCenter,
        targetPosition.y,
        NOTE_HEAD_RADIUS_PX * 0.75,
        (state.elements[nextIndex] as NoteElementType | ChordElementType)
          .stemUp,
        this.#shownAccidentals(state, nextIndex).map(
          ({ accidental, headCenterY }) => {
            const { above, below } = accidentalVerticalExtent(accidental);
            return {
              ...this.#accidentalColumn(state, nextIndex),
              top: headCenterY - above,
              bottom: headCenterY + below,
            };
          }
        )
      );
      container.appendChild(slur);
    }
  }

  // Draws the small written trilling notehead — positioned after the anchor
  // note's own right edge (see rules/trillRules.ts's writtenNoteAnchorIndex
  // for why this can differ from the trill's own starting note), at the
  // resolved pitch's real staff Y.
  #drawWrittenTrillNote(
    state: VoiceRenderState,
    container: SVGSVGElement,
    startIndex: number,
    anchorIndex: number,
    resolvedTrillPitch: {
      letter: NoteLetter;
      accidental: AccidentalType | null;
      octave: Octave | null;
    }
  ): void {
    if (resolvedTrillPitch.octave === null) {
      return;
    }
    const anchorNoteX = state.noteXPositions.get(anchorIndex) ?? 0;
    const leftX =
      anchorNoteX +
      NOTE_SVG_WIDTH +
      this.#augmentationDotFootprint(state, anchorIndex) +
      TRILL_WRITTEN_NOTE_GAP_PX;
    const rawY = this.noteToYCoordinate(
      `${resolvedTrillPitch.letter}${accidentalSuffix(
        resolvedTrillPitch.accidental
      )}` as Note,
      resolvedTrillPitch.octave,
      startIndex
    );
    const centerY = STAFF_Y_PADDING + rawY - NOTE_HEAD_Y_OFFSET_CORRECTION;
    const { element } = createWrittenTrillNoteSvg({
      leftX,
      centerY,
      accidental: resolvedTrillPitch.accidental,
    });
    container.appendChild(element);
  }

  // Topmost Y of the accidentals above this voice's trill signs, or null with
  // none. A written trilling note draws its accidental beside its head.
  #trillAccidentalTopY(state: VoiceRenderState): number | null {
    const heights = state.elements.flatMap((element) => {
      const pitch =
        element.nodeName === MUSIC_REST_NODE
          ? null
          : (element as NoteElementType | ChordElementType).resolvedTrillPitch;
      if (!pitch || pitch.written || pitch.accidental === null) {
        return [];
      }
      const { above, below } = accidentalArrowOverhangs(pitch.accidental);
      return [
        Math.max(...Object.values(ACCIDENTAL_SYMBOL_HEIGHT)) + above + below,
      ];
    });
    return heights.length === 0
      ? null
      : TRILL_ABOVE_STAFF_BOTTOM_Y -
          TRILL_SIGN_HEIGHT_PX -
          TRILL_ACCIDENTAL_GAP_PX -
          Math.max(...heights) * TRILL_ACCIDENTAL_SCALE;
  }

  // An entry's shown accidentals and the container Y of their heads.
  #shownAccidentals(
    state: VoiceRenderState,
    index: number
  ): { accidental: AccidentalType; headCenterY: number }[] {
    const element = state.elements[index];
    const shown: [AccidentalType | null | undefined, number | undefined][] = [];
    if (isNoteNodeName(element.nodeName)) {
      const note = element as NoteElementType;
      shown.push([note.showAccidental, state.noteStaffYCoords.get(note)]);
    } else if (isChordNodeName(element.nodeName)) {
      const chord = element as ChordElementType;
      const staffYs = state.chordStaffYCoords.get(chord) ?? [];
      chord.noteAccidentals.forEach((accidental, tone) =>
        shown.push([accidental, staffYs[tone]])
      );
    }
    return shown.flatMap(([accidental, staffY]) =>
      accidental && staffY !== undefined
        ? [
            {
              accidental,
              headCenterY:
                STAFF_Y_PADDING + staffY - NOTE_HEAD_Y_OFFSET_CORRECTION,
            },
          ]
        : []
    );
  }

  // The x-span of an entry's accidentals, every column of a chord's included.
  #accidentalColumn(
    state: VoiceRenderState,
    index: number
  ): { left: number; right: number } {
    const x = state.noteXPositions.get(index) ?? 0;
    return {
      left: x - this.#accidentalExtent(state.elements[index]),
      right: x - ACCIDENTAL_NOTE_GAP,
    };
  }

  // The quarter-tone arrows this voice's own accidentals draw: which entry,
  // which way each points, and the container Y of its head and tip.
  #quarterToneArrows(state: VoiceRenderState): {
    index: number;
    up: boolean;
    headCenterY: number;
    tipY: number;
  }[] {
    return state.elements.flatMap((_, index) =>
      this.#shownAccidentals(state, index).flatMap(
        ({ accidental, headCenterY }) => {
          const quarterTone = quarterToneOf(accidental);
          if (quarterTone === null) {
            return [];
          }
          const up = quarterTone === 'up';
          const { above, below } = accidentalVerticalExtent(accidental);
          const tipY = up ? headCenterY - above : headCenterY + below;
          return [{ index, up, headCenterY, tipY }];
        }
      )
    );
  }

  // How far up or down (container Y) this voice's quarter-tone arrows and bend
  // targets reach on one side, or null with none there.
  #arrowAndBendReachY(state: VoiceRenderState, above: boolean): number | null {
    const tipYs = [
      ...this.#quarterToneArrows(state)
        .filter((arrow) => arrow.up === above)
        .map((arrow) => arrow.tipY),
      ...state.elements.flatMap(
        (_, index) => this.#bendTargetReachY(state, index, above) ?? []
      ),
      ...state.elements.flatMap((_, index) => {
        const ys = this.#contourYsOf(state, index);
        return ys.length === 0
          ? []
          : [above ? Math.min(...ys) : Math.max(...ys)];
      }),
      ...state.elements.flatMap((_, index) =>
        this.#slidesOf(state, index).map(({ slide, y }) => {
          const { height } = slideSizePx(slide.style);
          return above ? y - height : y + height;
        })
      ),
    ];
    if (tipYs.length === 0) {
      return null;
    }
    return above ? Math.min(...tipYs) : Math.max(...tipYs);
  }

  // The upper or lower edge (container Y) of entry `index`'s bend targets, or
  // null with none.
  #bendTargetReachY(
    state: VoiceRenderState,
    index: number,
    above: boolean
  ): number | null {
    const edges = this.#bendsOf(state, index).flatMap(
      ({ y, bend: { target } }) => {
        if (target === null) {
          return [];
        }
        const accidental =
          target.accidental === null
            ? { above: 0, below: 0 }
            : accidentalVerticalExtent(target.accidental);
        const reach = Math.max(
          BEND_TARGET_PARENTHESIS_HALF_HEIGHT_PX,
          CUE_SCALE * (above ? accidental.above : accidental.below)
        );
        return [y - target.steps * STAFF_Y_STEP + (above ? -reach : reach)];
      }
    );
    if (edges.length === 0) {
      return null;
    }
    return above ? Math.min(...edges) : Math.max(...edges);
  }

  // The boxes a beam of this voice keeps off so it doesn't touch an arrow.
  // Each spans the entry's whole accidental column, from the head to past the
  // arrow's tip.
  #arrowBeamObstacles(state: VoiceRenderState): BeamObstacle[] {
    return this.#quarterToneArrows(state).map(
      ({ index, up, headCenterY, tipY }) => {
        const clearTipY = tipY + (up ? -1 : 1) * ACCIDENTAL_ARROW_BEAM_GAP_PX;
        return {
          ...this.#accidentalColumn(state, index),
          top: Math.min(headCenterY, clearTipY),
          bottom: Math.max(headCenterY, clearTipY),
        };
      }
    );
  }

  // Conservative above-staff budget, before x-positions exist: the max over
  // voice keys.
  #estimateAboveStaffBudget(): number {
    let budget = 0;
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      budget = Math.max(
        budget,
        this.#estimateAboveStaffBudgetForVoice(voiceKey, state)
      );
    }
    return budget;
  }

  #estimateAboveStaffBudgetForVoice(
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): number {
    let budget = 0;

    const hasArpeggiandoText = state.elements.some(
      (element) =>
        (isNoteNodeName(element.nodeName) ||
          isChordNodeName(element.nodeName)) &&
        (element as NoteElementType | ChordElementType).arpeggiate === 'start'
    );
    if (hasArpeggiandoText) {
      const textTopY =
        STAFF_TOP_LINE_Y -
        ARPEGGIO_TEXT_ABOVE_STAFF_PX -
        ARPEGGIO_TEXT_FONT_SIZE;
      if (textTopY < 0) {
        budget = Math.max(budget, Math.ceil(-textTopY) + 2);
      }
    }

    // The upper dynamic letter of an arpeggio-hairpin sits above the chord's
    // top notehead — reserve room when it would otherwise poke past the SVG.
    for (const element of state.elements) {
      if (
        !isNoteNodeName(element.nodeName) &&
        !isChordNodeName(element.nodeName)
      ) {
        continue;
      }
      const el = element as NoteElementType | ChordElementType;
      // Only this element's own hairpin sits above its own staff; a cross-staff
      // partner's letters are drawn outside both staves by the measure overlay.
      if (footprintArpeggioHairpin(el, null) === null) {
        continue;
      }
      const effective =
        el.arpeggio ??
        el.impliedArpeggio ??
        (el.arpeggioFor !== null ? 'up' : null);
      const topMark =
        effective === 'down' ? el.arpeggioHairpinFrom : el.arpeggioHairpinTo;
      if (topMark === null) {
        continue;
      }
      const staffYs = isNoteNodeName(element.nodeName)
        ? [state.noteStaffYCoords.get(el as NoteElementType) ?? 0]
        : state.chordStaffYCoords.get(el as ChordElementType) ?? [0];
      const topHeadY =
        STAFF_Y_PADDING + Math.min(...staffYs) - NOTE_HEAD_Y_OFFSET_CORRECTION;
      const textTopY =
        topHeadY -
        ARPEGGIO_HAIRPIN_VERTICAL_OVERSHOOT_PX -
        ARPEGGIO_HAIRPIN_DYNAMIC_GAP_PX -
        DYNAMICS_FONT_SIZE;
      if (textTopY < 0) {
        budget = Math.max(budget, Math.ceil(-textTopY) + 2);
      }
    }

    for (const topY of [
      this.#trillAccidentalTopY(state),
      this.#arrowAndBendReachY(state, true),
    ]) {
      if (topY !== null && topY < 0) {
        budget = Math.max(budget, Math.ceil(-topY) + 2);
      }
    }

    // A trill can be lifted past another voice's up-stem content
    // (#trillLineLift). With no x-positions yet, reserve
    // for every other voice's whole up-stem reach.
    const hasTrillSpan = resolveTrillSpans(state.elements).length > 0;
    if (hasTrillSpan) {
      for (const otherState of this.#voiceRenderStates.values()) {
        const signTop = this.#markReachY(otherState, true);
        if (signTop === null) {
          continue;
        }
        const topY = signTop - TRILL_ABOVE_STAFF_GAP_PX - TRILL_SIGN_HEIGHT_PX;
        if (topY < 0) {
          budget = Math.max(budget, Math.ceil(-topY) + 2);
        }
      }
      for (const [otherKey, otherState] of this.#voiceRenderStates) {
        if (otherKey === voiceKey) {
          continue;
        }
        const upStemIndices = otherState.elements
          .map((_, i) => i)
          .filter((i) => otherState.stemDirections[i]);
        const extreme = this.#extremeStemTipY(otherState, upStemIndices, true);
        if (extreme === null) {
          continue;
        }
        const topY = extreme - TRILL_ABOVE_STAFF_GAP_PX - TRILL_SIGN_HEIGHT_PX;
        if (topY < 0) {
          budget = Math.max(budget, Math.ceil(-topY) + 2);
        }
      }
    }

    for (const labelTop of [
      this.#techniqueLabelTopY(voiceKey),
      this.#carriedTextTopY(),
    ]) {
      if (labelTop !== null && labelTop < 0) {
        budget = Math.max(budget, Math.ceil(-labelTop) + 2);
      }
    }

    for (const top of [
      this.#markReachY(state, true),
      this.#signInkTopOver(null, voiceKey),
    ]) {
      if (top !== null && top < 0) {
        budget = Math.max(budget, Math.ceil(-top) + 2);
      }
    }

    const breathMarkTop = this.#breathMarkTopY(voiceKey, state);
    if (breathMarkTop !== null && breathMarkTop < 0) {
      budget = Math.max(budget, Math.ceil(-breathMarkTop) + 2);
    }

    budget = Math.max(budget, this.#tupletVerticalOverflow(state, true));
    budget = Math.max(
      budget,
      this.#octaveSignVerticalOverflow(voiceKey, state, true)
    );

    // An up-stem voice's dynamics row sits above the staff, near the top
    // edge, so the glyph's ascent (DYNAMICS_FONT_SIZE) counts too.
    if (this.#dynamicsSidesInUse(voiceKey, state).has('above')) {
      const topY =
        this.#dynamicsBaselineForSide(voiceKey, state, 'above') -
        DYNAMICS_FONT_SIZE;
      if (topY < 0) {
        budget = Math.max(budget, Math.ceil(-topY) + 2);
      }
    }

    return budget;
  }

  // From attributes, since x-positions aren't known yet. Hairpins and
  // markings the measure moved count toward their forced side, or none when
  // the measure draws them.
  #dynamicsSidesInUse(
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): Set<DynamicsSide> {
    const defaultSide = this.#defaultDynamicsSide(voiceKey, state);
    const sides = new Set<DynamicsSide>();
    const add = (placement: DynamicsPlacement) => {
      if (placement !== 'measure') {
        sides.add(placement);
      }
    };
    for (const element of state.elements) {
      if (element.nodeName === MUSIC_REST_NODE) {
        continue;
      }
      const noteOrChord = element as INoteElement | IChordElement;
      const override = this.#crossStaffDynamicsOverrides?.get(
        element as NoteOrChordElementType
      );
      if (noteOrChord.dynamic !== null && !noteOrChord.dynamicShared) {
        add(override?.marking ?? defaultSide);
      }
      if (noteOrChord.graceDynamic !== null) {
        sides.add(defaultSide);
      }
      const startsHairpin =
        noteOrChord.crescendo === 'start' ||
        noteOrChord.decrescendo === 'start';
      const endsHairpin =
        noteOrChord.crescendo === 'end' || noteOrChord.decrescendo === 'end';
      if (
        startsHairpin ||
        noteOrChord.swell !== null ||
        (noteOrChord.dynamicEnd ?? null) !== null ||
        this.#swellContinuations.dynamicEnds.has(element)
      ) {
        add(override?.hairpin ?? defaultSide);
      } else if (endsHairpin && override === undefined) {
        sides.add(defaultSide);
      }
    }
    return sides;
  }

  // Below-staff mirror of #estimateAboveStaffBudget. An arpeggio-hairpin's
  // lower letter isn't counted.
  #estimateBelowStaffBudget(): number {
    let budget = 0;
    const phonemesBottom = this.#phonemesBottomY();
    if (
      phonemesBottom !== null &&
      phonemesBottom > STAFF_TRANSCRIPTION_HEIGHT
    ) {
      budget = Math.ceil(phonemesBottom - STAFF_TRANSCRIPTION_HEIGHT) + 2;
    }
    for (const { bottom } of [
      ...this.#placedBelowTexts,
      ...this.#carriedTechniqueTexts.filter(({ above }) => !above),
    ]) {
      if (bottom > STAFF_TRANSCRIPTION_HEIGHT) {
        budget = Math.max(
          budget,
          Math.ceil(bottom - STAFF_TRANSCRIPTION_HEIGHT) + 2
        );
      }
    }
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      budget = Math.max(budget, this.#tupletVerticalOverflow(state, false));
      budget = Math.max(
        budget,
        this.#octaveSignVerticalOverflow(voiceKey, state, false)
      );

      for (const bottomY of [
        this.#arrowAndBendReachY(state, false),
        this.#markReachY(state, false),
      ]) {
        if (bottomY !== null && bottomY > STAFF_TRANSCRIPTION_HEIGHT) {
          budget = Math.max(
            budget,
            Math.ceil(bottomY - STAFF_TRANSCRIPTION_HEIGHT) + 2
          );
        }
      }

      if (this.#dynamicsSidesInUse(voiceKey, state).has('below')) {
        const overflow =
          this.#dynamicsBaselineForSide(voiceKey, state, 'below') +
          HAIRPIN_OPEN_HEIGHT / 2 -
          STAFF_TRANSCRIPTION_HEIGHT;
        if (overflow > 0) {
          budget = Math.max(budget, Math.ceil(overflow) + 2);
        }
      }
    }
    return budget;
  }

  // How far a `stemUp`-side tuplet numeral overflows the staff's fixed edge.
  #tupletVerticalOverflow(state: VoiceRenderState, stemUp: boolean): number {
    const worstY = this.#tupletExtremeY(state, stemUp);
    if (worstY === null) {
      return 0;
    }
    return stemUp
      ? worstY < 0
        ? Math.ceil(-worstY) + 2
        : 0
      : worstY > STAFF_TRANSCRIPTION_HEIGHT
      ? Math.ceil(worstY - STAFF_TRANSCRIPTION_HEIGHT) + 2
      : 0;
  }

  // The extreme Y a `stemUp`-side tuplet numeral reaches, or null. Shared by
  // the budget and octave-sign placement so both match the drawn bracket.
  // `skipSharedBeamNumerals` leaves out a numeral hanging off a
  // double-stemmed beam across the gap.
  #tupletExtremeY(
    state: VoiceRenderState,
    stemUp: boolean,
    skipSharedBeamNumerals = false
  ): number | null {
    let extreme: number | null = null;

    for (const group of state.tupletGroups) {
      if (
        this.#isTupletSuppressed(group) ||
        this.#tupletBracketAbove(state, group) !== stemUp
      ) {
        continue;
      }
      if (
        skipSharedBeamNumerals &&
        group.indices.every(
          (i) =>
            state.elements[i].nodeName === MUSIC_REST_NODE ||
            state.externallyBeamedIndices.has(i)
        )
      ) {
        continue;
      }

      const worstY = this.#tupletGroupExtremeY(state, group, stemUp);

      extreme =
        extreme === null
          ? worstY
          : stemUp
          ? Math.min(extreme, worstY)
          : Math.max(extreme, worstY);
    }

    return extreme;
  }

  // The Y one tuplet group's numeral or bracket reaches on the `stemUp`
  // side: its fixed staff clearance or its stems' and beams' reach,
  // whichever is further out.
  #tupletGroupExtremeY(
    state: VoiceRenderState,
    group: TupletGroup,
    stemUp: boolean
  ): number {
    const label = tupletLabelExtents(tupletDisplayOf(group), stemUp);
    // How much further than the numeral alone the label reaches outward.
    const farExtra = label.far - TUPLET_NUMERAL_FONT_SIZE / 2;
    const nominalY = stemUp
      ? STAFF_TOP_LINE_Y -
        STAFF_Y_PADDING -
        TUPLET_STAFF_CLEARANCE_PX -
        TUPLET_HOOK_LENGTH_PX -
        TUPLET_NUMERAL_FONT_SIZE -
        farExtra
      : STAFF_BOTTOM_LINE_Y +
        STAFF_Y_PADDING +
        TUPLET_STAFF_CLEARANCE_PX +
        TUPLET_HOOK_LENGTH_PX +
        TUPLET_NUMERAL_FONT_SIZE +
        farExtra;

    const extremeStemTipY =
      this.#tupletSideOverride(state, group) === null
        ? this.#extremeStemTipY(state, group.indices, stemUp)
        : this.#forcedSideTupletExtremeY(state, group, stemUp);

    // Mirrors tupletRules.ts#computeTupletBracketGeometry: a fully beamed
    // group hangs its numeral off the beam; any other draws a bracket past
    // the stem tips with the numeral centred on it.
    const bracketOmitted =
      this.#tupletSideOverride(state, group) === null &&
      group.element.bracket !== 'always' &&
      group.indices.every(
        (i) =>
          state.beamedIndices.has(i) &&
          state.elements[i].nodeName !== MUSIC_REST_NODE
      );
    const numeralOffset = bracketOmitted
      ? label.near + TUPLET_NUMERAL_BEAM_GAP_PX + BEAM_THICKNESS_PX + farExtra
      : Math.max(
          TUPLET_STAFF_CLEARANCE_PX + TUPLET_HOOK_LENGTH_PX,
          label.near + TUPLET_NUMERAL_BEAM_GAP_PX
        ) + label.far;
    const beamDerivedY =
      extremeStemTipY !== null
        ? stemUp
          ? extremeStemTipY - numeralOffset
          : extremeStemTipY + numeralOffset
        : nominalY;

    return stemUp
      ? Math.min(nominalY, beamDerivedY)
      : Math.max(nominalY, beamDerivedY);
  }

  // How far sopra (`above`) or bassa octave rows overflow the staff's fixed
  // edge, from #octaveSignRowY so it matches what is drawn.
  #octaveSignVerticalOverflow(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    above: boolean
  ): number {
    let overflow = 0;
    const { spans } = resolveOctaveSpans(state.elements);
    const rows = [
      ...this.#octaveRunLayouts(spans, voiceKey, state).map(({ run, y }) => ({
        raisesPitch: isOctaveRaise(run.amount),
        rowY: y,
      })),
      // A line only passing over this voice is drawn by the composition.
      ...[...(this.#octaveContinuations ?? [])]
        .filter(
          ([element, row]) =>
            !row.starts &&
            state.elements.includes(element as NoteChordOrRestElementType)
        )
        .map(([, row]) => row),
    ];
    for (const { raisesPitch, rowY } of rows) {
      if (raisesPitch !== above) {
        continue;
      }
      if (raisesPitch && rowY < 0) {
        overflow = Math.max(overflow, Math.ceil(-rowY) + 2);
      } else if (!raisesPitch && rowY > STAFF_TRANSCRIPTION_HEIGHT) {
        overflow = Math.max(
          overflow,
          Math.ceil(rowY - STAFF_TRANSCRIPTION_HEIGHT) + 2
        );
      }
    }
    return overflow;
  }

  // The topmost Y this voice's other above-staff decorations reach, or null;
  // an octave sign sits outside it.
  #otherAboveStaffDecorationTopY(
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): number | null {
    let top: number | null = null;
    const consider = (y: number): void => {
      top = top === null ? y : Math.min(top, y);
    };

    const hasArpeggiandoText = state.elements.some(
      (element) =>
        (isNoteNodeName(element.nodeName) ||
          isChordNodeName(element.nodeName)) &&
        (element as NoteElementType | ChordElementType).arpeggiate === 'start'
    );
    if (hasArpeggiandoText) {
      consider(
        STAFF_TOP_LINE_Y -
          ARPEGGIO_TEXT_ABOVE_STAFF_PX -
          ARPEGGIO_TEXT_FONT_SIZE
      );
    }

    for (const element of state.elements) {
      if (
        !isNoteNodeName(element.nodeName) &&
        !isChordNodeName(element.nodeName)
      ) {
        continue;
      }
      const el = element as NoteElementType | ChordElementType;
      if (footprintArpeggioHairpin(el, null) === null) {
        continue;
      }
      const effective =
        el.arpeggio ??
        el.impliedArpeggio ??
        (el.arpeggioFor !== null ? 'up' : null);
      const topMark =
        effective === 'down' ? el.arpeggioHairpinFrom : el.arpeggioHairpinTo;
      if (topMark === null) {
        continue;
      }
      const staffYs = isNoteNodeName(element.nodeName)
        ? [state.noteStaffYCoords.get(el as NoteElementType) ?? 0]
        : state.chordStaffYCoords.get(el as ChordElementType) ?? [0];
      const topHeadY =
        STAFF_Y_PADDING + Math.min(...staffYs) - NOTE_HEAD_Y_OFFSET_CORRECTION;
      consider(
        topHeadY -
          ARPEGGIO_HAIRPIN_VERTICAL_OVERSHOOT_PX -
          ARPEGGIO_HAIRPIN_DYNAMIC_GAP_PX -
          DYNAMICS_FONT_SIZE
      );
    }

    for (const topY of [
      this.#trillAccidentalTopY(state),
      this.#arrowAndBendReachY(state, true),
    ]) {
      if (topY !== null) {
        consider(topY);
      }
    }

    const hasTrillSpan = resolveTrillSpans(state.elements).length > 0;
    if (hasTrillSpan) {
      for (const [otherKey, otherState] of this.#voiceRenderStates) {
        if (otherKey === voiceKey) {
          continue;
        }
        const upStemIndices = otherState.elements
          .map((_, i) => i)
          .filter((i) => otherState.stemDirections[i]);
        const extreme = this.#extremeStemTipY(otherState, upStemIndices, true);
        if (extreme === null) {
          continue;
        }
        consider(extreme - TRILL_ABOVE_STAFF_GAP_PX - TRILL_SIGN_HEIGHT_PX);
      }
    }

    const tupletTop = this.#tupletExtremeY(state, true, true);
    if (tupletTop !== null) {
      consider(tupletTop);
    }

    for (const [labelKey, labelState] of this.#voiceRenderStates) {
      for (const markTop of [
        this.#techniqueLabelTopY(labelKey),
        this.#breathMarkTopY(labelKey, labelState),
      ]) {
        if (markTop !== null) {
          consider(markTop);
        }
      }
    }
    const carriedTop = this.#carriedTextTopY();
    if (carriedTop !== null) {
      consider(carriedTop);
    }

    if (this.#dynamicsSidesInUse(voiceKey, state).has('above')) {
      consider(
        this.#dynamicsBaselineForSide(voiceKey, state, 'above') -
          DYNAMICS_FONT_SIZE
      );
    }

    return top;
  }

  // Below-staff mirror of #otherAboveStaffDecorationTopY (tuplets, quarter-tone
  // arrows and dynamics only, like #estimateBelowStaffBudget).
  #otherBelowStaffDecorationBottomY(
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): number | null {
    let bottom: number | null = null;

    const tupletBottom = this.#tupletExtremeY(state, false, true);
    if (tupletBottom !== null) {
      bottom = tupletBottom;
    }

    const arrowBottom = this.#arrowAndBendReachY(state, false);
    if (arrowBottom !== null) {
      bottom = bottom === null ? arrowBottom : Math.max(bottom, arrowBottom);
    }

    for (const text of [
      ...this.#placedBelowTexts,
      ...this.#carriedTechniqueTexts.filter(({ above }) => !above),
    ]) {
      bottom = bottom === null ? text.bottom : Math.max(bottom, text.bottom);
    }

    if (this.#dynamicsSidesInUse(voiceKey, state).has('below')) {
      const dynamicsBottom = this.#dynamicsBaselineForSide(
        voiceKey,
        state,
        'below'
      );
      bottom =
        bottom === null ? dynamicsBottom : Math.max(bottom, dynamicsBottom);
    }

    return bottom;
  }

  // Which side a tuplet group's bracket is forced to, if any — read by both
  // the render pass and #tupletExtremeY so the reserved space and the drawn
  // bracket agree. A cross-staff role outranks the wrapper's own `placement`,
  // since the measure already folded both wrappers' placement into it. With
  // lyrics below, a single voice's bracket keeps above.
  #tupletSideOverride(
    state: VoiceRenderState,
    group: TupletGroup
  ): TupletPlacement | null {
    const role = this.#crossStaffTupletRoles?.get(group.element);
    if (role !== undefined) {
      return role.rendering === 'suppressed' ? null : role.rendering;
    }
    const { placement } = group.element;
    return placement === null &&
      this.lyricsBelow &&
      state.direction === null &&
      !resolveTupletBracketAbove(group.indices, state.stemDirections, null)
      ? 'above'
      : placement;
  }

  #isTupletSuppressed(group: TupletGroup): boolean {
    return (
      this.#crossStaffTupletRoles?.get(group.element)?.rendering ===
      'suppressed'
    );
  }

  #tupletBracketAbove(state: VoiceRenderState, group: TupletGroup): boolean {
    return resolveTupletBracketAbove(
      group.indices,
      state.stemDirections,
      this.#tupletSideOverride(state, group)
    );
  }

  // Mirrors computeTupletBracketGeometry's forced-side clamp: a note whose
  // stem points toward the bracket contributes its stem tip, any other its
  // notehead edge.
  #forcedSideTupletExtremeY(
    state: VoiceRenderState,
    group: TupletGroup,
    above: boolean
  ): number | null {
    let extreme: number | null = null;
    for (const i of group.indices) {
      const y =
        state.stemDirections[i] === above
          ? naturalStemTipY(
              i,
              state.elements,
              state.stemDirections,
              state.noteStaffYCoords,
              state.chordStaffYCoords,
              state.unbeamedStemTipExtensionsPx[i] +
                state.tremoloInkPastStemPx[i]
            )
          : noteheadEdgeY(
              i,
              state.elements,
              state.noteStaffYCoords,
              state.chordStaffYCoords,
              above
            );
      if (y === null) {
        continue;
      }
      extreme =
        extreme === null
          ? y
          : above
          ? Math.min(extreme, y)
          : Math.max(extreme, y);
    }
    return extreme;
  }

  #extremeStemTipY(
    state: VoiceRenderState,
    indices: Iterable<number>,
    stemUp: boolean
  ): number | null {
    let extreme = stemUp ? Infinity : -Infinity;
    let anyResolved = false;
    for (const i of indices) {
      if (state.elements[i].nodeName === MUSIC_REST_NODE) {
        continue;
      }
      const staffY = getStaffYForIndex(
        i,
        state.elements,
        state.stemDirections,
        state.noteStaffYCoords,
        state.chordStaffYCoords
      );
      if (staffY === null) {
        continue;
      }
      const tipY = stemTipYFromStaffY(
        staffY,
        stemUp,
        state.stemDirections[i] === stemUp
          ? state.unbeamedStemTipExtensionsPx[i] + state.tremoloInkPastStemPx[i]
          : 0
      );
      extreme = stemUp ? Math.min(extreme, tipY) : Math.max(extreme, tipY);
      anyResolved = true;
    }
    return anyResolved ? extreme : null;
  }

  // With several voices, each voice's dynamics sit on its stem side. A single
  // voice and the synthetic tracks stay below.
  #dynamicsPlacedAbove(voiceKey: VoiceKey, state: VoiceRenderState): boolean {
    return (
      this.lyricsBelow ||
      (typeof voiceKey === 'number' && state.direction === 'up')
    );
  }

  /**
   * Whether lyrics stand below the stave, so every voice's dynamics and a
   * single voice's tuplet brackets go above.
   */
  protected get lyricsBelow(): boolean {
    return false;
  }

  /**
   * How far (local px) this staff's slurs and ties are expected to reach below
   * its notes; they are drawn over it, outside its own ink. Null with none.
   */
  protected get connectorsBottomY(): number | null {
    const ys = [...this.#voiceRenderStates.values()].flatMap((state) => [
      this.#slurReachY(state, false),
      ...state.elements.map((_, i) => this.#tieReachY(state, i, false)),
    ]);
    return ys.reduce(
      (lowest, y) => (y === null ? lowest : Math.max(y, lowest ?? y)),
      null
    );
  }

  /** The side of the stave `element`'s own dynamics and hairpins go. */
  dynamicsSideOf(element: Element): DynamicsSide {
    const [first] = this.#voiceRenderStates;
    const [voiceKey, state] =
      [...this.#voiceRenderStates].find(([, { elements }]) =>
        elements.includes(element as NoteChordOrRestElementType)
      ) ??
      first ??
      [];
    return voiceKey === undefined || state === undefined
      ? this.lyricsBelow
        ? 'above'
        : 'below'
      : this.#defaultDynamicsSide(voiceKey, state);
  }

  /**
   * The dynamics row this staff's own music needs on one side, in local
   * coordinates: the voices whose dynamics go there, else all of them.
   */
  ownDynamicsRowY(side: DynamicsSide): number {
    const states = [...this.#voiceRenderStates];
    const onSide = states.filter(
      ([voiceKey, state]) => this.#defaultDynamicsSide(voiceKey, state) === side
    );
    const above = side === 'above';
    return (onSide.length > 0 ? onSide : states).reduce(
      (row, [, state]) =>
        outermost([row, this.#dynamicsBaselineFor(state, above)], above),
      above ? DYNAMICS_ABOVE_BASELINE_Y : DYNAMICS_BASELINE_Y
    );
  }

  /** A row of `ownDynamicsRowY` in client coordinates. */
  dynamicsRowToClientY(y: number): number {
    const [first] = this.#voiceRenderStates;
    return first === undefined
      ? this.transcribeContainer.getBoundingClientRect().top + y
      : this.#dynamicsLocalToClientY(first[0], y);
  }

  /**
   * Set by the ancestor <music-composition>: the row (local coordinates) shared
   * with the bars a hairpin joins this one to, so it is level with the
   * markings at its ends. Compared by content.
   */
  get sharedDynamicsRows(): SharedDynamicsRows {
    return this.#sharedDynamicsRows;
  }

  set sharedDynamicsRows(value: SharedDynamicsRows) {
    const current = this.#sharedDynamicsRows;
    const unchanged = (['above', 'below'] as const).every((side) => {
      const [from, to] = [current[side], value[side]];
      return from === undefined || to === undefined
        ? from === to
        : Math.abs(from - to) < DYNAMICS_ROW_EPSILON_PX;
    });
    if (unchanged) {
      return;
    }
    this.#sharedDynamicsRows = value;
    this.#renderNotes();
  }

  // Container px to client px and back, through the technique-label layer.
  #labelMatrix(): { a: number; d: number; e: number; f: number } {
    const container = this.#techniqueLabelContainers.values().next().value;
    const matrix = container?.getScreenCTM?.();
    if (matrix) {
      return matrix;
    }
    const rect = this.transcribeContainer.getBoundingClientRect();
    return { a: 1, d: 1, e: rect.left + this.describeEndX, f: rect.top };
  }

  #rectToClient<T extends PlacedAboveStaffRect>(rect: T): T {
    const { a, d, e, f } = this.#labelMatrix();
    return {
      ...rect,
      left: a * rect.left + e,
      right: a * rect.right + e,
      top: d * rect.top + f,
      bottom: d * rect.bottom + f,
    };
  }

  #rectToLocal<T extends PlacedAboveStaffRect>(rect: T): T {
    const { a, d, e, f } = this.#labelMatrix();
    return {
      ...rect,
      left: (rect.left - e) / a,
      right: (rect.right - e) / a,
      top: (rect.top - f) / d,
      bottom: (rect.bottom - f) / d,
    };
  }

  /**
   * This staff's technique texts as placed (client px), for the ancestor
   * <music-composition>'s run-on pass.
   */
  techniqueTextPlacements(): TechniqueTextPlacement[] {
    return [
      ...this.#placedTechniqueLabels
        .filter(({ label }) => label.kind === 'text')
        .map((placed) => ({ ...placed, above: true })),
      ...this.#placedBelowTexts.map((placed) => ({ ...placed, above: false })),
    ].map(({ element, above, left, right, top, bottom }) =>
      this.#rectToClient({ element, above, left, right, top, bottom })
    );
  }

  /** The right end (client px) of this staff's notes area. */
  get notesAreaClientRight(): number {
    const { a, e } = this.#labelMatrix();
    return a * this.#notesAreaEndX + e;
  }

  /**
   * The outermost ink (client Y) toward one side under a client span, or
   * null with none: what a technique text of an earlier bar clears.
   */
  techniqueTextInkY(
    span: { left: number; right: number },
    above: boolean
  ): number | null {
    const local = this.#rectToLocal({ ...span, top: 0, bottom: 0 });
    const ys: number[] = [];
    for (const [voiceKey, state] of this.#voiceRenderStates) {
      for (const j of state.noteXPositions.keys()) {
        const y = this.#inkTopUnderLabel(voiceKey, state, j, local, above);
        if (y !== null) {
          ys.push(y);
        }
      }
    }
    const connector = this.#connectorTopUnderLabel(local, above);
    if (connector !== null) {
      ys.push(connector);
    }
    const y = outermostOrNull(ys, above);
    if (y === null) {
      return null;
    }
    const { d, f } = this.#labelMatrix();
    return d * y + f;
  }

  /**
   * Called by the ancestor <music-composition> (client px): how far each
   * technique text may run on over later bars of its row and the ink under it
   * there, the texts of earlier bars running on over this staff, and the
   * row's right end, which a `dynamic-text` runs on to. Compared by content in
   * local px; re-lays out and returns true on a change.
   */
  applyTechniqueTextRunOn(
    runOn: ReadonlyMap<Element, TechniqueTextRunOn> | null,
    carried: readonly CarriedTechniqueText[],
    rowRight: number | null = null
  ): boolean {
    const { a, d, e, f } = this.#labelMatrix();
    const localRowRight = rowRight === null ? null : (rowRight - e) / a;
    const localRunOn =
      runOn === null || runOn.size === 0
        ? null
        : new Map(
            [...runOn].map(([element, { maxRight, inkY }]) => [
              element,
              {
                maxRight: (maxRight - e) / a,
                inkY: inkY === null ? null : (inkY - f) / d,
              },
            ])
          );
    const localCarried = carried.map((rect) => this.#rectToLocal(rect));
    const near = (x: number | null, y: number | null): boolean =>
      x === null || y === null ? x === y : Math.abs(x - y) < 0.5;
    const current = this.#techniqueTextRunOn;
    const sameRunOn =
      (current?.size ?? 0) === (localRunOn?.size ?? 0) &&
      [...(current ?? [])].every(([element, entry]) => {
        const next = localRunOn?.get(element);
        return (
          next !== undefined &&
          near(next.maxRight, entry.maxRight) &&
          near(next.inkY, entry.inkY)
        );
      });
    const sameCarried =
      this.#carriedTechniqueTexts.length === localCarried.length &&
      this.#carriedTechniqueTexts.every(
        (rect, k) =>
          rect.above === localCarried[k].above &&
          (['left', 'right', 'top', 'bottom'] as const).every((edge) =>
            near(rect[edge], localCarried[k][edge])
          )
      );
    // The row's end only moves a `dynamic-text`, so a staff with none keeps
    // it without re-laying out.
    const rowRightMatters =
      !near(localRowRight, this.#rowRightX) && this.#hasDynamicText();
    this.#rowRightX = localRowRight;
    if (sameRunOn && sameCarried && !rowRightMatters) {
      return false;
    }
    this.#techniqueTextRunOn = localRunOn;
    this.#carriedTechniqueTexts = localCarried;
    this.#renderNotes();
    return true;
  }

  #hasDynamicText(): boolean {
    return [...this.#voiceRenderStates.values()].some((state) =>
      state.elements.some(
        (element) =>
          element.nodeName !== MUSIC_REST_NODE &&
          ((element as NoteOrChordElementType).dynamicText ?? null) !== null
      )
    );
  }

  protected override get borrowedInkBands(): readonly VerticalBand[] {
    return this.#carriedTechniqueTexts.map((rect) => this.#rectToClient(rect));
  }

  #dynamicsLocalToClientY(voiceKey: VoiceKey, y: number): number {
    const matrix = this.#dynamicsContainers.get(voiceKey)?.getScreenCTM?.();
    if (matrix) {
      return matrix.d * y + matrix.f;
    }
    return this.transcribeContainer.getBoundingClientRect().top + y;
  }

  #defaultDynamicsSide(
    voiceKey: VoiceKey,
    state: VoiceRenderState
  ): DynamicsSide {
    return this.#dynamicsPlacedAbove(voiceKey, state) ? 'above' : 'below';
  }

  #markingPlacement(
    element: NoteOrChordElementType,
    defaultSide: DynamicsSide
  ): DynamicsPlacement {
    return (
      this.#crossStaffDynamicsOverrides?.get(element)?.marking ?? defaultSide
    );
  }

  #hairpinPlacement(
    pair: HairpinPair,
    defaultSide: DynamicsSide
  ): DynamicsPlacement {
    return (
      this.#crossStaffDynamicsOverrides?.get(pair.startElement)?.hairpin ??
      defaultSide
    );
  }

  // An end whose start sits on the other staff, or in another measure, is
  // expected whenever an ancestor can see both — only a staff on its own
  // (or alone in its measure) treats it as an authoring mistake.
  #hairpinsCanLeaveStaff(): boolean {
    const measure = this.closest(MUSIC_MEASURE);
    const hasSiblingStaff =
      measure !== null &&
      Array.from<Element>(measure.children).filter((child) =>
        isStaffNodeName(child.nodeName)
      ).length > 1;
    return this.closest(MUSIC_COMPOSITION) !== null || hasSiblingStaff;
  }

  #pairVoiceHairpins(state: VoiceRenderState) {
    return pairHairpinsWithLeftovers(state.elements, state.noteXPositions, {
      warnOrphans: !this.#hairpinsCanLeaveStaff(),
    });
  }

  #warnSwellOnce(element: NoteOrChordElementType, message: string): void {
    if (!this.#warnedSwells.has(element)) {
      this.#warnedSwells.add(element);
      console.warn(message, element);
    }
  }

  // An unmatched hairpin end draws nothing on a staff on its own, so only one
  // an ancestor may complete rules a swell out.
  #conflictingSwells(
    state: VoiceRenderState,
    pairing: ReturnType<typeof pairHairpinsWithLeftovers>,
    owners: readonly SwellOwner[]
  ): ReadonlySet<NoteOrChordElementType> {
    return new Set(
      swellConflicts(
        state.elements,
        owners,
        pairing.pairs,
        this.#hairpinsCanLeaveStaff()
          ? [...pairing.unpairedStarts, ...pairing.orphanEnds]
          : []
      )
    );
  }

  // One row per voice and side, so several dynamics line up; every voice's
  // where they all go above, and the bars' a hairpin joins.
  #dynamicsBaselineForSide(
    voiceKey: VoiceKey,
    state: VoiceRenderState,
    side: DynamicsSide
  ): number {
    const above = side === 'above';
    const own =
      this.lyricsBelow && above
        ? this.ownDynamicsRowY(side)
        : this.#dynamicsBaselineFor(state, above);
    const shared =
      side === this.#defaultDynamicsSide(voiceKey, state)
        ? this.#sharedDynamicsRows[side]
        : undefined;
    return shared === undefined ? own : outermost([own, shared], above);
  }

  // The voice's own row toward one side, clear of everything it draws there.
  #dynamicsBaselineFor(state: VoiceRenderState, above: boolean): number {
    return dynamicsRowY({
      above,
      inkYs: [
        ...state.elements.flatMap((_, i) =>
          [
            this.#entryInkY(state, i, above),
            this.#restInkY(state, i, above),
            ...this.#entryLeftInkYs(state, i, above),
          ].filter((y): y is number => y !== null)
        ),
        ...(above
          ? []
          : [
              ...this.#placedBelowTexts,
              ...this.#carriedTechniqueTexts.filter((text) => !text.above),
            ].map(({ bottom }) => bottom)),
        ...(above ? [] : [this.#phonemesBottomY() ?? []].flat()),
      ],
      curveYs: [
        this.#slurReachY(state, above),
        this.#tupletExtremeY(state, above, true),
        this.#arrowAndBendReachY(state, above),
        ...state.elements.map((_, i) => this.#tieReachY(state, i, above)),
      ].filter((y): y is number => y !== null),
    });
  }

  // How far entry i's accidentals and grace notes reach toward one side.
  #entryLeftInkYs(
    state: VoiceRenderState,
    i: number,
    above: boolean
  ): (number | null)[] {
    if (state.elements[i].nodeName === MUSIC_REST_NODE) {
      return [];
    }
    return [
      ...this.#shownAccidentals(state, i).map(({ accidental, headCenterY }) => {
        const extent = accidentalVerticalExtent(accidental);
        return above ? headCenterY - extent.above : headCenterY + extent.below;
      }),
      this.#graceInkY(state, i, above),
    ];
  }

  // How far this voice's same-staff slurs may reach toward one side: past
  // their notes' heads and the marks they enclose, plus the arc. Slurs are
  // drawn after the dynamics row, so it clears this estimate. Null with no
  // slur on that side.
  #slurReachY(state: VoiceRenderState, placeAbove: boolean): number | null {
    const ys = this.#slurReaches(state, placeAbove).map(({ y }) => y);
    if (ys.length === 0) {
      return null;
    }
    return placeAbove ? Math.min(...ys) : Math.max(...ys);
  }

  // Each of those slurs' own reach, by the entries it covers.
  #slurReaches(
    state: VoiceRenderState,
    placeAbove: boolean
  ): { startIndex: number; endIndex: number; y: number }[] {
    const roles = state.elements.map((element) =>
      element.nodeName === MUSIC_REST_NODE
        ? null
        : (element as NoteOrChordElementType).slur ?? null
    );
    // Nested slurs first: an enclosing slur rides outside them.
    const spans = slurSpans(roles).sort(
      (a, b) => a.nestingLevel - b.nestingLevel
    );
    const reached: { startIndex: number; endIndex: number; y: number }[] = [];
    const belowSpans: SlurSpan[] = [];
    for (const span of spans) {
      const stems = state.elements.flatMap((element, i) =>
        i < span.startIndex ||
        i > span.endIndex ||
        element.nodeName === MUSIC_REST_NODE
          ? []
          : [
              {
                stemUp: state.stemDirections[i],
                beamed: (element as NoteOrChordElementType).noFlags,
              },
            ]
      );
      if (stems.length === 0) {
        continue;
      }
      const side = pickSlurSide(
        stems,
        belowSpans.some(
          (inner) =>
            inner.startIndex >= span.startIndex &&
            inner.endIndex <= span.endIndex
        ),
        voiceSideOf(state)
      );
      if (side === 'below') {
        belowSpans.push(span);
      }
      if (side !== (placeAbove ? 'above' : 'below')) {
        continue;
      }
      const entries: SlurReachEntry[] = [];
      for (let i = span.startIndex; i <= span.endIndex; i++) {
        const element = state.elements[i];
        if (element.nodeName === MUSIC_REST_NODE) {
          continue;
        }
        const headYs = isNoteNodeName(element.nodeName)
          ? [state.noteStaffYCoords.get(element as NoteElementType)]
          : state.chordStaffYCoords.get(element as ChordElementType) ?? [];
        const resolved = headYs.filter((y): y is number => y !== undefined);
        if (resolved.length === 0) {
          continue;
        }
        const headY = placeAbove
          ? Math.min(...resolved)
          : Math.max(...resolved);
        // Marks sit opposite the stem.
        const marksOnSide = state.stemDirections[i] !== placeAbove;
        const noteOrChord = element as NoteOrChordElementType;
        const headCenterY =
          STAFF_Y_PADDING + headY - NOTE_HEAD_Y_OFFSET_CORRECTION;
        entries.push({
          headCenterY,
          markDepthPx: marksOnSide
            ? articulationStackDepth(
                noteOrChord.articulation,
                noteOrChord.stress
              ) * NOTE_SCALE
            : 0,
          stemDepthPx:
            state.stemDirections[i] === placeAbove
              ? Math.abs(
                  (this.#extremeStemTipY(state, [i], placeAbove) ??
                    headCenterY) - headCenterY
                )
              : 0,
          inkDepthPx: Math.max(
            NOTE_HEAD_RADIUS_PX,
            ...this.#shownAccidentals(state, i).map((shown) => {
              const { above, below } = accidentalVerticalExtent(
                shown.accidental
              );
              return placeAbove
                ? headCenterY - (shown.headCenterY - above)
                : shown.headCenterY + below - headCenterY;
            })
          ),
          index: i,
        });
      }
      const reach = estimatedSlurReachY({
        entries,
        side: placeAbove ? 'above' : 'below',
        nestingLevel: span.nestingLevel,
        noteheadOffsetPx: SLUR_NOTEHEAD_OFFSET_PX,
        markClearancePx: SLUR_ARTICULATION_CLEARANCE_PX,
        noteClearancePx: SLUR_NOTE_CLEARANCE_PX,
        stemClearancePx: SLUR_BEYOND_BEAM_CLEARANCE_PX,
        baseBulgePx: DEFAULT_BULGE_HEIGHT,
        bulgeStepPx: BULGE_STEP_PX,
        maxExtraBulgePx: SLUR_MAX_EXTRA_BULGE_PX,
        enclosedReachY: reached
          .filter(
            (inner) =>
              inner.startIndex >= span.startIndex &&
              inner.endIndex <= span.endIndex
          )
          .reduce<number | null>(
            (outermost, inner) =>
              outermost === null
                ? inner.y
                : placeAbove
                ? Math.min(outermost, inner.y)
                : Math.max(outermost, inner.y),
            null
          ),
        nestedGapPx: SLUR_NESTED_CLEARANCE_PX,
      });
      if (reach !== null) {
        reached.push({
          startIndex: span.startIndex,
          endIndex: span.endIndex,
          y: reach,
        });
      }
    }
    return reached;
  }

  // Runs with no notes too: the describe area and viewBox must still track
  // the width.
  onStaffResize() {
    this.#spaceElements();
    this.dispatchEvent(
      new CustomEvent(STAFF_EVENTS.NOTES_POSITIONED, {
        bubbles: true,
        composed: true,
      })
    );
    this.drawConnectorsWhenStandalone();
    this.onNotesLaidOut();
  }
}
