import {
  type RepeatEvent,
  repeatPickupWarning,
  resolveBarlineJunction,
  type ResolvedEndBarline,
  resolveEndBarline,
  resolveRepeatSpans,
  type StartRepeatMode,
} from '../rules/barlineRules';
import type { ObstacleRect } from '../rules/connectorPlacementRules';
import {
  dynamicTextHalfWidth,
  dynamicTextTrailingPx,
  type HairpinEndpoint,
  type HairpinSegment,
  pairHairpinsWithLeftovers,
  pairSharedHairpinsAcrossStaves,
  resolveHairpinSegments,
  resolveSwellOwners,
  resolveSwellSegments,
  swellConflicts,
  swellGapForPhonemes,
  swellMidpoint,
  type SwellPiece,
  type SwellRow,
} from '../rules/dynamicsRules';
import {
  type EndingGroup,
  type EndingMeasureInput,
  type EndingSegment,
  resolveEndingNumberLabels,
  resolveEndings,
  resolveEndingSegments,
} from '../rules/endingRules';
import {
  flutterEntryOf,
  missingFlutterCancelWarning,
  resolveFlutterPassages,
} from '../rules/flutterTongueRules';
import {
  type BarSpan,
  type DynamicsSide,
  dynamicTextCenterClearOfStems,
  type HairpinEndpointText,
  joinBarSpans,
  resolveSharedHairpinY,
  type SharedDynamicsRows,
} from '../rules/hairpinPlacementRules';
import { harmonicSeriesSpans } from '../rules/harmonicSeriesRules';
import {
  type EndWarnings,
  type KeyChange,
  keySignatureEquals,
  type KeySignatureState,
  mergeEndWarnings,
} from '../rules/keySignatureChangeRules';
import { signBlock } from '../rules/markStackRules';
import {
  isOctaveRaise,
  type OctaveMeasureBoundary,
  type OctaveSpan,
  resolveOctaveContinuationSegments,
  resolveOctaveSpans,
} from '../rules/octaveRules';
import {
  parsePhonemes,
  phonemeArrow,
  resolvePhonemeRuns,
} from '../rules/phonemeRules';
import {
  type BoundaryState,
  type Component,
  type DescribeReminder,
  resolveRepeatWarnings,
} from '../rules/repeatWarningRules';
import {
  signArrowSegments,
  type SignBox,
  signLineSpans,
} from '../rules/signRules';
import type { MarkerBeat } from '../rules/streamMarkerRules';
import { techniqueTextMaxRight } from '../rules/techniqueTextRules';
import { tiesOn } from '../rules/tieRules';
import {
  resolveTrillContinuationSegments,
  resolveTrillSpans,
  type TrillMeasureBoundary,
} from '../rules/trillRules';
import {
  computeBandOverflow,
  maxVerticalBand,
  VerticalBand,
} from '../rules/verticalSpaceRules';
import type {
  SignLineContinuations,
  SignLineEntering,
} from '../staffNotationBase';
import type {
  ChordElementType,
  NoteChordOrRestElementType,
  NoteElementType,
  NoteLikeElementType,
  NoteOrChordElementType,
  StaffElementBaseType,
} from '../types/elements';
import type {
  ClefType,
  DynamicMarking,
  EndingNumbering,
  HairpinKind,
  MeasureNumberDisplay,
  OctaveShiftAmount,
  TimeSignature,
  VoiceNumber,
} from '../types/theory';
import {
  createDynamicMarkingSvg,
  createDynamicTextSvg,
  createHairpinSvg,
  createOctaveContinuationSignSvg,
  createOctaveCornerSvg,
  createOctaveExtensionLineSvg,
  createOctaveLocoLabelSvg,
  createOctaveSignSvg,
  createPhonemeArrowSvg,
  createSwellSvg,
  createTrillContinuationSignSvg,
  createTrillLineSvg,
  createTrillNotchSvg,
  NOTE_HEAD_Y_OFFSET_CORRECTION,
  octaveSignWidth,
} from '../utils';
import {
  buildConnectorSvgs,
  collectConnectorPairs,
  collectEntryObstacles,
  collectStemRects,
  type ConnectorPair,
  type EntryObstacles,
  partitionByVoice,
  resolveDoubleStemmedBeamConnectorContext,
  resolveSlurGroupPlacement,
  ROW_TOLERANCE_PX,
} from '../utils/connectorsBuilder';
import {
  BARLINE_EVENTS,
  chordSelector,
  COMMON_ATTRIBUTES,
  isChordNodeName,
  isNoteNodeName,
  isStaffNodeName,
  LYRICS_EVENTS,
  MEASURE_EVENTS,
  MUSIC_COMPOSITION,
  MUSIC_MEASURE,
  MUSIC_MEASURE_NODE,
  MUSIC_REST_NODE,
  NOTATION_STAFF_TAGS,
  NOTE_EVENTS,
  noteSelector,
  STAFF_EVENTS,
  STAFF_TAGS,
} from '../utils/consts';
import {
  COMPOSITION_MAX_WIDTH_PX,
  CONTINUED_CONNECTOR_LEAD_PX,
  HAIRPIN_AXIS_RISE_PX,
  HAIRPIN_DYNAMIC_GAP_PX,
  HAIRPIN_OPEN_HEIGHT,
  OCTAVE_LOCO_GAP_PX,
  OCTAVE_SIGN_ABOVE_STAFF_Y,
  OCTAVE_SIGN_BELOW_STAFF_Y,
  OCTAVE_SIGN_CORNER_PX,
  OCTAVE_SIGN_LEADING_GAP_PX,
  OCTAVE_SIGN_LINE_GAP_PX,
  OCTAVE_SIGN_TRAILING_GAP_PX,
  PHONEME_ARROW_GAP_PX,
  PHONEME_ARROW_HEAD_LENGTH_PX,
  PHONEME_BARLINE_GAP_PX,
  PHONEME_SPAN_END_GAP_PX,
  SIGN_ARROW_GAP_PX,
  SIGN_ARROW_HEADED_MIN_PX,
  SIGN_TRILL_GAP_PX,
  STAFF_TOP_LINE_Y,
  STAFF_Y_PADDING,
  TRILL_ABOVE_STAFF_GAP_PX,
  TRILL_LINE_END_GAP_PX,
  TRILL_SIGN_LINE_GAP_PX,
  VERTICAL_OVERFLOW_CLEARANCE_PX,
} from '../utils/notationDimensions';
import {
  parseEnding,
  parseEndingNumbering,
  parseMeasureEndBarline,
  parseMeasureNumberDisplay,
} from '../utils/parsers';
import {
  flattenSlotElements,
  flattenStaffSlotElements,
} from '../utils/slotElements';
import {
  createSignArrowSvg,
  createSignTrillSvg,
} from '../utils/svgCreator/signLine';
import { createSignGlyph } from '../utils/svgCreator/signs';
import { measureVerticalExtents } from '../utils/verticalSpace';

// Larger than any real measure width, so a measure-major ordinal never lets
// x within one measure overtake the next measure.
const MEASURE_ORDINAL_STRIDE = 1_000_000;

// The trill line's Y offset from its staff's top, matching
// staffNotationBase.ts#redrawTrillLines so continuations line up.
const TRILL_LINE_ROOT_Y_OFFSET =
  STAFF_Y_PADDING +
  STAFF_TOP_LINE_Y -
  NOTE_HEAD_Y_OFFSET_CORRECTION -
  TRILL_ABOVE_STAFF_GAP_PX;

const ROW_OVERLAY_SOURCE = 'row-overlay';

// The staff accessors the barline passes read and set, duck-typed so this
// module needn't import the staff classes.
type BarlineStaff = HTMLElement & {
  time: string;
  endBarline: ResolvedEndBarline;
  startRepeat: StartRepeatMode;
  measureMarkerBeats?: readonly MarkerBeat[];
  showDescribe?: boolean;
  clefChangeAtBoundary?: boolean;
  timeChangeAtBoundary?: boolean;
  keyChangeAtBoundary?: KeyChange | null;
};

// The state accessors and repeat properties the repeat-continuity pass reads
// and sets on a staff; absent where a staff has no such concept.
type RepeatStaff = HTMLElement & {
  time: string;
  effectiveStartClef?: ClefType | null;
  effectiveEndClef?: ClefType | null;
  clefAtBeat?: (beat: number) => ClefType | null;
  effectiveKeySignature?: KeySignatureState;
  describeReminder?: DescribeReminder | null;
  markerWarnings?: ReadonlyMap<number, ClefType>;
};

// The ending accessors <music-measure> exposes, duck-typed like
// reserveMeasureSpace below.
type EndingHost = HTMLElement & {
  applyEndingSegment?: (segment: EndingSegment | null) => boolean;
};

type MeasureNumbering = HTMLElement & {
  numberLabel?: string | null;
  forceNumberDisplay?: boolean;
};

// The key-signature accessors the key and end-warning passes read and set;
// absent on guitar tab.
type KeyStaff = HTMLElement & {
  effectiveKeySignature?: KeySignatureState;
  keyChangeAtBoundary?: KeyChange | null;
  endWarnings?: EndWarnings | null;
};

// The measure an octave line crossing a barline starts in, which its own
// staff draws.
type OctaveSpanStart = {
  staff: HTMLElement;
  element: NoteChordOrRestElementType;
  rowIndex: number;
  /** That measure's elements the line runs over, in order. */
  covered: NoteChordOrRestElementType[];
};

// One measure's share of an octave line that started in an earlier measure.
type OctaveContinuation = {
  staff: HTMLElement;
  span: OctaveSpan;
  start: OctaveSpanStart;
  rowIndex: number;
  raisesPitch: boolean;
  isRowWrap: boolean;
  restatesSign: boolean;
  /** This measure's elements the line runs over, in order. */
  covered: NoteChordOrRestElementType[];
  /** The element whose corner closes the span here; null runs to the barline. */
  stopElement: NoteChordOrRestElementType | null;
  /**
   * The line's row in this system, in the staff's local coordinates (see
   * #applyOctaveRowHeights); null until resolved or when no measure in the
   * system gave one.
   */
  rowY: number | null;
};

// A classical staff's octave-row hooks, duck-typed like reserveMeasureSpace
// below.
type OctaveRowSource = HTMLElement & {
  octaveRowY?: (
    elements: readonly Element[],
    amount: OctaveShiftAmount
  ) => number | null;
  octaveLocalToClientY?: (y: number) => number;
  octaveContinuations?: ReadonlyMap<
    Element,
    { rowY: number; raisesPitch: boolean; starts: boolean }
  > | null;
};

// A notation staff's flutter-tongue carry-in, duck-typed like the octave
// hooks above.
type FlutterCarryInTarget = HTMLElement & {
  flutterCarryIn?: ReadonlySet<VoiceNumber>;
};

// A notation staff's part in swells over a barline, duck-typed like the
// octave hooks above (client px).
type SwellStaff = HTMLElement & {
  swellEntryGeometry?: (
    element: Element
  ) => { x: number; startX: number; endX: number; beats: number } | null;
  swellContinuations?: {
    covered: ReadonlySet<Element>;
    dynamicEnds: ReadonlyMap<Element, DynamicMarking>;
  };
};

// A notation staff's phoneme rows and boxes, duck-typed like the octave
// hooks above (client px, rows local).
type PhonemeStaff = HTMLElement & {
  ownPhonemeRows?: () => ReadonlyMap<unknown, number>;
  phonemeBoxes?: (
    element: Element
  ) => { left: number; right: number; arrowY: number }[];
  phonemeContinuations?: {
    nextAnchors: ReadonlyMap<Element, number>;
    continued: ReadonlySet<Element>;
    rows: ReadonlyMap<unknown, number>;
  };
};

// A notation staff's sign hooks, duck-typed like the octave hooks above
// (client px, rows local).
type SignStaff = HTMLElement & {
  signBoxes?: (element: Element) => { box: SignBox; middleY: number } | null;
  ownSignLineRows?: () => ReadonlyMap<Element, number>;
  signLineContinuations?: SignLineContinuations | null;
  ownHarmonicSeriesRows?: () => ReadonlyMap<Element, number>;
  harmonicSeriesContinuations?: SignLineContinuations | null;
};

const noteOrChordOf = (element: Element): NoteOrChordElementType | null =>
  isNoteNodeName(element.nodeName) || isChordNodeName(element.nodeName)
    ? (element as NoteOrChordElementType)
    : null;

// One phoneme of a run over a barline, with its bar's staff.
type PhonemeEnd = {
  element: NoteOrChordElementType;
  index: number;
  staff: PhonemeStaff;
  rowIndex: number;
};

// A swell whose tie chain runs on past its bar: the composition draws it.
type CrossBarSwell = {
  owner: NoteOrChordElementType;
  track: number;
  entries: {
    element: NoteOrChordElementType;
    staff: SwellStaff;
    bar: number;
    rowIndex: number;
  }[];
};

// A notation staff's dynamics rows, duck-typed like the octave hooks above.
type DynamicsRowStaff = HTMLElement & {
  dynamicsSideOf?: (element: Element) => DynamicsSide;
  ownDynamicsRowY?: (side: DynamicsSide) => number;
  dynamicsRowToClientY?: (y: number) => number;
  sharedDynamicsRows?: SharedDynamicsRows;
};

// A notation staff's technique texts, duck-typed like the octave hooks above
// (client px).
type TechniqueTextBox = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  above: boolean;
};
type TechniqueTextStaff = HTMLElement & {
  techniqueTextPlacements?: () => readonly (TechniqueTextBox & {
    element: Element;
  })[];
  notesAreaClientRight?: number;
  techniqueTextInkY?: (
    span: { left: number; right: number },
    above: boolean
  ) => number | null;
  applyTechniqueTextRunOn?: (
    runOn: ReadonlyMap<Element, { maxRight: number; inkY: number | null }>,
    carried: readonly TechniqueTextBox[],
    rowRight: number
  ) => boolean;
};

// A vocal staff's lyric line, duck-typed the same way.
type LyricStaff = HTMLElement & {
  ownLyricsRowY?: number | null;
  alignLyricsRow?: (y: number | null) => boolean;
};

type CrossMeasureHairpin = {
  kind: HairpinKind;
  startElement: NoteOrChordElementType;
  endElement: NoteOrChordElementType;
};

// <music-measure>'s continuation hand-off and a staff's octave breaks,
// duck-typed like reserveMeasureSpace below.
type OctaveContinuationReceiver = HTMLElement & {
  applyOctaveContinuationCoverage?: (
    coverage: ReadonlyMap<
      Element,
      readonly (readonly NoteChordOrRestElementType[])[]
    >
  ) => boolean;
  applyOctaveContinuationRects?: (
    rects: ReadonlyMap<
      Element,
      readonly { left: number; right: number; top: number; bottom: number }[]
    >
  ) => boolean;
};
type OctaveBreakSource = HTMLElement & {
  crossStaffOctaveBreakAfter?: ReadonlySet<Element> | null;
};

// <music-measure>'s reserveVerticalSpace, duck-typed so this file needn't
// import the measure class.
const reserveMeasureSpace = (
  measure: HTMLElement,
  space: VerticalBand
): boolean =>
  (
    measure as HTMLElement & {
      reserveVerticalSpace?: (source: string, space: VerticalBand) => boolean;
    }
  ).reserveVerticalSpace?.(ROW_OVERLAY_SOURCE, space) ?? false;

if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
  /**
   * The top-level score container. Holds `<music-measure>` children, flows them
   * into rows with `flex-wrap`, and reflows on resize (clef/key/time visibility,
   * bar-line connectors, cross-measure ties and slurs all recompute). Key
   * signature, mode and time set here are inherited by every descendant staff
   * unless overridden lower down.
   *
   * @customElement music-composition
   * @attr {Note} key-sig - Key-signature tonic inherited by child measures/staves (e.g. `C`, `F#`, `Bb`). Defaults to `C`.
   * @attr {'major' | 'minor'} mode - Key-signature mode. Defaults to `major`.
   * @attr {TimeSignature} time - Beats per measure (e.g. `4/4`, `6/8`). Defaults to `4/4`.
   * @attr {number | 'none'} max-width - Caps the rendered score width in px (default 900); `none` fills the container.
   * @attr {'none' | 'all' | 'row-start' | 'row-end' | 'odd' | 'even'} measure-numbers - Which measures show their own `number`. Defaults to `none`. A standalone `<music-measure>` (no composition ancestor) has no way to opt in and never shows its number.
   * @attr {boolean} double-bar-before-repeat - Ends a row with a thin double barline when the next row starts with a start repeat, as some editions do.
   * @attr {'consecutive' | 'duplicate'} ending-numbering - How bars inside first-/second-time endings are numbered: `consecutive` (default) counts straight through; `duplicate` numbers every ending from the same bar with a letter per ending (19a, 19b). Ending bars show their numbers whenever `measure-numbers` isn't `none`.
   *
   * @example
   * <music-composition key-sig="G" mode="major" time="4/4">
   *   <music-measure>
   *     <music-staff clef="treble">
   *       <music-note note="G" octave="4" duration="quarter"></music-note>
   *     </music-staff>
   *   </music-measure>
   * </music-composition>
   */
  class CompositionElement extends HTMLElement {
    static get observedAttributes(): string[] {
      // All attributes need to be all lower case because jsdom lowers then
      // in it's life-cycle
      return [
        COMMON_ATTRIBUTES.KEY_SIG,
        COMMON_ATTRIBUTES.MODE,
        COMMON_ATTRIBUTES.TIME,
        'max-width',
        'measure-numbers',
        'double-bar-before-repeat',
        'ending-numbering',
      ];
    }

    #observer: MutationObserver | null;
    #resizeObserver: ResizeObserver | null;
    #rowSpaceMeasures = new Set<HTMLElement>();
    #rowAlignedStaves = new Set<StaffElementBaseType>();
    #redrawScheduled: boolean;
    #warnedFlutterCancels = new WeakSet<NoteChordOrRestElementType>();
    #boundRedraw: () => void;
    // An ending or barline change can renumber bars, which only the
    // composition sees whole.
    #boundRepeatAttributeChange = () => {
      this.#renumberMeasures();
      this.#scheduleRedraw();
    };

    constructor() {
      super();
      this.#observer = null;
      this.#resizeObserver = null;
      this.#redrawScheduled = false;
      this.#boundRedraw = () => this.#scheduleRedraw();
      this.attachShadow({ mode: 'open' });
    }

    get keySig(): string {
      return this.getAttribute(COMMON_ATTRIBUTES.KEY_SIG) ?? 'C';
    }

    set keySig(value: string) {
      this.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, value);
    }

    get mode(): string {
      return this.getAttribute(COMMON_ATTRIBUTES.MODE) ?? 'major';
    }

    set mode(value: string) {
      this.setAttribute(COMMON_ATTRIBUTES.MODE, value);
    }

    get time(): string {
      return this.getAttribute(COMMON_ATTRIBUTES.TIME) ?? '4/4';
    }

    set time(value: string) {
      this.setAttribute(COMMON_ATTRIBUTES.TIME, value);
    }

    get maxWidth(): string {
      return this.getAttribute('max-width') ?? String(COMPOSITION_MAX_WIDTH_PX);
    }

    set maxWidth(value: string) {
      this.setAttribute('max-width', value);
    }

    get measureNumbers(): MeasureNumberDisplay {
      return (
        parseMeasureNumberDisplay(this.getAttribute('measure-numbers')) ??
        'none'
      );
    }

    set measureNumbers(value: MeasureNumberDisplay) {
      this.setAttribute('measure-numbers', value);
    }

    /** `max-width` attribute → a CSS length for `.composition-wrapper`. */
    #resolveMaxWidthCss(): string {
      const raw = this.getAttribute('max-width');
      if (raw === null) {
        return `${COMPOSITION_MAX_WIDTH_PX}px`;
      }
      if (raw.trim().toLowerCase() === 'none') {
        return 'none';
      }
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0
        ? `${parsed}px`
        : `${COMPOSITION_MAX_WIDTH_PX}px`;
    }

    connectedCallback(): void {
      this.render();
      this.#manageMeasureCount();
      this.#observeForRedraws();
    }

    disconnectedCallback(): void {
      for (const measure of this.#rowSpaceMeasures) {
        reserveMeasureSpace(measure, { top: 0, bottom: 0 });
      }
      this.#rowSpaceMeasures.clear();
      for (const staff of this.#rowAlignedStaves) {
        staff.alignVerticalSpace({ top: 0, bottom: 0 });
      }
      this.#rowAlignedStaves.clear();
      this.#observer?.disconnect();
      this.#observer = null;
      this.#resizeObserver?.disconnect();
      this.#resizeObserver = null;
      for (const [type, listener] of this.#listeners()) {
        this.removeEventListener(type, listener);
      }
    }

    attributeChangedCallback(
      name: string,
      oldValue: string | null,
      newValue: string | null
    ): void {
      if (oldValue === newValue) {
        return;
      }
      if (
        name === COMMON_ATTRIBUTES.KEY_SIG ||
        name === COMMON_ATTRIBUTES.MODE ||
        name === COMMON_ATTRIBUTES.TIME
      ) {
        Array.from(this.querySelectorAll(STAFF_TAGS)).forEach((staff) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed call to avoid cross-module import
          (staff as any).refreshInheritedAttrs?.();
        });
      }
      if (name === 'measure-numbers') {
        // A measure resolves its effective display mode live via
        // closest(MUSIC_COMPOSITION) whenever it redraws — this just needs
        // to force that redraw, mirroring refreshInheritedAttrs?.() above.
        Array.from(this.querySelectorAll(MUSIC_MEASURE)).forEach((measure) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed call to avoid cross-module import
          (measure as any).refreshMeasureNumberDisplay?.();
        });
      }
      if (name === 'double-bar-before-repeat') {
        this.#scheduleRedraw();
      }
      if (name === 'ending-numbering') {
        this.#renumberMeasures();
        this.#scheduleRedraw();
      }
      if (name === 'max-width') {
        // Push the new cap onto the live wrapper rather than re-rendering: a
        // shadow-DOM rebuild would replace the <slot> and orphan the
        // slotchange listener wired in #observeForRedraws(). Then reflow rows
        // so describe/clef/time-signature continuity tracks the new wrapping.
        const wrapper = this.shadowRoot?.querySelector<HTMLElement>(
          '.composition-wrapper'
        );
        if (wrapper) {
          wrapper.style.maxWidth = this.#resolveMaxWidthCss();
        }
        this.#scheduleRedraw();
      }
    }

    private render(): void {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- constructor attaches the shadow root
      this.shadowRoot!.innerHTML = `
        <style>
          :host {
            display: block;
            width: 100%;
          }

          .composition-wrapper {
            position: relative;
            width: 100%;
            max-width: ${this.#resolveMaxWidthCss()};
            margin: 0 auto;
          }

          .composition-grid {
            position: relative;
            display: flex;
            flex-wrap: wrap;
            width: 100%;
          }

          ${MUSIC_MEASURE} {
            min-width: 100px;
            box-sizing: border-box;
          }

          .connectors-overlay {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            overflow: visible;
            color: currentColor;
          }

          .trill-continuation-overlay {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            overflow: visible;
            color: currentColor;
          }

          .octave-continuation-overlay {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            overflow: visible;
            color: currentColor;
          }
        </style>
        <div class="composition-wrapper">
          <div class="composition-grid">
            <slot></slot>
          </div>
          <svg class="connectors-overlay"></svg>
          <svg class="trill-continuation-overlay"></svg>
          <svg class="octave-continuation-overlay"></svg>
        </div>
      `;
    }

    // One list serves both add and remove, so the two can't drift apart.
    #listeners(): [string, EventListener][] {
      return [
        [STAFF_EVENTS.NOTES_POSITIONED, this.#boundRedraw],
        [NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE, this.#boundRedraw],
        [NOTE_EVENTS.DYNAMIC_ATTRIBUTE_CHANGE, this.#boundRedraw],
        [NOTE_EVENTS.TRILL_ATTRIBUTE_CHANGE, this.#boundRedraw],
        [NOTE_EVENTS.OCTAVE_ATTRIBUTE_CHANGE, this.#boundRedraw],
        [STAFF_EVENTS.GROUP_ATTRIBUTE_CHANGE, this.#boundRedraw],
        [STAFF_EVENTS.LABEL_ATTRIBUTE_CHANGE, this.#boundRedraw],
        [
          MEASURE_EVENTS.REPEAT_ATTRIBUTE_CHANGE,
          this.#boundRepeatAttributeChange,
        ],
        [BARLINE_EVENTS.ATTRIBUTE_CHANGE, this.#boundRedraw],
        [LYRICS_EVENTS.CHANGE, this.#boundRedraw],
      ];
    }

    #observeForRedraws() {
      this.#resizeObserver = new ResizeObserver(this.#boundRedraw);
      this.#resizeObserver.observe(this);

      const slot = this.shadowRoot?.querySelector('slot');
      slot?.addEventListener('slotchange', this.#boundRedraw);

      for (const [type, listener] of this.#listeners()) {
        this.addEventListener(type, listener);
      }
    }

    #scheduleRedraw() {
      if (this.#redrawScheduled) {
        return;
      }

      this.#redrawScheduled = true;
      // Passes that move notes run before passes that draw from note
      // positions, so each frame paints from final geometry. Width changes
      // from showing/hiding clef/key/time are re-spaced here, not on the next
      // ResizeObserver callback.
      requestAnimationFrame(() => {
        this.#redrawScheduled = false;
        if (!this.isConnected) {
          return;
        }
        this.#alignRowStaffSpace();
        this.#updateDescribeVisibility();
        const repeats = this.#resolveRepeatContinuity();
        const courtesyClefs = this.#updateClefContinuity(repeats.held);
        this.#updateTimeSignatureContinuity(repeats.held);
        const courtesyKeys = this.#updateKeySignatureContinuity(repeats.held);
        this.#assignEndWarnings(
          courtesyClefs,
          courtesyKeys,
          repeats.endWarnings
        );
        this.#updateBarlineJunctions();
        this.#validateRepeats();
        if (this.#updateEndings()) {
          this.#alignRowStaffSpace();
        }
        this.#updateFlutterPassages();
        for (const staff of Array.from(
          this.querySelectorAll<StaffElementBaseType>(STAFF_TAGS)
        )) {
          staff.respaceToCurrentWidth();
        }
        if (this.#updateTechniqueTextRunOn()) {
          this.#alignRowStaffSpace();
          this.#updateTechniqueTextRunOn();
        }
        const swells = this.#crossBarSwells();
        if (this.#updateSwellContinuations(swells)) {
          this.#alignRowStaffSpace();
        }
        if (this.#updatePhonemeContinuations()) {
          this.#alignRowStaffSpace();
        }
        // Again once the staves know their lines cross, for the shared rows.
        if (this.#updateSignLineContinuations()) {
          this.#updateSignLineContinuations();
          this.#alignRowStaffSpace();
        }
        this.#warnRhythmLineGaps();
        if (this.#updateHarmonicSeriesContinuations()) {
          this.#updateHarmonicSeriesContinuations();
          this.#alignRowStaffSpace();
        }
        const octaveContinuations = this.#resolveOctaveContinuations();
        this.#applyOctaveRowHeights(octaveContinuations);
        this.#applyOctaveContinuationCoverage(octaveContinuations);
        const lyricsMoved = this.#alignLyricsRows();
        if (this.#shareHairpinRows(swells.swells) || lyricsMoved) {
          this.#alignRowStaffSpace();
        }
        this.#redrawConnectors();
        if (this.#reserveRowOverlaySpace()) {
          this.#redrawConnectors();
        }
        this.#redrawHairpins(swells.swells);
        this.#redrawTrills();
        // A measure stepping its beams or gap decorations around a drawn
        // continuation moves what connectors and hairpins avoid.
        if (this.#redrawOctaveSigns(octaveContinuations)) {
          this.#redrawConnectors();
          this.#redrawHairpins(swells.swells);
        }
      });
    }

    // Reserves the same room on every measure in a row for connectors past
    // the row. Row bands exclude margin and curves move with their row, so
    // the next pass is stable. Returns whether any margin changed.
    #reserveRowOverlaySpace(): boolean {
      const overlay = this.shadowRoot?.querySelector('.connectors-overlay');
      if (!overlay) {
        return false;
      }
      const rows = this.#computeMeasureRows();
      const bands = rows.map((row) => {
        const rects = row.map((measure) => measure.getBoundingClientRect());
        return {
          top: Math.min(...rects.map((rect) => rect.top)),
          bottom: Math.max(...rects.map((rect) => rect.bottom)),
        };
      });
      const overflow = computeBandOverflow(
        bands,
        measureVerticalExtents(overlay, '.connector path'),
        VERTICAL_OVERFLOW_CLEARANCE_PX
      );

      let changed = false;
      const reservedMeasures = new Set<HTMLElement>();
      rows.forEach((row, index) => {
        for (const measure of row) {
          reservedMeasures.add(measure);
          changed = reserveMeasureSpace(measure, overflow[index]) || changed;
        }
      });
      for (const measure of this.#rowSpaceMeasures) {
        if (!reservedMeasures.has(measure)) {
          changed =
            reserveMeasureSpace(measure, { top: 0, bottom: 0 }) || changed;
        }
      }
      this.#rowSpaceMeasures = reservedMeasures;
      return changed;
    }

    // Gives the Nth staff of every measure in a row the largest margin its
    // content needs anywhere in the row, so staves stay in line. Reads content
    // headroom, not the alignment given, so the next pass is stable.
    #alignRowStaffSpace(): void {
      const alignedStaves = new Set<StaffElementBaseType>();
      for (const row of this.#computeMeasureRows()) {
        const stavesByMeasure = row.map(
          (measure) =>
            Array.from(measure.children).filter((el) =>
              isStaffNodeName(el.nodeName)
            ) as StaffElementBaseType[]
        );
        const staffCount = Math.max(
          0,
          ...stavesByMeasure.map((staves) => staves.length)
        );
        for (let index = 0; index < staffCount; index++) {
          const column = stavesByMeasure
            .map((staves) => staves[index])
            .filter((staff) => staff !== undefined);
          const space = maxVerticalBand(
            column.map((staff) => staff.contentVerticalSpace)
          );
          for (const staff of column) {
            alignedStaves.add(staff);
            staff.alignVerticalSpace(space);
          }
        }
      }
      for (const staff of this.#rowAlignedStaves) {
        if (!alignedStaves.has(staff)) {
          staff.alignVerticalSpace({ top: 0, bottom: 0 });
        }
      }
      this.#rowAlignedStaves = alignedStaves;
    }

    // Puts the lyrics of every bar of a system on one line, the lowest any of
    // them needs. Returns whether any line moved.
    #alignLyricsRows(): boolean {
      let changed = false;
      for (const track of this.#buildStaffTracks()) {
        const rowYs = new Map<number, number>();
        for (const { staff, rowIndex } of track) {
          const own = (staff as LyricStaff).ownLyricsRowY ?? null;
          if (own !== null) {
            rowYs.set(rowIndex, Math.max(own, rowYs.get(rowIndex) ?? own));
          }
        }
        for (const { staff, rowIndex } of track) {
          changed =
            (staff as LyricStaff).alignLyricsRow?.(
              rowYs.get(rowIndex) ?? null
            ) || changed;
        }
      }
      return changed;
    }

    // Technique texts run on over later bars of their row, one track per
    // staff position: each staff learns how far its texts may reach and the
    // ink under them there, and the texts running on over it. A text changing
    // moves what later bars clear, so this repeats until nothing changes.
    // Returns whether any staff re-laid out.
    #updateTechniqueTextRunOn(): boolean {
      let changedAtAll = false;
      for (let pass = 0; pass < 3; pass++) {
        let changed = false;
        for (const track of this.#buildStaffTracks()) {
          const rows = new Map<number, TechniqueTextStaff[]>();
          for (const { staff, rowIndex } of track) {
            const textStaff = staff as TechniqueTextStaff;
            if (typeof textStaff.applyTechniqueTextRunOn === 'function') {
              rows.set(rowIndex, [...(rows.get(rowIndex) ?? []), textStaff]);
            }
          }
          for (const staves of rows.values()) {
            changed = this.#runOnTechniqueTexts(staves) || changed;
          }
        }
        changedAtAll = changedAtAll || changed;
        if (!changed) {
          break;
        }
      }
      return changedAtAll;
    }

    // One row of one staff position's bars, in order.
    #runOnTechniqueTexts(staves: readonly TechniqueTextStaff[]): boolean {
      const placements = staves.map(
        (staff) => staff.techniqueTextPlacements?.() ?? []
      );
      const rowRight = staves[staves.length - 1].notesAreaClientRight ?? 0;
      const runOns = staves.map(
        () => new Map<Element, { maxRight: number; inkY: number | null }>()
      );
      const carried = staves.map((): TechniqueTextBox[] => []);
      staves.forEach((staff, p) => {
        const ownBarRight = staff.notesAreaClientRight ?? 0;
        for (const text of placements[p]) {
          const nextTextX =
            placements
              .slice(p + 1)
              .map((later) =>
                later
                  .filter(({ above }) => above === text.above)
                  .map(({ left }) => left)
              )
              .find((xs) => xs.length > 0)
              ?.reduce((x, y) => Math.min(x, y)) ?? null;
          const inkYs: number[] = [];
          for (let q = p + 1; q < staves.length; q++) {
            if (staves[q].getBoundingClientRect().left >= text.right) {
              break;
            }
            const inkY = staves[q].techniqueTextInkY?.(text, text.above);
            if (inkY !== null && inkY !== undefined) {
              inkYs.push(inkY);
            }
            carried[q].push({
              left: text.left,
              right: text.right,
              top: text.top,
              bottom: text.bottom,
              above: text.above,
            });
          }
          runOns[p].set(text.element, {
            maxRight: techniqueTextMaxRight({
              rowRight,
              nextTextX,
              ownBarRight,
            }),
            inkY:
              inkYs.length === 0
                ? null
                : text.above
                ? Math.min(...inkYs)
                : Math.max(...inkYs),
          });
        }
      });
      let changed = false;
      staves.forEach((staff, p) => {
        changed =
          staff.applyTechniqueTextRunOn?.(runOns[p], carried[p], rowRight) ||
          changed;
      });
      return changed;
    }

    // Groups measures into visual rows by top-position (5px tolerance),
    // shared by every method here that needs row boundaries.
    #computeMeasureRows(): HTMLElement[][] {
      const measures = Array.from(
        this.querySelectorAll(MUSIC_MEASURE)
      ) as HTMLElement[];

      // Snapshot all top values before any mutations. Reading layout after a
      // showDescribe write triggers a reflow, which shifts subsequent
      // measures — causing later reads to see wrong row positions.
      const tops = measures.map((m) => m.getBoundingClientRect().top);

      const rows: HTMLElement[][] = [];
      let previousTop: number | null = null;
      for (let i = 0; i < measures.length; i++) {
        const top = tops[i];
        const isFirstInRow =
          previousTop === null || Math.abs(top - previousTop) > 5;
        previousTop = top;

        if (isFirstInRow) {
          rows.push([measures[i]]);
        } else {
          rows[rows.length - 1].push(measures[i]);
        }
      }
      return rows;
    }

    #redrawConnectors() {
      const overlay = this.shadowRoot?.querySelector<SVGSVGElement>(
        '.connectors-overlay'
      );
      const wrapper = this.shadowRoot?.querySelector<HTMLElement>(
        '.composition-wrapper'
      );
      if (!overlay || !wrapper) {
        return;
      }

      // Remove previously drawn connector curves before redrawing;
      // replaceChildren is not used for broader browser compatibility.
      while (overlay.firstChild) {
        overlay.removeChild(overlay.firstChild);
      }

      const rootRect = wrapper.getBoundingClientRect();
      // Arrows over a barline join notes, not connector pairs.
      this.#drawPhonemeArrows(overlay, rootRect);
      this.#drawSignArrows(overlay, rootRect);

      const { noteLikeElements, pairs } = collectConnectorPairs(this);
      this.#markDottedTiesAcrossBarlines(noteLikeElements, pairs);
      if (pairs.length === 0) {
        return;
      }

      // Double-stemmed beam context, as measure.ts#redrawConnectors resolves
      // it. This runs a frame after each measure drew its beam polygons.
      const measureElements = Array.from(this.querySelectorAll(MUSIC_MEASURE));
      const { beamRects, elementToGroup, innerVoiceStemAnchorElements } =
        resolveDoubleStemmedBeamConnectorContext(measureElements, rootRect);

      const svgs = buildConnectorSvgs(pairs, {
        rootRect,
        rowLeftOf: (end) => {
          const staff = end.closest(STAFF_TAGS) as HTMLElement | null;
          return (
            (staff
              ? this.#computeNotesAreaLeftForStaff(
                  this.#firstStaffInRowOf(staff),
                  rootRect
                )
              : this.#computeNotesAreaLeft(rootRect)) +
            CONTINUED_CONNECTOR_LEAD_PX
          );
        },
        beamRects,
        groupSlurStaves: resolveSlurGroupPlacement(pairs, elementToGroup),
        innerVoiceElements: innerVoiceStemAnchorElements,
        entryObstacles: collectEntryObstacles(this, rootRect, measureElements),
      });
      for (const svg of svgs) {
        overlay.appendChild(svg);
      }
    }

    // Only a composition sees a tie cross a barline. Marking its end note
    // re-lays that staff out; the setter ignores an unchanged value, so the
    // redraw that follows settles.
    #markDottedTiesAcrossBarlines(
      noteLikeElements: readonly Element[],
      pairs: readonly ConnectorPair[]
    ): void {
      const crossing = new Set<Element>(
        pairs
          .filter(
            (pair) =>
              pair.kind === 'tie' &&
              pair.dotted === true &&
              pair.start.closest(MUSIC_MEASURE) !==
                pair.end.closest(MUSIC_MEASURE)
          )
          .map((pair) => pair.end)
      );
      for (const element of noteLikeElements) {
        if ('dottedTieAcrossBarline' in element) {
          (element as NoteOrChordElementType).dottedTieAcrossBarline =
            crossing.has(element);
        }
      }
    }

    #computeNotesAreaLeft(rootRect: DOMRect): number {
      const firstStaff = this.querySelector(STAFF_TAGS) as HTMLElement | null;
      if (!firstStaff?.shadowRoot) {
        return 0;
      }
      const describeContainer = firstStaff.shadowRoot.querySelector(
        '.describe-container'
      );
      if (!describeContainer) {
        return 0;
      }
      return describeContainer.getBoundingClientRect().right - rootRect.left;
    }

    // The same staff in the first measure of its row.
    #firstStaffInRowOf(staff: HTMLElement): HTMLElement {
      const measure = staff.closest(MUSIC_MEASURE);
      if (measure === null) {
        return staff;
      }
      const stavesOf = (element: Element): Element[] =>
        Array.from(element.querySelectorAll(STAFF_TAGS));
      const rowTop = measure.getBoundingClientRect().top;
      const firstMeasure = Array.from(
        this.querySelectorAll(MUSIC_MEASURE)
      ).find(
        (candidate) =>
          Math.abs(candidate.getBoundingClientRect().top - rowTop) <=
          ROW_TOLERANCE_PX
      );
      const index = stavesOf(measure).indexOf(staff);
      return (
        (firstMeasure &&
          (stavesOf(firstMeasure)[index] as HTMLElement | undefined)) ??
        staff
      );
    }

    #computeNotesAreaLeftForStaff(
      staff: HTMLElement,
      rootRect: DOMRect
    ): number {
      const describeContainer = staff.shadowRoot?.querySelector(
        '.describe-container'
      );
      if (!describeContainer) {
        return 0;
      }
      return describeContainer.getBoundingClientRect().right - rootRect.left;
    }

    // The row of a hairpin in the bar of one of its ends, on the side its start
    // keeps to.
    #hairpinRowY(
      staff: DynamicsRowStaff | null,
      side: DynamicsSide,
      rootRect: DOMRect
    ): number {
      const own = staff?.ownDynamicsRowY?.(side);
      if (staff === null || own === undefined) {
        return 0;
      }
      const row = staff.sharedDynamicsRows?.[side] ?? own;
      return (staff.dynamicsRowToClientY?.(row) ?? row) - rootRect.top;
    }

    // Hairpins whose two ends sit in different measures. Each staff track
    // (every measure's Nth staff, see #buildStaffTracks) and voice pairs on
    // its own, so one hand's start never takes the other hand's end. A start
    // still open afterwards may end on the partner track — the other hand of
    // a grand staff.
    #pairHairpinsAcrossMeasures(): {
      pairs: CrossMeasureHairpin[];
      orphanEnds: HairpinEndpoint[];
    } {
      const selector = `${noteSelector('[crescendo]')}, ${noteSelector(
        '[decrescendo]'
      )}, ${chordSelector('[crescendo]')}, ${chordSelector('[decrescendo]')}`;
      const tracks = this.#buildStaffTracks();
      const measureOrder = new Map<Element, number>();
      tracks.flat().forEach(({ staff }) => {
        const measure = staff.closest(MUSIC_MEASURE);
        if (measure !== null && !measureOrder.has(measure)) {
          measureOrder.set(measure, measureOrder.size);
        }
      });
      // A composition-wide ordering for cross-track pairing: measure first,
      // then x within it.
      const ordinal = (element: Element) =>
        (measureOrder.get(element.closest(MUSIC_MEASURE) ?? element) ?? 0) *
          MEASURE_ORDINAL_STRIDE +
        element.getBoundingClientRect().left;

      const pairs: CrossMeasureHairpin[] = [];
      const leftovers = tracks.map((track) => {
        const elements = track.flatMap(({ staff }) =>
          Array.from(staff.querySelectorAll(selector))
        ) as NoteLikeElementType[];
        const unpairedStarts: HairpinEndpoint[] = [];
        const orphanEnds: HairpinEndpoint[] = [];
        for (const voiceElements of partitionByVoice(elements).values()) {
          const pairing = pairHairpinsWithLeftovers(
            voiceElements as NoteChordOrRestElementType[],
            new Map(),
            { warnOrphans: false }
          );
          pairs.push(
            ...pairing.pairs.map((pair) => ({
              kind: pair.kind,
              startElement: pair.startElement,
              endElement: pair.endElement,
            }))
          );
          unpairedStarts.push(...pairing.unpairedStarts);
          orphanEnds.push(...pairing.orphanEnds);
        }
        return { unpairedStarts, orphanEnds };
      });
      leftovers.forEach(({ unpairedStarts }, trackIndex) => {
        const partnerTrackIndex =
          trackIndex + 1 < tracks.length ? trackIndex + 1 : trackIndex - 1;
        if (partnerTrackIndex < 0) {
          return;
        }
        const partnerEnds = leftovers[partnerTrackIndex].orphanEnds;
        const crossTrackPairs = pairSharedHairpinsAcrossStaves(
          unpairedStarts.map((start) => ({
            ...start,
            x: ordinal(start.element),
          })),
          partnerEnds.map((end) => ({ ...end, x: ordinal(end.element) }))
        );
        for (const { start, end } of crossTrackPairs) {
          partnerEnds.splice(
            partnerEnds.findIndex((other) => other.element === end.element),
            1
          );
          pairs.push({
            kind: start.kind,
            startElement: start.element,
            endElement: end.element,
          });
        }
      });
      return {
        pairs,
        orphanEnds: leftovers.flatMap(({ orphanEnds }) => orphanEnds),
      };
    }

    // The bars a hairpin runs over share one dynamics row in each system, the
    // furthest out any of them needs, so it is level with the markings at its
    // ends. Rows are in staff coordinates, which the row alignment above keeps
    // the same for every bar of a system. Returns whether any row changed.
    #shareHairpinRows(swells: readonly CrossBarSwell[]): boolean {
      const tracks = this.#buildStaffTracks();
      const spansByRow = new Map<
        string,
        { side: DynamicsSide; track: DynamicsRowStaff[]; spans: BarSpan[] }
      >();
      const positions = new Map<Element, { track: number; bar: number }>();
      tracks.forEach((track, trackIndex) =>
        track.forEach(({ staff }, bar) =>
          positions.set(staff, { track: trackIndex, bar })
        )
      );
      const spans = [
        ...this.#pairHairpinsAcrossMeasures().pairs,
        ...swells.map((swell) => ({
          startElement: swell.owner,
          endElement: swell.entries[swell.entries.length - 1].element,
        })),
      ];
      for (const pair of spans) {
        const startStaff =
          pair.startElement.closest<DynamicsRowStaff>(NOTATION_STAFF_TAGS);
        const start = startStaff && positions.get(startStaff);
        const endStaff = pair.endElement.closest(NOTATION_STAFF_TAGS);
        const end = endStaff && positions.get(endStaff);
        if (
          !start ||
          !end ||
          start.track !== end.track ||
          start.bar === end.bar ||
          pair.startElement.dynamicShared
        ) {
          continue;
        }
        const side = startStaff.dynamicsSideOf?.(pair.startElement) ?? 'below';
        const track = tracks[start.track];
        for (let bar = start.bar; bar <= end.bar; bar++) {
          const { rowIndex } = track[bar];
          const key = `${start.track}/${rowIndex}/${side}`;
          const row = spansByRow.get(key) ?? {
            side,
            track: track.map(({ staff }) => staff as DynamicsRowStaff),
            spans: [],
          };
          spansByRow.set(key, row);
          const open = row.spans[row.spans.length - 1];
          if (open !== undefined && open.to === bar - 1 && bar > start.bar) {
            open.to = bar;
          } else {
            row.spans.push({ from: bar, to: bar });
          }
        }
      }

      const rows = new Map<Element, { above?: number; below?: number }>();
      for (const { side, track, spans } of spansByRow.values()) {
        for (const { from, to } of joinBarSpans(spans)) {
          const staves = track.slice(from, to + 1);
          const ys = staves.flatMap(
            (staff) => staff.ownDynamicsRowY?.(side) ?? []
          );
          const y = side === 'above' ? Math.min(...ys) : Math.max(...ys);
          for (const staff of staves) {
            rows.set(staff, { ...rows.get(staff), [side]: y });
          }
        }
      }

      let changed = false;
      for (const staff of Array.from(
        this.querySelectorAll<DynamicsRowStaff>(NOTATION_STAFF_TAGS)
      )) {
        if (staff.ownDynamicsRowY === undefined) {
          continue;
        }
        const before = staff.sharedDynamicsRows;
        staff.sharedDynamicsRows = rows.get(staff) ?? {};
        changed ||= staff.sharedDynamicsRows !== before;
      }
      return changed;
    }

    // A shared (both-hands) hairpin is drawn in its row's gap, clear of beams,
    // like measure.ts#redrawMeasureDynamics within a measure.
    #redrawHairpins(swells: readonly CrossBarSwell[]) {
      const overlay = this.shadowRoot?.querySelector<SVGSVGElement>(
        '.connectors-overlay'
      );
      const wrapper = this.shadowRoot?.querySelector<HTMLElement>(
        '.composition-wrapper'
      );
      if (!overlay || !wrapper) {
        return;
      }
      const { pairs, orphanEnds } = this.#pairHairpinsAcrossMeasures();
      for (const end of orphanEnds) {
        console.warn(
          `[dynamicsRules] orphan ${end.kind} end (no matching start)`
        );
      }

      const rootRect = wrapper.getBoundingClientRect();
      let entryObstacles: EntryObstacles | null = null;
      const obstaclesOf = (): EntryObstacles =>
        (entryObstacles ??= collectEntryObstacles(
          this,
          rootRect,
          Array.from(this.querySelectorAll(MUSIC_MEASURE)),
          { excludeGlyphSelector: '.stem' }
        ));
      let stems: ObstacleRect[] | null = null;
      const staffSelector = NOTATION_STAFF_TAGS;

      for (const pair of pairs) {
        const { startElement, endElement } = pair;

        // Skip pairs drawn elsewhere: intra-staff ones by the staff itself,
        // and a shared (both-hands) one within one measure by that measure
        // (measure.ts#redrawMeasureDynamics).
        const startStaff = startElement.closest(
          staffSelector
        ) as HTMLElement | null;
        const endStaff = endElement.closest(
          staffSelector
        ) as HTMLElement | null;
        if (startStaff !== null && startStaff === endStaff) {
          continue;
        }
        const startMeasure = startElement.closest(MUSIC_MEASURE);
        if (
          startElement.dynamicShared &&
          startMeasure !== null &&
          startMeasure === endElement.closest(MUSIC_MEASURE)
        ) {
          continue;
        }

        const startRect = startElement.getBoundingClientRect();
        const endRect = endElement.getBoundingClientRect();

        // Row membership compares the measures' tops: a note's own top moves
        // with its pitch, and a staff's with its place in the system.
        const rowTop = (element: Element, fallback: DOMRect) =>
          (element.closest(MUSIC_MEASURE)?.getBoundingClientRect() ?? fallback)
            .top - rootRect.top;
        const startBounds = {
          left: startRect.left - rootRect.left,
          right: Math.max(
            startRect.right - rootRect.left,
            startElement.dynamic === null ||
              (startElement.dynamicText ?? null) === null
              ? -Infinity
              : this.#headCenterX(startElement, rootRect) +
                  dynamicTextHalfWidth(
                    startElement.dynamic,
                    startElement.dynamicReminder
                  ) +
                  dynamicTextTrailingPx(startElement.dynamicText) +
                  HAIRPIN_DYNAMIC_GAP_PX
          ),
          top: rowTop(startElement, startRect),
        };
        const endBounds = {
          left: endRect.left - rootRect.left,
          right: endRect.right - rootRect.left,
          top: rowTop(endElement, endRect),
        };

        const side =
          (startStaff as DynamicsRowStaff | null)?.dynamicsSideOf?.(
            startElement
          ) ?? 'below';
        const startCenterY =
          this.#hairpinRowY(startStaff, side, rootRect) - HAIRPIN_AXIS_RISE_PX;
        const endCenterY =
          this.#hairpinRowY(endStaff, side, rootRect) - HAIRPIN_AXIS_RISE_PX;

        // Use each staff's actual bounding rect so the hairpin ends exactly at
        // the barline (staff right edge) and begins exactly at the notes-area
        // left edge of the continuation row, regardless of composition width.
        const pairRowRight = startStaff
          ? startStaff.getBoundingClientRect().right - rootRect.left
          : rootRect.width;
        const pairRowLeft = endStaff
          ? this.#computeNotesAreaLeftForStaff(endStaff, rootRect)
          : this.#computeNotesAreaLeft(rootRect);

        const segments = resolveHairpinSegments(
          { ...pair, startX: 0, endX: 0, errors: [] },
          startBounds,
          endBounds,
          startCenterY,
          endCenterY,
          pairRowLeft,
          pairRowRight
        );

        const sharedText = (
          element: NoteOrChordElementType,
          include: boolean,
          awayDirection: -1 | 1
        ): HairpinEndpointText | null => {
          const staff = element.closest(staffSelector) as HTMLElement | null;
          const gap = this.#sharedHairpinGap(staff, rootRect);
          if (!include || element.dynamic === null || gap === null) {
            return null;
          }
          stems ??= collectStemRects(this, rootRect);
          const text = element.dynamicText ?? null;
          return {
            marking: element.dynamic,
            bracketed: element.dynamicReminder,
            text,
            centerX: dynamicTextCenterClearOfStems(
              this.#headCenterX(element, rootRect),
              element.dynamic,
              stems,
              gap,
              awayDirection,
              element.dynamicReminder,
              text
            ),
          };
        };
        const startText = sharedText(
          startElement,
          startElement.dynamicShared,
          -1
        );
        const endText = sharedText(
          endElement,
          startElement.dynamicShared && endElement.dynamicShared,
          1
        );

        segments.forEach((segment, segmentIndex) => {
          let centerY = segment.centerY;
          const segmentStartText = segmentIndex === 0 ? startText : null;
          const segmentEndText =
            segmentIndex === segments.length - 1 ? endText : null;
          if (startElement.dynamicShared) {
            centerY =
              this.#sharedSegmentY(
                segment,
                segmentIndex === segments.length - 1 ? endStaff : startStaff,
                rootRect,
                segmentStartText,
                segmentEndText,
                obstaclesOf
              ) ?? centerY;
            for (const text of [segmentStartText, segmentEndText]) {
              if (text !== null) {
                overlay.appendChild(
                  createDynamicMarkingSvg(text.marking, text.centerX, centerY, {
                    bracketed: text.bracketed,
                  })
                );
                if (text.text) {
                  overlay.appendChild(
                    createDynamicTextSvg(
                      text.text,
                      text.marking,
                      text.centerX,
                      centerY,
                      { bracketed: text.bracketed }
                    )
                  );
                }
              }
            }
          }
          overlay.appendChild(
            createHairpinSvg(
              segment.kind,
              segment.startX,
              segment.endX,
              centerY,
              undefined,
              segment.openAtStart,
              segment.openAtEnd
            )
          );
        });
      }
      this.#drawCrossBarSwells(swells, overlay, rootRect, obstaclesOf);
    }

    // Swells whose tie chain runs on past the bar of the note they start on,
    // walked over each track's voices across measures, as the staff walks its
    // own. Also the swells an earlier bar's covers, and those a hairpin over
    // the chain rules out.
    #crossBarSwells(): {
      swells: CrossBarSwell[];
      covered: NoteOrChordElementType[];
    } {
      const swells: CrossBarSwell[] = [];
      const covered: NoteOrChordElementType[] = [];
      const hairpins = this.#pairHairpinsAcrossMeasures().pairs;
      this.#buildStaffTracks().forEach((track, trackIndex) => {
        const flattened = track.map(({ staff }) =>
          flattenStaffSlotElements(Array.from(staff.children))
        );
        for (const voiceNumber of [1, 2, 3] as VoiceNumber[]) {
          const elements: NoteChordOrRestElementType[] = [];
          const barOf: number[] = [];
          const barEnds: number[] = [];
          flattened.forEach((flatten, bar) => {
            const voiceElements =
              flatten.voices.get(voiceNumber)?.flatElements ?? [];
            elements.push(...voiceElements);
            barOf.push(...voiceElements.map(() => bar));
            barEnds.push(elements.length - 1);
          });
          const { owners, overridden } = resolveSwellOwners(elements);
          const carried = owners.filter(({ index, lastIndex }) => {
            const bar = barOf[index];
            let last = index;
            while (last < lastIndex && barOf[last + 1] === bar) {
              last++;
            }
            return (
              last === barEnds[bar] &&
              tiesOn((elements[last] as NoteOrChordElementType).tie ?? null)
            );
          });
          for (const index of overridden) {
            const coveringOwner = owners.filter((owner) => owner.index < index);
            const by = coveringOwner[coveringOwner.length - 1];
            if (by !== undefined && barOf[by.index] !== barOf[index]) {
              covered.push(elements[index] as NoteOrChordElementType);
            }
          }
          const inList = (element: Element) =>
            elements.includes(element as NoteChordOrRestElementType);
          const conflicting = new Set<Element>(
            swellConflicts(
              elements,
              carried,
              hairpins.filter(
                (pair) => inList(pair.startElement) && inList(pair.endElement)
              ),
              hairpins
                .filter(
                  (pair) =>
                    inList(pair.startElement) !== inList(pair.endElement)
                )
                .map((pair) => ({
                  element: inList(pair.startElement)
                    ? pair.startElement
                    : pair.endElement,
                }))
            )
          );
          for (const { index, lastIndex } of carried) {
            const owner = elements[index] as NoteOrChordElementType;
            if (conflicting.has(owner)) {
              this.#warnSwellOnce(
                owner,
                '[music-composition] swell is not drawn: a hairpin starts, ends or runs over its tie chain'
              );
              continue;
            }
            swells.push({
              owner,
              track: trackIndex,
              entries: elements
                .slice(index, lastIndex + 1)
                .map((element, offset) => {
                  const bar = barOf[index + offset];
                  return {
                    element: element as NoteOrChordElementType,
                    staff: track[bar].staff as SwellStaff,
                    bar,
                    rowIndex: track[bar].rowIndex,
                  };
                }),
            });
          }
        }
      });
      return { swells, covered };
    }

    // Each voice's phoneme runs, walked over its track across measures: the
    // arrows that cross a barline, and the staves each run joins in a system.
    #crossBarPhonemes(): {
      links: { from: PhonemeEnd; to: PhonemeEnd }[];
      shared: { voice: VoiceNumber; staves: PhonemeStaff[] }[];
    } {
      const links: { from: PhonemeEnd; to: PhonemeEnd }[] = [];
      const shared: { voice: VoiceNumber; staves: PhonemeStaff[] }[] = [];
      for (const track of this.#buildStaffTracks()) {
        const flattened = track.map(({ staff }) =>
          flattenStaffSlotElements(Array.from(staff.children))
        );
        for (const voice of [1, 2, 3] as VoiceNumber[]) {
          const elements: NoteChordOrRestElementType[] = [];
          const barOf: number[] = [];
          flattened.forEach((flatten, bar) => {
            const voiceElements = flatten.voices.get(voice)?.flatElements ?? [];
            elements.push(...voiceElements);
            barOf.push(...voiceElements.map(() => bar));
          });
          const runs = resolvePhonemeRuns(
            elements.map((element) => ({
              phonemes:
                element.nodeName === MUSIC_REST_NODE
                  ? null
                  : parsePhonemes(
                      (element as NoteOrChordElementType).phonemes ?? null
                    ),
              rest: element.nodeName === MUSIC_REST_NODE,
            }))
          );
          const endOf = ({
            entry,
            index,
          }: {
            entry: number;
            index: number;
          }): PhonemeEnd => ({
            element: elements[entry] as NoteOrChordElementType,
            index,
            staff: track[barOf[entry]].staff as PhonemeStaff,
            rowIndex: track[barOf[entry]].rowIndex,
          });
          for (const run of runs) {
            const bars = new Set(run.items.map(({ entry }) => barOf[entry]));
            const last = run.items[run.items.length - 1];
            if (run.end === 'open') {
              this.#warnPhonemeOnce(elements[last.entry]);
            } else if (run.end === 'dangling') {
              const breaker = elements.findIndex(
                (element, i) =>
                  i > last.entry && element.nodeName !== MUSIC_REST_NODE
              );
              if (breaker >= 0 && barOf[breaker] !== barOf[last.entry]) {
                this.#warnPhonemeOnce(elements[last.entry]);
              }
            }
            if (bars.size < 2) {
              continue;
            }
            run.items.slice(1).forEach((item, k) => {
              const before = run.items[k];
              if (barOf[item.entry] !== barOf[before.entry]) {
                links.push({ from: endOf(before), to: endOf(item) });
              }
            });
            const byRow = new Map<number, PhonemeStaff[]>();
            for (const bar of bars) {
              const { staff, rowIndex } = track[bar];
              byRow.set(rowIndex, [
                ...(byRow.get(rowIndex) ?? []),
                staff as PhonemeStaff,
              ]);
            }
            for (const staves of byRow.values()) {
              if (staves.length > 1) {
                shared.push({ voice, staves });
              }
            }
          }
        }
      }
      return { links, shared };
    }

    #warnedPhonemes = new WeakSet<Element>();

    #warnPhonemeOnce(element: Element): void {
      if (!this.#warnedPhonemes.has(element)) {
        this.#warnedPhonemes.add(element);
        console.warn(
          '[music-composition] a phoneme arrow leads to no phoneme on the next note; the bracket closes after it',
          element
        );
      }
    }

    // Tells each staff where an arrow out of its bar aims (the next phoneme's
    // head, or the end of the system), which of its runs began in an earlier
    // bar, and the row a run shares over the bars of one system. Returns
    // whether any staff changed.
    #updatePhonemeContinuations(): boolean {
      const { links, shared } = this.#crossBarPhonemes();
      const wrapper = this.shadowRoot?.querySelector<HTMLElement>(
        '.composition-wrapper'
      );
      const rootRect =
        wrapper?.getBoundingClientRect() ?? this.getBoundingClientRect();
      const byStaff = new Map<
        Element,
        {
          nextAnchors: Map<Element, number>;
          continued: Set<Element>;
          rows: Map<unknown, number>;
        }
      >();
      const forStaff = (staff: Element) => {
        const entry = byStaff.get(staff) ?? {
          nextAnchors: new Map<Element, number>(),
          continued: new Set<Element>(),
          rows: new Map<unknown, number>(),
        };
        byStaff.set(staff, entry);
        return entry;
      };
      for (const { from, to } of links) {
        forStaff(from.staff).nextAnchors.set(
          from.element,
          from.rowIndex === to.rowIndex
            ? this.#headCenterX(to.element, rootRect) + rootRect.left
            : this.#rowRightOf(from.staff)
        );
        forStaff(to.staff).continued.add(to.element);
      }
      for (const { voice, staves } of shared) {
        const ys = staves.flatMap(
          (staff) => staff.ownPhonemeRows?.().get(voice) ?? []
        );
        if (ys.length === 0) {
          continue;
        }
        const y = Math.max(...ys);
        for (const staff of staves) {
          const rows = forStaff(staff).rows;
          rows.set(voice, Math.max(rows.get(voice) ?? y, y));
        }
      }
      let changed = false;
      for (const staff of Array.from(
        this.querySelectorAll<PhonemeStaff>(NOTATION_STAFF_TAGS)
      )) {
        if (staff.phonemeContinuations === undefined) {
          continue;
        }
        const before = staff.phonemeContinuations;
        staff.phonemeContinuations = byStaff.get(staff) ?? {
          nextAnchors: new Map(),
          continued: new Set(),
          rows: new Map(),
        };
        changed ||= staff.phonemeContinuations !== before;
      }
      return changed;
    }

    // Each voice's entries over its track, with the bar each stands in; a
    // rhythm line is a track of its own.
    #trackVoices(): {
      track: { staff: HTMLElement; rowIndex: number }[];
      voice: VoiceNumber | 'rhythm';
      elements: NoteChordOrRestElementType[];
      barOf: number[];
    }[] {
      const voices: {
        track: { staff: HTMLElement; rowIndex: number }[];
        voice: VoiceNumber | 'rhythm';
        elements: NoteChordOrRestElementType[];
        barOf: number[];
      }[] = [];
      for (const track of this.#buildStaffTracks()) {
        const flattened = track.map(({ staff }) =>
          flattenStaffSlotElements(Array.from(staff.children))
        );
        for (const voice of [1, 2, 3, 'rhythm'] as const) {
          const elements: NoteChordOrRestElementType[] = [];
          const barOf: number[] = [];
          flattened.forEach((flatten, bar) => {
            const voiceElements =
              (voice === 'rhythm'
                ? flatten.rhythmLine
                : flatten.voices.get(voice)
              )?.flatElements ?? [];
            elements.push(...voiceElements);
            barOf.push(...voiceElements.map(() => bar));
          });
          if (elements.length > 0) {
            voices.push({ track, voice, elements, barOf });
          }
        }
      }
      return voices;
    }

    #signWarnings = new WeakMap<Element, string>();

    #warnSignOnce(element: Element, message: string): void {
      if (this.#signWarnings.get(element) !== message) {
        this.#signWarnings.set(element, message);
        console.warn(`[music-composition] ${message}`, element);
      }
    }

    // A rhythm line just stops at a bar without one; a tie into that bar has
    // nothing to end on.
    #warnRhythmLineGaps(): void {
      for (const { track, voice, elements, barOf } of this.#trackVoices()) {
        if (voice !== 'rhythm') {
          continue;
        }
        elements.forEach((element, i) => {
          const tie = noteOrChordOf(element)?.tie ?? null;
          const nextBar = barOf[i] + 1;
          if (
            tiesOn(tie) &&
            nextBar < track.length &&
            (i === elements.length - 1 || barOf[i + 1] > nextBar)
          ) {
            this.#warnSignOnce(
              element,
              "a rhythm line's tie runs into a bar with no rhythm line"
            );
          }
        });
      }
    }

    // Pairs each voice's passage lines over its whole track and tells each
    // staff a line crosses what runs in and on, and the height the line
    // shares over the bars of one system. Returns whether any staff changed.
    #updateSignLineContinuations(): boolean {
      return this.#updatePassageContinuations(
        (elements) =>
          signLineSpans(
            elements.map((element) => {
              const entry = noteOrChordOf(element);
              return {
                signLine: entry?.signLine ?? null,
                signed: (entry?.sign?.length ?? 0) > 0,
                rest: entry === null,
              };
            })
          ),
        (staff) => (staff as SignStaff).ownSignLineRows?.(),
        'signLineContinuations'
      );
    }

    // As passage lines, for harmonic-series lines.
    #updateHarmonicSeriesContinuations(): boolean {
      return this.#updatePassageContinuations(
        (elements) =>
          harmonicSeriesSpans(
            elements.map((element) => {
              const entry = noteOrChordOf(element);
              return {
                root: entry?.harmonicSeries ?? null,
                stop: entry?.harmonicSeriesStop ?? false,
              };
            })
          ),
        (staff) => (staff as SignStaff).ownHarmonicSeriesRows?.(),
        'harmonicSeriesContinuations',
        true
      );
    }

    #updatePassageContinuations(
      spansOf: (elements: NoteChordOrRestElementType[]) => {
        spans: { start: number | null; end: number | null }[];
        warnings: { index: number; message: string }[];
      },
      ownRowsOf: (
        staff: HTMLElement
      ) => ReadonlyMap<Element, number> | undefined,
      property: 'signLineContinuations' | 'harmonicSeriesContinuations',
      levelVoice = false
    ): boolean {
      type Continuations = {
        entering: Map<VoiceNumber | 'rhythm', SignLineEntering>;
        leaving: Set<VoiceNumber | 'rhythm'>;
        rows: Map<Element, number>;
      };
      const byStaff = new Map<Element, Continuations>();
      const forStaff = (staff: Element): Continuations => {
        const entry = byStaff.get(staff) ?? {
          entering: new Map(),
          leaving: new Set(),
          rows: new Map(),
        };
        byStaff.set(staff, entry);
        return entry;
      };
      for (const { track, voice, elements, barOf } of this.#trackVoices()) {
        const { spans, warnings } = spansOf(elements);
        for (const { index, message } of warnings) {
          this.#warnSignOnce(elements[index], message);
        }
        // With levelVoice, the voice's crossing lines in one system share
        // one height.
        const voiceRows = new Map<
          number,
          { starts: Element[]; staves: HTMLElement[] }
        >();
        for (const { start, end } of spans) {
          if (start === null || end === null || barOf[start] === barOf[end]) {
            continue;
          }
          const startElement = elements[start];
          const byRow = new Map<number, HTMLElement[]>();
          for (let bar = barOf[start]; bar <= barOf[end]; bar++) {
            const { staff, rowIndex } = track[bar];
            const entry = forStaff(staff);
            if (bar < barOf[end]) {
              entry.leaving.add(voice);
            }
            if (bar > barOf[start]) {
              entry.entering.set(voice, {
                start: startElement,
                restate: rowIndex !== track[bar - 1].rowIndex,
              });
            }
            byRow.set(rowIndex, [...(byRow.get(rowIndex) ?? []), staff]);
          }
          for (const [rowIndex, staves] of byRow) {
            if (levelVoice) {
              const shared = voiceRows.get(rowIndex) ?? {
                starts: [],
                staves: [],
              };
              shared.starts.push(startElement);
              shared.staves.push(...staves);
              voiceRows.set(rowIndex, shared);
              continue;
            }
            const ys = staves.flatMap((staff) => {
              const y = ownRowsOf(staff)?.get(startElement);
              return y === undefined ? [] : [y];
            });
            if (ys.length === 0) {
              continue;
            }
            const y = Math.min(...ys);
            for (const staff of staves) {
              forStaff(staff).rows.set(startElement, y);
            }
          }
        }
        for (const { starts, staves } of voiceRows.values()) {
          const ys = staves.flatMap((staff) =>
            starts.flatMap((start) => {
              const y = ownRowsOf(staff)?.get(start);
              return y === undefined ? [] : [y];
            })
          );
          if (ys.length === 0) {
            continue;
          }
          const y = Math.min(...ys);
          for (const staff of staves) {
            for (const start of starts) {
              forStaff(staff).rows.set(start, y);
            }
          }
        }
      }
      let changed = false;
      for (const staff of Array.from(
        this.querySelectorAll<SignStaff>(NOTATION_STAFF_TAGS)
      )) {
        if (staff[property] === undefined) {
          continue;
        }
        const before = staff[property];
        staff[property] = byStaff.get(staff) ?? {
          entering: new Map(),
          leaving: new Set(),
          rows: new Map(),
        };
        changed ||= staff[property] !== before;
      }
      return changed;
    }

    // Where the notes of the system a staff stands in begin (root px).
    #rowNotesLeftOf(staff: Element, rootRect: DOMRect): number {
      for (const track of this.#buildStaffTracks()) {
        const slot = track.find((candidate) => candidate.staff === staff);
        if (slot !== undefined) {
          const first = track.find(
            (candidate) => candidate.rowIndex === slot.rowIndex
          );
          return this.#computeNotesAreaLeftForStaff(
            (first ?? slot).staff,
            rootRect
          );
        }
      }
      return 0;
    }

    // The sign arrows from a bar's last note to the next bar's signs; over a
    // system break, one to the end of the system without a head and a
    // lead-in to the next signs.
    #drawSignArrows(overlay: SVGSVGElement, rootRect: DOMRect): void {
      const draw = (
        arrow: { x1: number; x2: number; y: number; head: boolean } | null
      ): void => {
        if (arrow !== null) {
          overlay.appendChild(
            createSignArrowSvg(
              arrow.x1 - rootRect.left,
              arrow.x2 - rootRect.left,
              arrow.y - rootRect.top,
              arrow.head
            )
          );
        }
      };
      for (const { track, elements, barOf } of this.#trackVoices()) {
        elements.forEach((element, i) => {
          if (noteOrChordOf(element)?.signArrow !== true) {
            return;
          }
          let j = i + 1;
          while (j < elements.length && noteOrChordOf(elements[j]) === null) {
            j++;
          }
          if (j >= elements.length) {
            this.#warnSignOnce(
              element,
              'sign-arrow leads to no next note; drawing no arrow'
            );
            return;
          }
          if (barOf[j] === barOf[i]) {
            return;
          }
          if ((noteOrChordOf(elements[j])?.sign?.length ?? 0) === 0) {
            this.#warnSignOnce(
              element,
              'sign-arrow leads to a note with no sign; drawing no arrow'
            );
            return;
          }
          const fromStaff = track[barOf[i]].staff as SignStaff;
          const toStaff = track[barOf[j]].staff as SignStaff;
          const from = fromStaff.signBoxes?.(element) ?? null;
          const to = toStaff.signBoxes?.(elements[j]) ?? null;
          if (from === null || to === null) {
            return;
          }
          if (track[barOf[i]].rowIndex === track[barOf[j]].rowIndex) {
            const arrow = signArrowSegments(from.box, to.box);
            if (arrow === null) {
              this.#warnSignOnce(
                element,
                'no room for the sign arrow; drawing no arrow'
              );
            }
            draw(arrow);
            return;
          }
          const outY = from.box.signed
            ? from.box.y
            : to.box.y -
              toStaff.getBoundingClientRect().top +
              fromStaff.getBoundingClientRect().top;
          const rowEnd = this.#rowRightOf(fromStaff) + SIGN_ARROW_GAP_PX;
          const out = signArrowSegments(from.box, {
            left: rowEnd,
            right: rowEnd,
            y: outY,
            signed: true,
          });
          draw(out && { ...out, head: false });
          const rowStart = Math.min(
            this.#rowNotesLeftOf(toStaff, rootRect) + rootRect.left,
            to.box.left - SIGN_ARROW_GAP_PX - SIGN_ARROW_HEADED_MIN_PX
          );
          draw(
            signArrowSegments(
              { left: rowStart, right: rowStart, y: to.box.y, signed: false },
              to.box
            )
          );
        });
      }
    }

    // Continues a sign trill whose tie chain runs past its bar, at its signs'
    // height, drawing the signs again where a new system starts.
    #drawSignTrillContinuations(
      overlay: SVGSVGElement,
      rootRect: DOMRect
    ): void {
      for (const { track, elements, barOf } of this.#trackVoices()) {
        elements.forEach((element, i) => {
          const entry = noteOrChordOf(element);
          if (entry === null || !entry.drawnSignTrill) {
            return;
          }
          let last = i;
          while (
            last + 1 < elements.length &&
            tiesOn(noteOrChordOf(elements[last])?.tie ?? null) &&
            noteOrChordOf(elements[last + 1]) !== null
          ) {
            last++;
          }
          if (barOf[last] === barOf[i]) {
            return;
          }
          const startStaff = track[barOf[i]].staff as SignStaff;
          const boxes = startStaff.signBoxes?.(element) ?? null;
          if (boxes === null) {
            return;
          }
          const offsetY =
            boxes.middleY - startStaff.getBoundingClientRect().top;
          for (let bar = barOf[i] + 1; bar <= barOf[last]; bar++) {
            const { staff, rowIndex } = track[bar];
            const staffRect = staff.getBoundingClientRect();
            const y = staffRect.top + offsetY - rootRect.top;
            let x1 = this.#computeNotesAreaLeftForStaff(staff, rootRect);
            const marks = entry.marks;
            if (rowIndex !== track[bar - 1].rowIndex && marks !== null) {
              const block = signBlock(marks, 0, 0);
              if (block !== null) {
                const centerX = x1 - block.left;
                const dy = y - block.middleY;
                marks.signs.forEach((sign, k) => {
                  overlay.appendChild(
                    createSignGlyph(
                      sign,
                      centerX + block.centers[k].x,
                      block.centers[k].y + dy
                    )
                  );
                });
                x1 = centerX + block.right + SIGN_TRILL_GAP_PX;
              }
            }
            const next = elements[last + 1];
            const x2 =
              bar < barOf[last]
                ? staffRect.right - rootRect.left
                : next !== undefined && barOf[last + 1] === bar
                ? next.getBoundingClientRect().left -
                  rootRect.left -
                  PHONEME_SPAN_END_GAP_PX
                : staffRect.right - rootRect.left - PHONEME_BARLINE_GAP_PX;
            const trill = createSignTrillSvg(x1, x2, y);
            if (trill !== null) {
              overlay.appendChild(trill);
            }
          }
        });
      }
    }

    // The right edge (client px) of the system a staff stands in: its
    // track's last staff in that row.
    #rowRightOf(staff: Element): number {
      for (const track of this.#buildStaffTracks()) {
        const slot = track.find((candidate) => candidate.staff === staff);
        if (slot !== undefined) {
          const row = track.filter(
            (candidate) => candidate.rowIndex === slot.rowIndex
          );
          return row[row.length - 1].staff.getBoundingClientRect().right;
        }
      }
      return staff.getBoundingClientRect().right;
    }

    // The arrows of phoneme runs over a barline, at their phonemes' height;
    // over a system break, one to the end of the system without a head and a
    // lead-in to the next phoneme.
    #drawPhonemeArrows(overlay: SVGSVGElement, rootRect: DOMRect): void {
      for (const { from, to } of this.#crossBarPhonemes().links) {
        const fromBox = from.staff.phonemeBoxes?.(from.element)[from.index];
        const toBox = to.staff.phonemeBoxes?.(to.element)[to.index];
        if (fromBox === undefined || toBox === undefined) {
          continue;
        }
        const draw = (
          arrow: { fromX: number; toX: number; head: boolean } | null,
          y: number
        ) => {
          if (arrow !== null) {
            overlay.appendChild(
              createPhonemeArrowSvg(
                arrow.fromX - rootRect.left,
                arrow.toX - rootRect.left,
                y - rootRect.top,
                arrow.head
              )
            );
          }
        };
        if (from.rowIndex === to.rowIndex) {
          draw(phonemeArrow(fromBox.right, toBox.left), fromBox.arrowY);
          continue;
        }
        const out = phonemeArrow(
          fromBox.right,
          this.#rowRightOf(from.staff) + PHONEME_ARROW_GAP_PX
        );
        draw(out && { ...out, head: false }, fromBox.arrowY);
        // From the start of the system, and long enough for its head.
        const rowStart =
          this.#rowNotesLeftOf(to.staff, rootRect) + rootRect.left;
        draw(
          phonemeArrow(
            Math.min(
              rowStart,
              toBox.left -
                2 * PHONEME_ARROW_GAP_PX -
                PHONEME_ARROW_HEAD_LENGTH_PX -
                CONTINUED_CONNECTOR_LEAD_PX
            ) - PHONEME_ARROW_GAP_PX,
            toBox.left
          ),
          toBox.arrowY
        );
      }
    }

    #warnedSwells = new WeakSet<Element>();

    #warnSwellOnce(element: Element, message: string): void {
      if (!this.#warnedSwells.has(element)) {
        this.#warnedSwells.add(element);
        console.warn(message, element);
      }
    }

    // Tells each staff which of its swells an earlier bar's covers, and the
    // `dynamic-end` to draw where a swell over a barline ends. Returns whether
    // any staff changed.
    #updateSwellContinuations({
      swells,
      covered,
    }: {
      swells: readonly CrossBarSwell[];
      covered: readonly NoteOrChordElementType[];
    }): boolean {
      const byStaff = new Map<
        Element,
        { covered: Set<Element>; dynamicEnds: Map<Element, DynamicMarking> }
      >();
      const forStaff = (staff: Element) => {
        const entry = byStaff.get(staff) ?? {
          covered: new Set<Element>(),
          dynamicEnds: new Map<Element, DynamicMarking>(),
        };
        byStaff.set(staff, entry);
        return entry;
      };
      for (const element of covered) {
        const staff = element.closest(NOTATION_STAFF_TAGS);
        if (staff !== null) {
          forStaff(staff).covered.add(element);
        }
        this.#warnSwellOnce(
          element,
          '[music-composition] swell is not drawn: an earlier swell on its tie chain covers it'
        );
      }
      for (const { owner, entries } of swells) {
        const marking = owner.dynamicEnd ?? null;
        const last = entries[entries.length - 1];
        if (marking !== null) {
          forStaff(last.staff).dynamicEnds.set(last.element, marking);
        }
      }
      let changed = false;
      for (const staff of Array.from(
        this.querySelectorAll<SwellStaff>(NOTATION_STAFF_TAGS)
      )) {
        if (staff.swellContinuations === undefined) {
          continue;
        }
        const before = staff.swellContinuations;
        staff.swellContinuations = byStaff.get(staff) ?? {
          covered: new Set(),
          dynamicEnds: new Map(),
        };
        changed ||= staff.swellContinuations !== before;
      }
      return changed;
    }

    // Each swell over a barline, one row of wedges per system it crosses: on
    // its start's dynamics row, or in the gap for a shared one, with the gap
    // between its wedges over the chain's middle beat.
    #drawCrossBarSwells(
      swells: readonly CrossBarSwell[],
      overlay: SVGSVGElement,
      rootRect: DOMRect,
      obstaclesOf: () => EntryObstacles
    ): void {
      const tracks = this.#buildStaffTracks();
      for (const swell of swells) {
        const { owner, entries } = swell;
        const shape = owner.swell;
        const geometries = entries.map(({ element, staff }) =>
          staff.swellEntryGeometry?.(element)
        );
        if (
          shape === null ||
          geometries.some(
            (geometry) => geometry === null || geometry === undefined
          )
        ) {
          continue;
        }
        const at = (index: number) =>
          geometries[index] as NonNullable<(typeof geometries)[number]>;
        const ownerStaff = entries[0].staff as DynamicsRowStaff;
        const side = ownerStaff.dynamicsSideOf?.(owner) ?? 'below';
        const track = tracks[swell.track];
        const rowIndices = [...new Set(entries.map((entry) => entry.rowIndex))];
        const rowStaves = (rowIndex: number) =>
          track.filter((slot) => slot.rowIndex === rowIndex);
        const rows: SwellRow[] = rowIndices.map((rowIndex, row) => {
          const staves = rowStaves(rowIndex);
          const firstEntry = entries.find(
            (entry) => entry.rowIndex === rowIndex
          );
          const lastEntryIndex =
            entries.length -
            1 -
            [...entries]
              .reverse()
              .findIndex((entry) => entry.rowIndex === rowIndex);
          return {
            startX:
              row === 0
                ? at(0).startX - rootRect.left
                : this.#computeNotesAreaLeftForStaff(staves[0].staff, rootRect),
            endX:
              row === rowIndices.length - 1
                ? at(lastEntryIndex).endX - rootRect.left
                : staves[staves.length - 1].staff.getBoundingClientRect()
                    .right - rootRect.left,
            centerY:
              this.#hairpinRowY(
                (firstEntry?.staff ?? null) as DynamicsRowStaff | null,
                side,
                rootRect
              ) - HAIRPIN_AXIS_RISE_PX,
          };
        });
        let beat = 0;
        const pieces: SwellPiece[] = entries.map((entry, index) => {
          const row = rowIndices.indexOf(entry.rowIndex);
          const next = entries[index + 1];
          const startBeat = beat;
          beat += at(index).beats;
          return {
            row,
            startBeat,
            endBeat: beat,
            startX: at(index).x - rootRect.left,
            endX:
              next === undefined
                ? at(index).endX - rootRect.left
                : next.rowIndex === entry.rowIndex
                ? at(index + 1).x - rootRect.left
                : rows[row].endX,
          };
        });
        const mid = swellMidpoint(pieces);
        const segments = resolveSwellSegments({
          shape,
          rows,
          mid,
          minGap: swellGapForPhonemes(
            mid.x + rootRect.left,
            entries
              .filter((entry) => entry.rowIndex === rowIndices[mid.row])
              .flatMap(
                ({ element, staff }) =>
                  (staff as PhonemeStaff).phonemeBoxes?.(element) ?? []
              )
          ),
        });
        if (segments === null) {
          this.#warnSwellOnce(
            owner,
            '[music-composition] swell is not drawn: its dynamics leave no room for it'
          );
          continue;
        }
        const group = createSwellSvg(
          owner.dynamicShared
            ? segments.map((segment) => {
                const row = rows.findIndex(
                  (candidate) => candidate.centerY === segment.centerY
                );
                const staff =
                  entries.find(
                    (entry) => entry.rowIndex === rowIndices[Math.max(row, 0)]
                  )?.staff ?? null;
                return {
                  ...segment,
                  centerY:
                    this.#sharedSegmentY(
                      segment,
                      staff,
                      rootRect,
                      null,
                      null,
                      obstaclesOf
                    ) ?? segment.centerY,
                };
              })
            : segments
        );
        overlay.appendChild(group);
      }
    }

    // A shared (both-hands) hairpin segment's centre line in the gap below
    // `staff`, clear of the beams and entries there. Null with no gap.
    #sharedSegmentY(
      segment: HairpinSegment,
      staff: HTMLElement | null,
      rootRect: DOMRect,
      startText: HairpinEndpointText | null,
      endText: HairpinEndpointText | null,
      obstaclesOf: () => EntryObstacles
    ): number | null {
      const gap = this.#sharedHairpinGap(staff, rootRect);
      if (gap === null) {
        return null;
      }
      const entryObstacles = obstaclesOf();
      return resolveSharedHairpinY({
        kind: segment.kind,
        startX: segment.startX,
        endX: segment.endX,
        openHeight: HAIRPIN_OPEN_HEIGHT,
        topGapEdgeY: gap.topGapEdgeY,
        bottomGapEdgeY: gap.bottomGapEdgeY,
        beamSlices: entryObstacles.beamSlices,
        obstacles: [
          ...entryObstacles.entries.flatMap((entry) => entry.glyphRects),
          ...entryObstacles.decorationRects,
        ],
        startText,
        endText,
      });
    }

    #headCenterX(element: NoteOrChordElementType, rootRect: DOMRect): number {
      const heads = Array.from(
        element.shadowRoot?.querySelectorAll('.head') ?? [],
        (head) => head.getBoundingClientRect()
      );
      if (heads.length === 0) {
        const rect = element.getBoundingClientRect();
        return rect.left + rect.width / 2 - rootRect.left;
      }
      return (
        heads.reduce((sum, rect) => sum + rect.left + rect.width / 2, 0) /
          heads.length -
        rootRect.left
      );
    }

    // The gap between `staff` and its partner in the same measure — the next
    // staff down, or the one above for a measure's last staff.
    #sharedHairpinGap(
      staff: HTMLElement | null,
      rootRect: DOMRect
    ): { topGapEdgeY: number; bottomGapEdgeY: number } | null {
      const measure = staff?.closest(MUSIC_MEASURE);
      if (!staff || !measure) {
        return null;
      }
      const staves = Array.from(measure.children).filter((el) =>
        isStaffNodeName(el.nodeName)
      ) as HTMLElement[];
      const index = staves.indexOf(staff);
      const partner = staves[index + 1 < staves.length ? index + 1 : index - 1];
      if (!partner || partner === staff) {
        return null;
      }
      const containerRect = (element: HTMLElement) =>
        element.shadowRoot
          ?.querySelector('.staff-container')
          ?.getBoundingClientRect() ?? element.getBoundingClientRect();
      const [upper, lower] =
        staves.indexOf(partner) > index ? [staff, partner] : [partner, staff];
      return {
        topGapEdgeY: containerRect(upper).bottom - rootRect.top,
        bottomGapEdgeY: containerRect(lower).top - rootRect.top,
      };
    }

    // Groups every measure's Nth staff into a "track" across the
    // composition, in row order.
    #buildStaffTracks(): { staff: HTMLElement; rowIndex: number }[][] {
      const rows = this.#computeMeasureRows();
      const rowIndexByMeasure = new Map<HTMLElement, number>();
      rows.forEach((row, rowIndex) => {
        for (const measure of row) {
          rowIndexByMeasure.set(measure, rowIndex);
        }
      });
      const measures = rows.flat();

      const stavesByMeasure = new Map<HTMLElement, HTMLElement[]>();
      let maxStaffCount = 0;
      for (const measure of measures) {
        const staves = Array.from(measure.children).filter((el) =>
          isStaffNodeName(el.nodeName)
        ) as HTMLElement[];
        stavesByMeasure.set(measure, staves);
        maxStaffCount = Math.max(maxStaffCount, staves.length);
      }

      const tracks: { staff: HTMLElement; rowIndex: number }[][] = [];
      for (let staffIndex = 0; staffIndex < maxStaffCount; staffIndex++) {
        const track: { staff: HTMLElement; rowIndex: number }[] = [];
        for (const measure of measures) {
          const staff = stavesByMeasure.get(measure)?.[staffIndex];
          if (staff) {
            track.push({
              staff,
              rowIndex: rowIndexByMeasure.get(measure) ?? 0,
            });
          }
        }
        tracks.push(track);
      }
      return tracks;
    }

    // Flutter-tongue passages run on across barlines, one track per voice:
    // each staff learns which of its voices enter with a passage open, and a
    // flutter-tongued note tied into an ordinary one without `ord.` warns.
    #updateFlutterPassages() {
      for (const track of this.#buildStaffTracks()) {
        const staves = track.map(({ staff }) => staff as FlutterCarryInTarget);
        if (!staves.some((staff) => 'flutterCarryIn' in staff)) {
          continue;
        }
        const flattened = staves.map((staff) =>
          flattenStaffSlotElements(Array.from(staff.children))
        );
        const carryIn = staves.map(() => new Set<VoiceNumber>());
        for (const voiceNumber of [1, 2, 3] as VoiceNumber[]) {
          const elements: NoteChordOrRestElementType[] = [];
          const measureIndexOf: number[] = [];
          const openAtStart: boolean[] = [];
          let open = false;
          flattened.forEach((flatten, measureIndex) => {
            const voiceElements =
              flatten.voices.get(voiceNumber)?.flatElements ?? [];
            openAtStart.push(open);
            open = resolveFlutterPassages(
              voiceElements.map(flutterEntryOf),
              open
            ).openAtEnd;
            elements.push(...voiceElements);
            measureIndexOf.push(...voiceElements.map(() => measureIndex));
          });
          openAtStart.forEach((isOpen, measureIndex) => {
            if (isOpen) {
              carryIn[measureIndex].add(voiceNumber);
            }
          });
          const { missingCancels } = resolveFlutterPassages(
            elements.map(flutterEntryOf),
            false
          );
          for (const i of missingCancels) {
            const element = elements[i];
            if (this.#warnedFlutterCancels.has(element)) {
              continue;
            }
            this.#warnedFlutterCancels.add(element);
            const staff = staves[measureIndexOf[i]];
            const number =
              staff.closest(MUSIC_MEASURE)?.getAttribute('number') ??
              `${measureIndexOf[i] + 1}`;
            console.warn(
              `[music-composition] ${missingFlutterCancelWarning(
                `measure ${number}`
              )}`
            );
          }
        }
        staves.forEach((staff, measureIndex) => {
          if ('flutterCarryIn' in staff) {
            staff.flutterCarryIn = carryIn[measureIndex];
          }
        });
      }
    }

    // Continues a trill line whose tie chain runs past its measure: the
    // tie-chain walk runs over each track's concatenated elements, split into
    // one segment per measure, restating the sign at a new row.
    #redrawTrills() {
      const overlay = this.shadowRoot?.querySelector<SVGSVGElement>(
        '.trill-continuation-overlay'
      );
      const wrapper = this.shadowRoot?.querySelector<HTMLElement>(
        '.composition-wrapper'
      );
      if (!overlay || !wrapper) {
        return;
      }

      while (overlay.firstChild) {
        overlay.removeChild(overlay.firstChild);
      }

      const rootRect = wrapper.getBoundingClientRect();

      for (const track of this.#buildStaffTracks()) {
        if (track.length < 2) {
          continue;
        }

        const globalElements: NoteChordOrRestElementType[] = [];
        const measureBoundaries: TrillMeasureBoundary[] = [];
        for (const { staff } of track) {
          const { flatElements } = flattenSlotElements(
            Array.from(staff.children)
          );
          const startIndex = globalElements.length;
          globalElements.push(...flatElements);
          measureBoundaries.push({
            startIndex,
            endIndex: globalElements.length,
          });
        }

        for (const span of resolveTrillSpans(globalElements)) {
          if (!span.hasLine) {
            continue;
          }
          const segments = resolveTrillContinuationSegments(
            measureBoundaries,
            span
          );
          if (segments.length === 0) {
            continue;
          }

          const startElement = globalElements[span.startIndex] as
            | NoteElementType
            | ChordElementType;
          const restatesSign = startElement.trillContinuation !== 'line-only';

          for (const segment of segments) {
            const { staff, rowIndex } = track[segment.measureIndex];
            const isRowWrap =
              rowIndex !== track[segment.measureIndex - 1].rowIndex;

            const staffRect = staff.getBoundingClientRect();
            const y = staffRect.top - rootRect.top + TRILL_LINE_ROOT_Y_OFFSET;
            const notesAreaLeft = this.#computeNotesAreaLeftForStaff(
              staff,
              rootRect
            );

            let lineStartX = notesAreaLeft;
            if (isRowWrap && restatesSign) {
              const { element: sign, width: signWidth } =
                createTrillContinuationSignSvg({
                  leftX: notesAreaLeft,
                  bottomY: y,
                });
              overlay.appendChild(sign);
              lineStartX = notesAreaLeft + signWidth + TRILL_SIGN_LINE_GAP_PX;
            }

            const measureStart =
              measureBoundaries[segment.measureIndex].startIndex;
            let lineEndX: number;
            if (segment.stopAtLocalIndex !== null) {
              const stopElement =
                globalElements[measureStart + segment.stopAtLocalIndex];
              lineEndX =
                stopElement.getBoundingClientRect().right - rootRect.left;
            } else if (segment.endBeforeLocalIndex !== null) {
              const nextElement =
                globalElements[measureStart + segment.endBeforeLocalIndex];
              lineEndX =
                nextElement.getBoundingClientRect().left -
                rootRect.left -
                TRILL_LINE_END_GAP_PX;
            } else {
              lineEndX = staffRect.right - rootRect.left;
            }

            const line = createTrillLineSvg({
              startX: lineStartX,
              endX: lineEndX,
              bottomY: y,
              double: span.double,
            });
            if (line) {
              overlay.appendChild(line);
            }
            if (segment.stopAtLocalIndex !== null) {
              overlay.appendChild(
                createTrillNotchSvg(lineEndX, y, span.double)
              );
            }
          }
        }
      }
      this.#drawSignTrillContinuations(overlay, rootRect);
    }

    // Octave lines across barlines, one track per voice. Resolved apart from
    // drawing so each measure learns which of its
    // elements a continuing line covers before its gap passes run (see
    // <music-measure>'s applyOctaveContinuationCoverage).
    #resolveOctaveContinuations(): OctaveContinuation[] {
      const continuations: OctaveContinuation[] = [];
      for (const track of this.#buildStaffTracks()) {
        if (track.length < 2) {
          continue;
        }

        // Flattened once per staff in the track, reused across every voice
        // number below — flattenStaffSlotElements does its own real work
        // (warnings, clef markers) regardless of which voice is queried.
        const staffFlattenResults = track.map(({ staff }) =>
          flattenStaffSlotElements(Array.from(staff.children))
        );

        for (const voiceNumber of [1, 2, 3] as VoiceNumber[]) {
          const globalElements: NoteChordOrRestElementType[] = [];
          const measureBoundaries: OctaveMeasureBoundary[] = [];
          for (const flatten of staffFlattenResults) {
            const flatElements =
              flatten.voices.get(voiceNumber)?.flatElements ?? [];
            const startIndex = globalElements.length;
            globalElements.push(...flatElements);
            measureBoundaries.push({
              startIndex,
              endIndex: globalElements.length,
            });
          }

          const hasOctaveShiftElement = globalElements.some(
            (element) =>
              (isNoteNodeName(element.nodeName) ||
                isChordNodeName(element.nodeName)) &&
              (element as NoteElementType | ChordElementType).octaveShift !==
                null
          );
          if (!hasOctaveShiftElement) {
            continue;
          }

          const { spans, warnings } = resolveOctaveSpans(globalElements);
          for (const warning of warnings) {
            console.warn(warning);
          }

          for (const span of spans) {
            const startElement = globalElements[span.startIndex] as
              | NoteElementType
              | ChordElementType;
            const segments = resolveOctaveContinuationSegments(
              measureBoundaries,
              span
            );
            if (segments.length === 0) {
              continue;
            }
            const startMeasureIndex = segments[0].measureIndex - 1;
            const start: OctaveSpanStart = {
              staff: track[startMeasureIndex].staff,
              element: startElement,
              rowIndex: track[startMeasureIndex].rowIndex,
              covered: globalElements.slice(
                span.startIndex,
                measureBoundaries[startMeasureIndex].endIndex
              ),
            };
            for (const segment of segments) {
              const { staff, rowIndex } = track[segment.measureIndex];
              const { startIndex, endIndex } =
                measureBoundaries[segment.measureIndex];
              const stopIndex =
                segment.stopAtLocalIndex === null
                  ? endIndex
                  : startIndex + segment.stopAtLocalIndex + 1;
              continuations.push({
                staff,
                span,
                start,
                rowIndex,
                rowY: null,
                raisesPitch: isOctaveRaise(span.amount),
                isRowWrap:
                  rowIndex !== track[segment.measureIndex - 1].rowIndex,
                restatesSign: startElement.octaveContinuation !== 'line-only',
                covered: globalElements.slice(startIndex, stopIndex),
                stopElement:
                  segment.stopAtLocalIndex === null
                    ? null
                    : globalElements[stopIndex - 1],
              });
            }
          }
        }
      }
      return continuations;
    }

    // One height per system for each line crossing a barline: the most
    // outward row any of its measures in that system needs (each staff
    // computes its own share with its usual clearance). The starting staff
    // is told so its part runs on to its barline at that height; the
    // continuations are drawn at it, and the staves they pass over make
    // headroom for them. A new system starts fresh, so each row
    // gets its own height. Staves of one track share local coordinates
    // within a row, since row alignment matches their margins.
    #applyOctaveRowHeights(continuations: readonly OctaveContinuation[]): void {
      const bySpan = new Map<OctaveSpanStart, OctaveContinuation[]>();
      for (const continuation of continuations) {
        bySpan.set(continuation.start, [
          ...(bySpan.get(continuation.start) ?? []),
          continuation,
        ]);
      }

      const rowsByStaff = new Map<
        Element,
        Map<Element, { rowY: number; raisesPitch: boolean; starts: boolean }>
      >();
      const addRow = (
        staff: Element,
        element: Element | undefined,
        row: { rowY: number; raisesPitch: boolean; starts: boolean }
      ) => {
        if (element === undefined) {
          return;
        }
        const staffRows = rowsByStaff.get(staff) ?? new Map();
        staffRows.set(element, row);
        rowsByStaff.set(staff, staffRows);
      };
      for (const [start, segments] of bySpan) {
        const { amount } = segments[0].span;
        const raisesPitch = isOctaveRaise(amount);
        const rowYs = new Map<number, number>();
        for (const piece of [start, ...segments]) {
          const y =
            (piece.staff as OctaveRowSource).octaveRowY?.(
              piece.covered,
              amount
            ) ?? null;
          if (y === null) {
            continue;
          }
          const current = rowYs.get(piece.rowIndex);
          rowYs.set(
            piece.rowIndex,
            current === undefined
              ? y
              : raisesPitch
              ? Math.min(current, y)
              : Math.max(current, y)
          );
        }
        for (const segment of segments) {
          segment.rowY = rowYs.get(segment.rowIndex) ?? null;
          if (segment.rowY !== null) {
            addRow(segment.staff, segment.covered[0], {
              rowY: segment.rowY,
              raisesPitch,
              starts: false,
            });
          }
        }
        const startRowY = rowYs.get(start.rowIndex);
        if (startRowY !== undefined) {
          addRow(start.staff, start.element, {
            rowY: startRowY,
            raisesPitch,
            starts: true,
          });
        }
      }

      for (const staff of Array.from(
        this.querySelectorAll<OctaveRowSource>(STAFF_TAGS)
      )) {
        if ('octaveContinuations' in staff) {
          staff.octaveContinuations = rowsByStaff.get(staff) ?? null;
        }
      }
    }

    #measures(): HTMLElement[] {
      return Array.from(this.querySelectorAll<HTMLElement>(MUSIC_MEASURE));
    }

    #applyOctaveContinuationCoverage(
      continuations: readonly OctaveContinuation[]
    ): void {
      const byMeasure = new Map<
        Element,
        Map<Element, NoteChordOrRestElementType[][]>
      >();
      for (const { staff, covered } of continuations) {
        const measure = staff.closest(MUSIC_MEASURE);
        if (measure === null) {
          continue;
        }
        const byStaff = byMeasure.get(measure) ?? new Map();
        byStaff.set(staff, [...(byStaff.get(staff) ?? []), covered]);
        byMeasure.set(measure, byStaff);
      }
      for (const measure of this.#measures()) {
        (
          measure as OctaveContinuationReceiver
        ).applyOctaveContinuationCoverage?.(
          byMeasure.get(measure) ?? new Map()
        );
      }
    }

    // Draws every continuation, broken where its staff's measure breaks a
    // one-hand line around the other hand's notes of a shared beam (the
    // staff's crossStaffOctaveBreakAfter), then hands each measure what was
    // drawn over it. Returns whether any measure moved its gap content in
    // response, so the caller can redraw what reads it.
    #redrawOctaveSigns(continuations: readonly OctaveContinuation[]): boolean {
      const overlay = this.shadowRoot?.querySelector<SVGSVGElement>(
        '.octave-continuation-overlay'
      );
      const wrapper = this.shadowRoot?.querySelector<HTMLElement>(
        '.composition-wrapper'
      );
      if (!overlay || !wrapper) {
        return false;
      }

      while (overlay.firstChild) {
        overlay.removeChild(overlay.firstChild);
      }

      const rootRect = wrapper.getBoundingClientRect();
      const drawnByMeasure = new Map<
        Element,
        Map<Element, SVGGraphicsElement[]>
      >();

      for (const continuation of continuations) {
        const { staff, span, raisesPitch, stopElement } = continuation;
        const drawn: SVGGraphicsElement[] = [];
        const draw = (element: SVGGraphicsElement) => {
          overlay.appendChild(element);
          drawn.push(element);
        };

        const toClientY = (staff as OctaveRowSource).octaveLocalToClientY;
        if (toClientY === undefined) {
          continue;
        }
        const staffRect = staff.getBoundingClientRect();
        // Read through the staff's own transform at draw time, so a staff a
        // gap pass has since moved is followed.
        const y =
          toClientY.call(
            staff,
            continuation.rowY ??
              (raisesPitch
                ? OCTAVE_SIGN_ABOVE_STAFF_Y
                : OCTAVE_SIGN_BELOW_STAFF_Y)
          ) - rootRect.top;
        const notesAreaLeft = this.#computeNotesAreaLeftForStaff(
          staff,
          rootRect
        );

        const signWidth = octaveSignWidth(span.amount, span.mode);
        let lineStartX = notesAreaLeft;
        if (continuation.isRowWrap && continuation.restatesSign) {
          const { element: sign, width: signWidth } =
            createOctaveContinuationSignSvg(
              span.amount,
              span.mode,
              notesAreaLeft,
              y,
              true
            );
          draw(sign);
          lineStartX = notesAreaLeft + signWidth + OCTAVE_SIGN_LINE_GAP_PX;
        }

        const breaks =
          (staff as OctaveBreakSource).crossStaffOctaveBreakAfter ?? null;
        const pitched = continuation.covered.filter(
          (element) => element.nodeName !== MUSIC_REST_NODE
        );
        pitched.forEach((element, k) => {
          if (!breaks?.has(element) || k === pitched.length - 1) {
            return;
          }
          const breakX =
            element.getBoundingClientRect().right -
            rootRect.left +
            OCTAVE_SIGN_TRAILING_GAP_PX;
          draw(createOctaveExtensionLineSvg(lineStartX, breakX, y));
          draw(createOctaveCornerSvg(breakX, y, raisesPitch));
          const signX =
            pitched[k + 1].getBoundingClientRect().left -
            rootRect.left -
            OCTAVE_SIGN_LEADING_GAP_PX -
            signWidth;
          draw(createOctaveSignSvg(span.amount, signX, y, span.mode));
          lineStartX = signX + signWidth;
        });

        // Line and corner end at the stop note plus the trailing gap, else at
        // the staff's right edge (its barline); never before lineStartX plus
        // the corner's foot, so a wide restated label can't fold it back.
        const lineEndX = Math.max(
          lineStartX + OCTAVE_SIGN_CORNER_PX,
          stopElement === null
            ? staffRect.right - rootRect.left
            : stopElement.getBoundingClientRect().right -
                rootRect.left +
                OCTAVE_SIGN_TRAILING_GAP_PX
        );
        draw(createOctaveExtensionLineSvg(lineStartX, lineEndX, y));
        if (stopElement !== null) {
          draw(createOctaveCornerSvg(lineEndX, y, raisesPitch));
          if (span.closedBy === 'loco') {
            draw(
              createOctaveLocoLabelSvg(lineEndX + OCTAVE_LOCO_GAP_PX, y, false)
            );
          }
        }

        const measure = staff.closest(MUSIC_MEASURE);
        if (measure !== null) {
          const byStaff = drawnByMeasure.get(measure) ?? new Map();
          byStaff.set(staff, [...(byStaff.get(staff) ?? []), ...drawn]);
          drawnByMeasure.set(measure, byStaff);
        }
      }

      let changed = false;
      for (const measure of this.#measures()) {
        const measureRect = measure.getBoundingClientRect();
        const rects = new Map(
          Array.from(drawnByMeasure.get(measure) ?? [], ([staff, drawn]) => [
            staff,
            drawn.map((element) => {
              const rect = element.getBoundingClientRect();
              return {
                left: rect.left - measureRect.left,
                right: rect.right - measureRect.left,
                top: rect.top - measureRect.top,
                bottom: rect.bottom - measureRect.top,
              };
            }),
          ])
        );
        changed =
          ((
            measure as OctaveContinuationReceiver
          ).applyOctaveContinuationRects?.(rects) ??
            false) ||
          changed;
      }
      return changed;
    }

    #updateDescribeVisibility() {
      const rows = this.#computeMeasureRows();
      for (const row of rows) {
        for (let i = 0; i < row.length; i++) {
          const isFirstInRow = i === 0;
          Array.from(row[i].children)
            .filter((el) => isStaffNodeName(el.nodeName))
            .forEach((staff) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed, same pattern as refreshInheritedAttrs
              (staff as any).showDescribe = isFirstInRow;
            });
        }
      }
    }

    // Compares every pair of adjacent measures (effectiveStartClef/
    // effectiveEndClef). A differing pair sets clefChangeAtBoundary so the
    // incoming staff shows its clef; at a row wrap the outgoing staff warns of
    // the new clef. Returns those courtesy clefs by outgoing staff.
    #updateClefContinuity(
      held: ReadonlyMap<HTMLElement, ReadonlySet<Component>>
    ): Map<HTMLElement, ClefType> {
      const courtesyClefs = new Map<HTMLElement, ClefType>();
      // Assigned once at the end: toggling a flag off and on within a pass
      // re-renders and reschedules a redraw forever.
      const staffsNeedingClefChangeFlag = new Set<HTMLElement>();

      // Staves are matched by ordinal position within their measure (1st
      // staff vs 1st, 2nd vs 2nd) — assumes consistent voice ordering across
      // measures, which holds for this library's single-line-per-measure
      // composition model.
      this.#forEachAdjacentStaffPair((outgoing, incoming, isRowWrap) => {
        const outgoingClef: ClefType | null =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed call to avoid cross-module import
          (outgoing as any).effectiveEndClef ?? null;
        const incomingClef: ClefType | null =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed call to avoid cross-module import
          (incoming as any).effectiveStartClef ?? null;
        // null means "not clef-comparable" (a vocal or guitar-tab staff).
        if (
          outgoingClef === null ||
          incomingClef === null ||
          outgoingClef === incomingClef ||
          held.get(incoming)?.has('clef')
        ) {
          return;
        }
        staffsNeedingClefChangeFlag.add(incoming);
        if (isRowWrap) {
          courtesyClefs.set(outgoing, incomingClef);
        }
      });

      Array.from(this.querySelectorAll(STAFF_TAGS)).forEach((staff) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed call to avoid cross-module import
        (staff as any).clefChangeAtBoundary = staffsNeedingClefChangeFlag.has(
          staff as HTMLElement
        );
      });
      return courtesyClefs;
    }

    // A key change at a barline: the incoming staff draws it (naturals, then
    // the new key) mid-row; at a row wrap the outgoing staff warns of it and
    // the new row shows only the new key. Returns those courtesy keys by
    // outgoing staff.
    #updateKeySignatureContinuity(
      held: ReadonlyMap<HTMLElement, ReadonlySet<Component>>
    ): Map<HTMLElement, KeyChange> {
      const courtesyKeys = new Map<HTMLElement, KeyChange>();
      const changes = new Map<HTMLElement, KeyChange>();
      this.#forEachAdjacentStaffPair((outgoing, incoming, isRowWrap) => {
        const from: KeySignatureState | undefined = (outgoing as KeyStaff)
          .effectiveKeySignature;
        const to: KeySignatureState | undefined = (incoming as KeyStaff)
          .effectiveKeySignature;
        if (from === undefined || to === undefined) {
          return;
        }
        if (keySignatureEquals(from, to) || held.get(incoming)?.has('key')) {
          return;
        }
        changes.set(incoming, { from, to });
        if (isRowWrap) {
          courtesyKeys.set(outgoing, { from, to });
        }
      });
      this.querySelectorAll<KeyStaff>(STAFF_TAGS).forEach((staff) => {
        if ('keyChangeAtBoundary' in staff) {
          staff.keyChangeAtBoundary = changes.get(staff) ?? null;
        }
      });
      return courtesyKeys;
    }

    // Each staff's end-of-measure warnings, assigned once.
    #assignEndWarnings(
      courtesyClefs: ReadonlyMap<HTMLElement, ClefType>,
      courtesyKeys: ReadonlyMap<HTMLElement, KeyChange>,
      repeatWarnings: ReadonlyMap<HTMLElement, EndWarnings>
    ): void {
      this.querySelectorAll<KeyStaff>(STAFF_TAGS).forEach((staff) => {
        if (!('endWarnings' in staff)) {
          return;
        }
        const clef = courtesyClefs.get(staff) ?? null;
        const key = courtesyKeys.get(staff) ?? null;
        const courtesy: EndWarnings | null =
          clef === null && key === null
            ? null
            : { clef, key, time: null, reservesWidth: false };
        staff.endWarnings = mergeEndWarnings(
          courtesy,
          repeatWarnings.get(staff) ?? null
        );
      });
    }

    // Calls `visit` for every pair of same-ordinal staves in adjacent
    // measures, in measure order.
    #forEachAdjacentStaffPair(
      visit: (
        outgoing: HTMLElement,
        incoming: HTMLElement,
        isRowWrap: boolean
      ) => void
    ): void {
      const rows = this.#computeMeasureRows();
      const rowIndexByMeasure = new Map<HTMLElement, number>();
      rows.forEach((row, rowIndex) => {
        for (const measure of row) {
          rowIndexByMeasure.set(measure, rowIndex);
        }
      });
      const measures = rows.flat();
      const stavesOf = (measure: HTMLElement) =>
        Array.from(measure.children).filter((el) =>
          isStaffNodeName(el.nodeName)
        ) as HTMLElement[];
      for (let i = 1; i < measures.length; i++) {
        const isRowWrap =
          rowIndexByMeasure.get(measures[i - 1]) !==
          rowIndexByMeasure.get(measures[i]);
        const outgoingStaves = stavesOf(measures[i - 1]);
        const incomingStaves = stavesOf(measures[i]);
        const pairCount = Math.min(
          outgoingStaves.length,
          incomingStaves.length
        );
        for (let staffIndex = 0; staffIndex < pairCount; staffIndex++) {
          visit(
            outgoingStaves[staffIndex],
            incomingStaves[staffIndex],
            isRowWrap
          );
        }
      }
    }

    // A time signature is shown only on the first measure, or on a later
    // measure whose resolved time signature differs from the measure right
    // before it. Guitar tab draws no time signature, so only classical
    // staves are flagged.
    #updateTimeSignatureContinuity(
      held: ReadonlyMap<HTMLElement, ReadonlySet<Component>>
    ) {
      const measures = this.#computeMeasureRows().flat();

      // Computed first, assigned once at the end — see #updateClefContinuity
      // for why a reset-then-set two-pass assignment perpetually reschedules
      // a redraw for any staff whose flag legitimately stays true.
      const staffsNeedingTimeChangeFlag = new Set<StaffElementBaseType>();

      for (let i = 1; i < measures.length; i++) {
        const outgoingStaves = Array.from(measures[i - 1].children).filter(
          (el) => isStaffNodeName(el.nodeName)
        ) as StaffElementBaseType[];
        const incomingStaves = Array.from(measures[i].children).filter((el) =>
          isStaffNodeName(el.nodeName)
        ) as StaffElementBaseType[];

        const pairCount = Math.min(
          outgoingStaves.length,
          incomingStaves.length
        );
        for (let staffIndex = 0; staffIndex < pairCount; staffIndex++) {
          const outgoingStaff = outgoingStaves[staffIndex];
          const incomingStaff = incomingStaves[staffIndex];

          if (
            outgoingStaff.time !== incomingStaff.time &&
            !held.get(incomingStaff)?.has('time')
          ) {
            staffsNeedingTimeChangeFlag.add(incomingStaff);
          }
        }
      }

      Array.from(this.querySelectorAll(STAFF_TAGS)).forEach((staff) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed call to avoid cross-module import
        (staff as any).timeChangeAtBoundary = staffsNeedingTimeChangeFlag.has(
          staff as StaffElementBaseType
        );
      });
    }

    // Where two bars meet decides what each draws: a start repeat replaces
    // the barline it touches, shares its thick line with an end repeat, or
    // follows the clef/key/time glyphs at a row start or a change. Values are
    // assigned once at the end, as in #updateClefContinuity.
    #updateBarlineJunctions() {
      const rows = this.#computeMeasureRows();
      const rowIndexByMeasure = new Map<HTMLElement, number>();
      rows.forEach((row, rowIndex) => {
        for (const measure of row) {
          rowIndexByMeasure.set(measure, rowIndex);
        }
      });
      const measures = rows.flat();
      const doubleBarBeforeRepeat = this.hasAttribute(
        'double-bar-before-repeat'
      );
      const stavesOf = (measure: HTMLElement) =>
        Array.from(measure.children).filter((el) =>
          isStaffNodeName(el.nodeName)
        ) as BarlineStaff[];

      const ends = new Map<BarlineStaff, ResolvedEndBarline>();
      const starts = new Map<BarlineStaff, StartRepeatMode>();
      measures.forEach((measure, i) => {
        const { barline } = resolveEndBarline({
          authored: parseMeasureEndBarline(measure.getAttribute('barline')),
          fine: false,
          jump: false,
        });
        const repeatStart = measure.hasAttribute('repeat-start');
        const staves = stavesOf(measure);
        for (const staff of staves) {
          ends.set(staff, barline);
          starts.set(staff, repeatStart ? 'full' : 'none');
        }
        if (i === 0) {
          return;
        }
        const outgoingMeasure = measures[i - 1];
        const outgoingStaves = stavesOf(outgoingMeasure);
        const outgoingBarline = resolveEndBarline({
          authored: parseMeasureEndBarline(
            outgoingMeasure.getAttribute('barline')
          ),
          fine: false,
          jump: false,
        }).barline;
        const sameRow =
          rowIndexByMeasure.get(outgoingMeasure) ===
          rowIndexByMeasure.get(measure);
        const pairCount = Math.min(outgoingStaves.length, staves.length);
        for (let staffIndex = 0; staffIndex < pairCount; staffIndex++) {
          const incoming = staves[staffIndex];
          const result = resolveBarlineJunction({
            outgoing: outgoingBarline,
            incomingRepeatStart: repeatStart,
            incomingHasStartGlyphs:
              incoming.showDescribe === true ||
              incoming.clefChangeAtBoundary === true ||
              incoming.timeChangeAtBoundary === true ||
              (incoming.keyChangeAtBoundary ?? null) !== null,
            sameRow,
            doubleBarBeforeRepeat,
          });
          ends.set(outgoingStaves[staffIndex], result.outgoing);
          starts.set(incoming, result.incomingStartRepeat);
        }
      });
      for (const [staff, barline] of ends) {
        staff.endBarline = barline;
      }
      for (const [staff, mode] of starts) {
        staff.startRepeat = mode;
      }
      for (const measure of measures) {
        (
          measure as HTMLElement & { refreshGroupBarlines?: () => void }
        ).refreshGroupBarlines?.();
      }
    }

    // Hands every bar its piece of an ending bracket; each measure draws it
    // and reserves room on its top staff. Returns whether any staff's margin
    // changed, so the row alignment re-runs.
    #updateEndings(): boolean {
      const measures = this.#computeMeasureRows().flat() as EndingHost[];
      const { groups } = resolveEndings(this.#endingInputs(measures));
      const labels = new Map<number, string>();
      measures.forEach((measure, index) => {
        const label = measure.getAttribute('ending-label');
        if (label !== null) {
          labels.set(index, label);
        }
      });
      const segments = resolveEndingSegments(groups, labels);
      let changed = false;
      measures.forEach((measure, index) => {
        changed =
          (measure.applyEndingSegment?.(segments.get(index) ?? null) ??
            false) ||
          changed;
      });
      return changed;
    }

    #lastRepeatWarnings = new Set<string>();

    // A repeated section must hold whole bars, and every end repeat needs a
    // start to return to. Warns once per distinct message set.
    // What each staff draws around the end repeats: the section's start state
    // reinstated before :‖ (it doesn't depend on where rows wrap, so it
    // reserves width), no change after it where the music continues in that
    // state, and a bracketed reminder at a later ending's start. Runs before
    // the adjacency continuity passes, which skip the components held here.
    // Authoring the warnings by hand was rejected: rows reflow, and a bar
    // can't know its section's start state locally.
    #resolveRepeatContinuity(): {
      endWarnings: Map<HTMLElement, EndWarnings>;
      held: Map<HTMLElement, Set<Component>>;
    } {
      const measures = this.#computeMeasureRows().flat();
      const { events, groups } = this.#repeatEvents(measures);
      const { spans } = resolveRepeatSpans(events);
      const stavesOf = (index: number): RepeatStaff[] =>
        index < 0 || index >= measures.length
          ? []
          : (Array.from(measures[index].children).filter((el) =>
              isStaffNodeName(el.nodeName)
            ) as RepeatStaff[]);
      const stateOf = (
        staff: RepeatStaff,
        at: 'start' | 'end' | number
      ): BoundaryState => ({
        clef:
          (at === 'start'
            ? staff.effectiveStartClef
            : at === 'end'
            ? staff.effectiveEndClef
            : staff.clefAtBeat?.(at)) ?? null,
        key: staff.effectiveKeySignature ?? null,
        time: staff.time as TimeSignature,
      });

      const endWarnings = new Map<HTMLElement, EndWarnings>();
      const held = new Map<HTMLElement, Set<Component>>();
      const reminders = new Map<HTMLElement, Set<Component>>();
      const markerWarnings = new Map<HTMLElement, Map<number, ClefType>>();
      const add = (
        map: Map<HTMLElement, Set<Component>>,
        staff: HTMLElement,
        components: ReadonlySet<Component>
      ) => {
        if (components.size > 0) {
          const set = map.get(staff) ?? new Set<Component>();
          components.forEach((component) => set.add(component));
          map.set(staff, set);
        }
      };

      for (const { start, end } of spans) {
        const endIndex = end.measureIndex;
        const atBarEnd = end.beatInBar >= end.barCapacity - 1e-9;
        const startIndex = start?.measureIndex ?? 0;
        const startAt =
          start === null || start.beatInBar <= 1e-9 ? 'start' : start.beatInBar;
        const group = groups.find(
          (candidate) => candidate.id === end.endingGroup
        );
        const endingIndex =
          group?.endings.findIndex(
            (ending) => ending.lastMeasure === endIndex
          ) ?? -1;
        const nextIsLaterEnding =
          atBarEnd &&
          group !== undefined &&
          endingIndex !== -1 &&
          group.endings[endingIndex + 1]?.firstMeasure === endIndex + 1;
        const beforeIndex = (group?.endings[0].firstMeasure ?? 0) - 1;
        stavesOf(endIndex).forEach((endStaff, k) => {
          const startStaff = stavesOf(startIndex)[k];
          if (startStaff === undefined) {
            return;
          }
          const nextStaff = atBarEnd ? stavesOf(endIndex + 1)[k] : undefined;
          const beforeStaff = stavesOf(beforeIndex)[k];
          const endState = stateOf(endStaff, atBarEnd ? 'end' : end.beatInBar);
          const display = resolveRepeatWarnings({
            start: stateOf(startStaff, startAt),
            end: endState,
            next: nextStaff === undefined ? null : stateOf(nextStaff, 'start'),
            nextIsLaterEnding,
            beforeEndings: !nextIsLaterEnding
              ? null
              : beforeStaff === undefined
              ? stateOf(stavesOf(beforeIndex + 1)[k] ?? endStaff, 'start')
              : stateOf(beforeStaff, 'end'),
          });
          const { warnings } = display;
          if (!atBarEnd) {
            if (warnings.clef) {
              const map = markerWarnings.get(endStaff) ?? new Map();
              map.set(end.beatInBar, warnings.clef);
              markerWarnings.set(endStaff, map);
            }
            return;
          }
          const key =
            warnings.key && endState.key !== null
              ? { from: endState.key, to: warnings.key }
              : null;
          if (warnings.clef || key !== null || warnings.time) {
            endWarnings.set(endStaff, {
              clef: warnings.clef ?? null,
              key,
              time: warnings.time ?? null,
              reservesWidth: true,
            });
          }
          if (nextStaff !== undefined) {
            add(held, nextStaff, display.suppressAfter);
            add(held, nextStaff, display.reminderAfter);
            add(reminders, nextStaff, display.reminderAfter);
          }
        });
      }

      // Assigned once per pass, like the continuity flags.
      this.querySelectorAll<RepeatStaff>(STAFF_TAGS).forEach((staff) => {
        if ('describeReminder' in staff) {
          const reminder = reminders.get(staff);
          staff.describeReminder =
            reminder === undefined
              ? null
              : {
                  clef: reminder.has('clef'),
                  key: reminder.has('key'),
                  time: reminder.has('time'),
                };
        }
        if ('markerWarnings' in staff) {
          staff.markerWarnings = markerWarnings.get(staff) ?? new Map();
        }
      });
      return { endWarnings, held };
    }

    // Every start and end repeat in the piece, from measure attributes and
    // mid-bar barlines, with the ending group each end closes an ending of.
    #repeatEvents(measures: readonly HTMLElement[]): {
      events: RepeatEvent[];
      groups: EndingGroup[];
      endingWarnings: string[];
    } {
      const events: RepeatEvent[] = [];
      const endings = resolveEndings(this.#endingInputs(measures));
      const groupByMeasure = new Map<number, number>();
      for (const group of endings.groups) {
        for (const ending of group.endings) {
          for (let i = ending.firstMeasure; i <= ending.lastMeasure; i++) {
            groupByMeasure.set(i, group.id);
          }
        }
      }
      measures.forEach((measure, measureIndex) => {
        const staves = Array.from(measure.children).filter((el) =>
          isStaffNodeName(el.nodeName)
        ) as BarlineStaff[];
        const [beats, beatType] = (staves[0]?.time ?? '4/4')
          .split('/')
          .map(Number);
        const barCapacity = beats / beatType;
        const base = {
          measureIndex,
          barCapacity,
          endingGroup: groupByMeasure.get(measureIndex) ?? null,
        };
        if (measure.hasAttribute('repeat-start')) {
          events.push({ ...base, kind: 'start', beatInBar: 0 });
        }
        for (const marker of staves[0]?.measureMarkerBeats ?? []) {
          const beatInBar = Math.max(0, marker.beat);
          if (
            marker.barlineType === 'repeat-end' ||
            marker.barlineType === 'repeat-both'
          ) {
            events.push({ ...base, kind: 'end', beatInBar });
          }
          if (
            marker.barlineType === 'repeat-start' ||
            marker.barlineType === 'repeat-both'
          ) {
            events.push({ ...base, kind: 'start', beatInBar });
          }
        }
        if (
          parseMeasureEndBarline(measure.getAttribute('barline')) ===
          'repeat-end'
        ) {
          events.push({ ...base, kind: 'end', beatInBar: barCapacity });
        }
      });
      return {
        events,
        groups: endings.groups,
        endingWarnings: endings.warnings,
      };
    }

    #validateRepeats() {
      const measures = this.#computeMeasureRows().flat();
      const { events, groups, endingWarnings } = this.#repeatEvents(measures);
      const numberingWarnings = resolveEndingNumberLabels(
        measures.length,
        groups,
        this.#endingNumbering()
      ).warnings;
      const { spans, warnings } = resolveRepeatSpans(events);
      const current = new Set(
        [
          ...warnings,
          ...endingWarnings,
          ...numberingWarnings,
          ...spans
            .map(repeatPickupWarning)
            .filter((warning): warning is string => warning !== null),
        ].map((warning) => `[music-composition] ${warning}`)
      );
      for (const warning of current) {
        if (!this.#lastRepeatWarnings.has(warning)) {
          console.warn(warning);
        }
      }
      this.#lastRepeatWarnings = current;
    }

    #manageMeasureCount() {
      this.#renumberMeasures();

      // Numbers are recomputed from live DOM order on every add or remove,
      // rather than an ever-incrementing counter, so deleting measures
      // renumbers the rest instead of leaving gaps or stale counts behind.
      this.#observer = new MutationObserver(() => {
        this.#renumberMeasures();
      });

      this.#observer.observe(this, {
        childList: true,
      });
    }

    // Each child measure's ending and resolved end barline, in DOM order.
    #endingInputs(measures: readonly HTMLElement[]): EndingMeasureInput[] {
      return measures.map((measure) => ({
        ending: parseEnding(measure.getAttribute('ending')),
        endBarline: resolveEndBarline({
          authored: parseMeasureEndBarline(measure.getAttribute('barline')),
          fine: false,
          jump: false,
        }).barline,
      }));
    }

    #endingNumbering(): EndingNumbering {
      return (
        parseEndingNumbering(this.getAttribute('ending-numbering')) ??
        'consecutive'
      );
    }

    #renumberMeasures() {
      const measures = Array.from(this.children).filter(
        (node) => node.nodeName === MUSIC_MEASURE_NODE
      ) as MeasureNumbering[];
      const { groups } = resolveEndings(this.#endingInputs(measures));
      const { numbers, labels, forceShow } = resolveEndingNumberLabels(
        measures.length,
        groups,
        this.#endingNumbering()
      );
      measures.forEach((measure, index) => {
        measure.setAttribute('number', numbers[index].toString());
        if ('numberLabel' in measure) {
          measure.numberLabel = labels[index];
          measure.forceNumberDisplay = forceShow[index];
        }
      });

      // Runs after a framework commit has settled the DOM: the first measure's
      // staves rebuild their describe area in case they connected before it
      // took its final position.
      const firstMeasure = measures[0];
      if (firstMeasure !== undefined) {
        Array.from(firstMeasure.children)
          .filter((el) => isStaffNodeName(el.nodeName))
          .forEach((staff) =>
            // eslint-disable-next-line @typescript-eslint/no-explicit-any -- duck-typed, same as attributeChangedCallback above
            (staff as any).refreshInheritedAttrs?.()
          );
      }
    }
  }

  if (!customElements.get(MUSIC_COMPOSITION)) {
    customElements.define(MUSIC_COMPOSITION, CompositionElement);
  }
}
