import {
  barlineGlyphWidth,
  endBarlineInset,
  endBarlineReserve,
  type ResolvedEndBarline,
  type StartRepeatMode,
} from './rules/barlineRules';
import type { VoiceRooms } from './rules/spacingRules';
import { barMinWidthCss } from './rules/staffWidth';
import {
  MARKER_BEAT_EPSILON,
  type MarkerBeat,
  sameMarkerBeats,
} from './rules/streamMarkerRules';
import { computeBandOverflow, VerticalBand } from './rules/verticalSpaceRules';
import {
  BeatsInMeasure,
  BeatTypeInMeasure,
  StaffGroupType,
  TimeSignature,
} from './types/theory';
import { SVG_NS } from './utils';
import {
  buildConnectorSvgs,
  collectConnectorPairs,
} from './utils/connectorsBuilder';
import {
  CHORD_TAGS,
  COMMON_ATTRIBUTES,
  MUSIC_ARPEGGIO_NODE,
  MUSIC_CLEF,
  MUSIC_COMPOSITION,
  MUSIC_GUITAR_NOTE,
  MUSIC_MEASURE,
  MUSIC_REST,
  MUSIC_TREMOLO_NODE,
  MUSIC_TUPLET_NODE,
  MUSIC_VOICE_NODE,
  NOTE_TAGS,
  STAFF_EVENTS,
} from './utils/consts';
import { isRowFlexItem } from './utils/isRowFlexItem';
import {
  STAFF_BOTTOM_MARGIN,
  STAFF_LINE_SPACING,
  STAFF_LINE_START,
  STAFF_LINE_THICKNESS_PX,
  STAFF_WRAPPER_MIN_HEIGHT,
  VERTICAL_OVERFLOW_CLEARANCE_PX,
} from './utils/notationDimensions';
import { parseStaffGroup, parseTimeSignature } from './utils/parsers';
import { createBarlineSvg } from './utils/svgCreator/barlines';
import { upgradeShadowedProperties } from './utils/upgradeShadowedProperties';
import {
  measureVerticalExtents,
  VerticalSpaceReservations,
} from './utils/verticalSpace';

// Runtime-safe fallback for environments without `HTMLElement` (SSR/Node). Prevents errrors if loaded in SSR
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- globalThis.HTMLElement isn't typed as a class constructor
export const _MaybeHTMLElement: any =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- globalThis.HTMLElement isn't typed as a class constructor
  typeof globalThis !== 'undefined' && (globalThis as any).HTMLElement
    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any -- globalThis.HTMLElement isn't typed as a class constructor
      (globalThis as any).HTMLElement
    : class {};

/** A mid-bar barline's slot: its beat and the slot's left edge (wrapper px). */
export type BarlineSlotLeft = { beat: number; left: number };

/** Px an end-of-measure warning area takes, and how much of it the strut counts. */
export type EndWarningSpace = { width: number; reserved: number };

/**
 * A staff's collision floor, the width it would rather have, and the least at
 * which none of its entries are moved to fit what follows them.
 */
export type StaffWidths = {
  minWidth: number;
  naturalWidth: number;
  uncrowdedWidth: number;
};

const NO_END_WARNING_SPACE: EndWarningSpace = { width: 0, reserved: 0 };

const INK_SELECTOR =
  'path, ellipse:not(.head-hit-zone), line, rect, polygon, polyline, circle, text';
// Phonemes go under a vocal staff's lyrics, which clear this ink.
const NON_ENTRY_INK =
  '.describe-container, .end-warnings-container, .start-repeat-container, .mid-bar-barlines-container, .phonemes-container';
const ENTRY_SELECTOR = `${NOTE_TAGS}, ${CHORD_TAGS}, ${MUSIC_REST}:not([hidden]), ${MUSIC_CLEF}, ${MUSIC_GUITAR_NOTE}`;

// Sub-pixel drift between passes must not count as a change, or the measure
// and its staves would hand the value back and forth.
const BARLINE_SLOT_TOLERANCE_PX = 0.5;

function sameBarlineSlotLefts(
  a: readonly BarlineSlotLeft[],
  b: readonly BarlineSlotLeft[]
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (slot, i) =>
        Math.abs(slot.beat - b[i].beat) <= MARKER_BEAT_EPSILON &&
        Math.abs(slot.left - b[i].left) <= BARLINE_SLOT_TOLERANCE_PX
    )
  );
}

function sameVoiceRooms(
  a: readonly VoiceRooms[],
  b: readonly VoiceRooms[]
): boolean {
  const close = (x: number, y: number): boolean =>
    Math.abs(x - y) <= BARLINE_SLOT_TOLERANCE_PX;
  return (
    a.length === b.length &&
    a.every((voice, i) => {
      const other = b[i];
      return (
        close(voice.lead, other.lead) &&
        voice.rooms.length === other.rooms.length &&
        voice.rooms.every((room, k) => close(room, other.rooms[k])) &&
        voice.beatOffsets.every(
          (beat, k) =>
            Math.abs(beat - other.beatOffsets[k]) <= MARKER_BEAT_EPSILON
        )
      );
    })
  );
}

// What a staff with no <music-measure> around it needs, which sizes itself.
const STRUT_WIDTH_PROPERTY = '--staff-strut-width';
const UNCROWDED_WIDTH_PROPERTY = '--staff-uncrowded-width';

const STANDALONE_OVERLAY_SOURCE = 'standalone-overlay';
const ROW_ALIGNMENT_SOURCE = 'row-alignment';
const GAP_CLEARANCE_SOURCE = 'gap-clearance';

export abstract class StaffElementBase extends _MaybeHTMLElement {
  protected readonly staffContainer: HTMLDivElement;
  protected readonly staffResizeObserver: ResizeObserver;
  // The `.staff-wrapper` containing block that slotted entries position
  // against. Exposed so a subclass can append an element positioned like a
  // slotted note, such as a synthetic combined-voice chord.
  protected wrapperElement: HTMLDivElement | null = null;
  #lastStaffWidth: number;

  protected readonly transcribeContainer: SVGSVGElement;
  #standaloneConnectorsOverlay: SVGSVGElement;
  // Right-anchored, so an end barline needs no knowledge of the staff width.
  #endBarlineSvg: SVGSVGElement;
  // A margin change moves this staff's lines, so the ancestor measure
  // re-lays its brace/barline/labels against them.
  #verticalSpace = new VerticalSpaceReservations(
    this as unknown as HTMLElement,
    () =>
      this.dispatchEvent(
        new CustomEvent(STAFF_EVENTS.VERTICAL_SPACE_CHANGE, {
          bubbles: true,
          composed: true,
        })
      )
  );
  // True once a slotchange (real or the deferred synthetic kick) has been
  // handled — guards against rendering the initial content twice.
  #initialSlotSyncDone = false;
  #slotChangeHandler = (event: Event) => {
    this.#initialSlotSyncDone = true;
    this.onHandleSlotChange(event);
  };

  protected effectiveTimeSig: [BeatsInMeasure, BeatTypeInMeasure];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    this.staffContainer = document.createElement('div');
    this.transcribeContainer = document.createElementNS(SVG_NS, 'svg');
    this.#standaloneConnectorsOverlay = document.createElementNS(SVG_NS, 'svg');
    this.#endBarlineSvg = document.createElementNS(SVG_NS, 'svg');

    this.#lastStaffWidth = 0;
    this.staffResizeObserver = new ResizeObserver((entries) => {
      this.#respaceIfWidthChanged(entries[0].contentRect.width);
    });

    this.effectiveTimeSig = this.resolveTimeSignature();
  }

  protected abstract onStaffResize(): void;

  // Called by <music-composition> after a pass that can change widths, so
  // the staff re-spaces before connectors are drawn this frame.
  respaceToCurrentWidth(): void {
    const style = getComputedStyle(this.staffContainer);
    this.#respaceIfWidthChanged(
      this.staffContainer.getBoundingClientRect().width -
        parseFloat(style.borderLeftWidth) -
        parseFloat(style.borderRightWidth) -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight)
    );
  }

  #respaceIfWidthChanged(width: number): void {
    if (width !== this.#lastStaffWidth) {
      this.#lastStaffWidth = width;
      this.onStaffResize();
    }
  }

  get group(): StaffGroupType | null {
    return parseStaffGroup(this.getAttribute('group'));
  }

  set group(value: StaffGroupType | null) {
    if (value == null) {
      this.removeAttribute('group');
    } else {
      this.setAttribute('group', value);
    }
  }

  get groupId(): string | null {
    return this.getAttribute('group-id');
  }

  set groupId(value: string | null) {
    if (value === null) {
      this.removeAttribute('group-id');
    } else {
      this.setAttribute('group-id', value);
    }
  }

  get label(): string | null {
    return this.getAttribute('label');
  }

  set label(value: string | null) {
    if (value == null) {
      this.removeAttribute('label');
    } else {
      this.setAttribute('label', value);
    }
  }

  // A plain key naming the part this staff carries (e.g. "guitar"); a
  // <music-staff-guitar-tab>'s `tab-for` matches it to follow this staff.
  get part(): string | null {
    return this.getAttribute('part');
  }

  set part(value: string | null) {
    if (value == null) {
      this.removeAttribute('part');
    } else {
      this.setAttribute('part', value);
    }
  }

  // This staff's own mid-stream markers (clef changes, mid-bar barlines), read
  // by the ancestor <music-measure> to align its staves past each one.
  get ownMarkerBeats(): readonly MarkerBeat[] {
    return [];
  }

  // Every marker a staff in the same <music-measure> makes room for, set by
  // that measure, so same-beat entries stay aligned past a marker on any of
  // its staves.
  get measureMarkerBeats(): readonly MarkerBeat[] {
    return this.sharedMarkerBeats;
  }

  set measureMarkerBeats(value: readonly MarkerBeat[]) {
    if (sameMarkerBeats(this.sharedMarkerBeats, value)) {
      return;
    }
    this.sharedMarkerBeats = [...value];
    this.onMeasureLayoutChange();
  }

  protected sharedMarkerBeats: readonly MarkerBeat[] = [];

  // Where this staff would put each mid-bar barline's slot (wrapper px), read
  // by the ancestor <music-measure>, which hands every staff the furthest
  // right so the barline runs through them all at one x.
  get ownBarlineSlotLefts(): readonly BarlineSlotLeft[] {
    return [];
  }

  get measureBarlineSlotLefts(): readonly BarlineSlotLeft[] {
    return this.sharedBarlineSlotLefts;
  }

  set measureBarlineSlotLefts(value: readonly BarlineSlotLeft[]) {
    if (sameBarlineSlotLefts(this.sharedBarlineSlotLefts, value)) {
      return;
    }
    this.sharedBarlineSlotLefts = [...value];
    this.onMeasureLayoutChange();
  }

  protected sharedBarlineSlotLefts: readonly BarlineSlotLeft[] = [];

  // The room each voice's entries need on this staff, null until it has laid
  // them out. Own content only, and the same at any width, so the exchange
  // through the ancestor <music-measure> ends on the next pass.
  get ownVoiceRooms(): readonly VoiceRooms[] | null {
    return null;
  }

  // The other staves' voices. Every staff places the measure's beats from all
  // of them, so same-beat entries line up however crowded any one staff is.
  get measureVoiceRooms(): readonly VoiceRooms[] {
    return this.sharedVoiceRooms;
  }

  set measureVoiceRooms(value: readonly VoiceRooms[]) {
    if (sameVoiceRooms(this.sharedVoiceRooms, value)) {
      return;
    }
    this.sharedVoiceRooms = [...value];
    this.onMeasureLayoutChange();
  }

  protected sharedVoiceRooms: readonly VoiceRooms[] = [];

  // The barline this staff draws at its right edge, set by its
  // <music-measure> (and adjusted by <music-composition> where two bars
  // meet). A plain barline stays the staff container's right border.
  get endBarline(): ResolvedEndBarline {
    return this.#endBarline;
  }

  set endBarline(value: ResolvedEndBarline) {
    if (this.#endBarline === value) {
      return;
    }
    this.#endBarline = value;
    this.#drawEndBarline();
    this.onBarlinesChange();
  }

  #endBarline: ResolvedEndBarline = 'single';

  // The start repeat this staff draws, set the same way as endBarline.
  get startRepeat(): StartRepeatMode {
    return this.#startRepeat;
  }

  set startRepeat(value: StartRepeatMode) {
    if (this.#startRepeat === value) {
      return;
    }
    this.#startRepeat = value;
    this.onBarlinesChange();
  }

  #startRepeat: StartRepeatMode = 'none';

  // Room the end barline takes inside the staff beyond the plain barline.
  protected get endBarlineReserve(): number {
    return endBarlineReserve(this.#endBarline);
  }

  protected onBarlinesChange(): void {
    // Staves that space notes override this to relayout.
  }

  #drawEndBarline(): void {
    const plain = this.#endBarline === 'single';
    this.staffContainer.style.borderRightWidth = plain ? '' : '0';
    this.#endBarlineSvg.replaceChildren();
    if (plain || this.#endBarline === 'none') {
      return;
    }
    // A zero-width <svg> isn't painted, so the box is as wide as the glyph.
    const inset = endBarlineInset(this.#endBarline);
    const width = Math.ceil(barlineGlyphWidth(this.#endBarline) + inset);
    this.#endBarlineSvg.style.width = `${width}px`;
    this.#endBarlineSvg.appendChild(
      createBarlineSvg(
        this.#endBarline,
        this.staffLineCount,
        width - inset,
        'end'
      )
    );
  }

  // Right edge of this staff's own start area (clef/key/time, or the tab
  // label), read by the ancestor <music-measure> to start every staff's
  // notes at the same x.
  get ownNotesStartX(): number {
    return 0;
  }

  // The widest start area among the staves in the same <music-measure>, set
  // by that measure; a staff starts its notes at this or its own, whichever
  // is further right.
  get measureNotesStartX(): number {
    return this.sharedNotesStartX;
  }

  set measureNotesStartX(value: number) {
    if (this.sharedNotesStartX === value) {
      return;
    }
    this.sharedNotesStartX = value;
    this.onMeasureLayoutChange();
  }

  protected sharedNotesStartX = 0;

  // Room this staff's own end-of-measure warnings take before the end
  // barline, read by the ancestor <music-measure> so every staff spaces its
  // notes short of the widest; `reserved` is the part counted in the strut.
  get ownEndWarningSpace(): EndWarningSpace {
    return NO_END_WARNING_SPACE;
  }

  get measureEndWarningSpace(): EndWarningSpace {
    return this.sharedEndWarningSpace;
  }

  set measureEndWarningSpace(value: EndWarningSpace) {
    if (
      this.sharedEndWarningSpace.width === value.width &&
      this.sharedEndWarningSpace.reserved === value.reserved
    ) {
      return;
    }
    this.sharedEndWarningSpace = { ...value };
    this.onMeasureLayoutChange();
  }

  protected sharedEndWarningSpace: EndWarningSpace = NO_END_WARNING_SPACE;

  // The end-warning room this staff leaves, its own or the measure's.
  protected get endWarningSpace(): EndWarningSpace {
    const own = this.ownEndWarningSpace;
    return {
      width: Math.max(own.width, this.sharedEndWarningSpace.width),
      reserved: Math.max(own.reserved, this.sharedEndWarningSpace.reserved),
    };
  }

  // The widths this staff's entries want, or null with none. The ancestor
  // <music-measure> sizes itself to its widest staff. A staff without one keeps
  // to its own minimum, and takes up to its container before squeezing its
  // entries; as a flex item it asks through its basis, so it can still shrink
  // beside other items.
  protected reportStaffWidths(widths: StaffWidths | null): void {
    const host = this as unknown as HTMLElement;
    const { style } = host;
    if (widths === null || this.closest(MUSIC_MEASURE) !== null) {
      style.removeProperty(STRUT_WIDTH_PROPERTY);
      style.removeProperty(UNCROWDED_WIDTH_PROPERTY);
    } else {
      const minWidth = Math.ceil(widths.minWidth);
      const uncrowdedWidth = Math.ceil(widths.uncrowdedWidth);
      if (isRowFlexItem(host)) {
        style.setProperty(STRUT_WIDTH_PROPERTY, `${minWidth}px`);
        style.setProperty(UNCROWDED_WIDTH_PROPERTY, `${uncrowdedWidth}px`);
      } else {
        style.setProperty(
          STRUT_WIDTH_PROPERTY,
          barMinWidthCss(minWidth, uncrowdedWidth, '100%')
        );
        style.removeProperty(UNCROWDED_WIDTH_PROPERTY);
      }
    }
    if (widths !== null) {
      this.dispatchEvent(
        new CustomEvent(STAFF_EVENTS.STAFF_MIN_WIDTH, {
          bubbles: true,
          composed: false,
          detail: widths,
        })
      );
    }
  }

  protected onMeasureLayoutChange(): void {
    // Staves that space notes override this to relayout.
  }

  protected dispatchTabLinkAttributeChange(): void {
    if (!this.isConnected) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent(STAFF_EVENTS.TAB_LINK_ATTRIBUTE_CHANGE, {
        bubbles: true,
        composed: true,
      })
    );
  }

  protected dispatchGroupAttributeChange(): void {
    if (!this.isConnected) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent(STAFF_EVENTS.GROUP_ATTRIBUTE_CHANGE, {
        bubbles: true,
        composed: true,
      })
    );
  }

  protected dispatchLabelAttributeChange(): void {
    if (!this.isConnected) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent(STAFF_EVENTS.LABEL_ATTRIBUTE_CHANGE, {
        bubbles: true,
        composed: true,
      })
    );
  }

  protected resolveInheritedValue(
    attributeName: string,
    defaultValue: string
  ): string {
    return (
      this.getAttribute(attributeName) ??
      this.closest(MUSIC_MEASURE)?.getAttribute(attributeName) ??
      this.closest(MUSIC_COMPOSITION)?.getAttribute(attributeName) ??
      defaultValue
    );
  }

  // The first valid `time` on this staff, its measure, then its composition;
  // an invalid value is skipped with a warning rather than read as NaN.
  protected resolveTimeSignature(): [BeatsInMeasure, BeatTypeInMeasure] {
    const sources = [
      this,
      this.closest(MUSIC_MEASURE),
      this.closest(MUSIC_COMPOSITION),
    ];
    for (const source of sources) {
      const raw: string | null =
        source?.getAttribute(COMMON_ATTRIBUTES.TIME) ?? null;
      if (raw === null) {
        continue;
      }
      const parsed = parseTimeSignature(raw);
      if (parsed !== null) {
        return this.convertTotimeInts(parsed);
      }
      if (raw !== this.#warnedInvalidTime) {
        console.warn(
          `[${this.localName}] time="${raw}" is not a supported time signature; ignoring it`
        );
        this.#warnedInvalidTime = raw;
      }
    }
    return this.convertTotimeInts('4/4');
  }

  #warnedInvalidTime: string | null = null;

  protected convertTotimeInts(
    time: TimeSignature
  ): [BeatsInMeasure, BeatTypeInMeasure] {
    const [beats, beatType] = time.split('/').map((n) => parseInt(n, 10));
    return [beats as BeatsInMeasure, beatType as BeatTypeInMeasure];
  }

  get time(): TimeSignature {
    return `${this.effectiveTimeSig[0]}/${this.effectiveTimeSig[1]}` as TimeSignature;
  }

  set time(value: TimeSignature) {
    this.setAttribute(COMMON_ATTRIBUTES.TIME, value);
  }

  protected render() {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- constructor attaches the shadow root
    this.shadowRoot!.innerHTML = `
      <style>
      :host {
          flex: var(--flex-staff-basis, 1 1 max(280px, var(${UNCROWDED_WIDTH_PROPERTY}, 0px)));
          min-width: var(--flex-staff-minw, var(${STRUT_WIDTH_PROPERTY}, 0));
          box-sizing: border-box;
          display: block;
        }

        .staff-wrapper {
          position: relative;
          min-height: ${STAFF_WRAPPER_MIN_HEIGHT}px;
          overflow: visible;
        }

        .staff-container {
          position: absolute;
          inset: 0;
          top: -1px;
          height: ${this.staffHeight}px;
          display: block;
          border-top: ${STAFF_LINE_THICKNESS_PX}px solid currentColor;
          border-right: 1px solid currentColor;
          border-bottom: ${STAFF_LINE_THICKNESS_PX}px solid currentColor;
          margin-top: ${STAFF_LINE_START}px;
          margin-bottom: ${STAFF_BOTTOM_MARGIN}px;
          pointer-events: none;
        }

        .staff-line {
          position: absolute;
          left: 0;
          right: 0;
          height: ${STAFF_LINE_THICKNESS_PX}px;
          background: currentColor;
        }

        ${this.additionalStyles}
      </style>
      <div class="staff-wrapper">
        <slot></slot>
      </div>
    `;

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- shadowRoot was just written to above in this method
    const wrapper = this.shadowRoot!.querySelector(
      '.staff-wrapper'
    ) as HTMLDivElement | null;
    if (!wrapper) {
      return;
    }
    this.wrapperElement = wrapper;

    wrapper.appendChild(this.staffContainer);
    wrapper.appendChild(this.transcribeContainer);

    this.#standaloneConnectorsOverlay.setAttribute(
      'class',
      'standalone-connectors-overlay'
    );
    this.#standaloneConnectorsOverlay.setAttribute(
      'style',
      'position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; color: currentColor;'
    );
    wrapper.appendChild(this.#standaloneConnectorsOverlay);

    this.#endBarlineSvg.setAttribute('class', 'end-barline');
    this.#endBarlineSvg.setAttribute(
      'style',
      'position: absolute; top: 0; right: 0; width: 0; height: 100%; overflow: visible; pointer-events: none; color: currentColor;'
    );
    wrapper.appendChild(this.#endBarlineSvg);
    this.#drawEndBarline();

    const slot = wrapper.querySelector('slot');
    if (slot && this.isConnected) {
      slot.addEventListener('slotchange', this.#slotChangeHandler);
      this.onConnectedCallback();
      // A microtask, so sibling element modules finish registering first.
      // #initialSlotSyncDone stops the browser's own initial slotchange from
      // rendering a second time.
      queueMicrotask(() => {
        if (this.#initialSlotSyncDone || !this.isConnected) {
          return;
        }
        this.#initialSlotSyncDone = true;
        slot.dispatchEvent(new Event('slotchange'));
      });
    }
  }

  get staffHeight(): number {
    return (this.staffLineCount - 1) * STAFF_LINE_SPACING;
  }

  abstract get staffLineCount(): number;

  /** Override in subclasses to inject additional CSS into the shadow DOM style block. */
  protected get additionalStyles(): string {
    return '';
  }

  connectedCallback(): void {
    this.#buildStaffLines();
    this.#buildTranscribe();
    this.render();

    this.staffResizeObserver.observe(this.staffContainer);
    upgradeShadowedProperties(this);
  }

  #buildStaffLines(): void {
    this.staffContainer.classList.add('staff-container');
    for (const line of Array.from(
      this.staffContainer.querySelectorAll(':scope > .staff-line')
    )) {
      line.remove();
    }

    let yOffset = STAFF_LINE_SPACING;
    Array.from({ length: this.staffLineCount - 1 }).forEach(() => {
      const line = document.createElement('div');
      line.classList.add('staff-line');
      line.style.top = `${yOffset}px`;
      this.staffContainer.appendChild(line);
      yOffset += STAFF_LINE_SPACING;
    });
  }

  // Transcribe sits on top of staff to be written on
  #buildTranscribe() {
    this.transcribeContainer.classList.add('transcribe-container');
    this.transcribeContainer.setAttribute(
      'style',
      'position: absolute; inset: 0; width: 100%; overflow: visible; pointer-events: none'
    );
  }

  protected abstract onConnectedCallback(): void;

  protected abstract onHandleSlotChange(event: Event): void;

  /**
   * Upgrades slotted `<music-*>` children before their getters are read: from
   * parsed markup, the staff connects before its children upgrade.
   */
  protected upgradeAssignedElements(elements: Iterable<Element>): void {
    for (const element of elements) {
      if (!element.nodeName.startsWith('MUSIC-')) {
        continue;
      }
      customElements.upgrade(element);
      if (
        element.nodeName === MUSIC_TUPLET_NODE ||
        element.nodeName === MUSIC_ARPEGGIO_NODE ||
        element.nodeName === MUSIC_TREMOLO_NODE ||
        element.nodeName === MUSIC_VOICE_NODE
      ) {
        this.upgradeAssignedElements(element.children);
      }
    }
  }

  // Content drawn past this staff's box reserves room under its own `source`
  // key; the largest reservation per side becomes the host's margin, so it
  // participates in page layout. Each source re-reports on every recompute.
  protected reserveVerticalSpace(source: string, space: VerticalBand): void {
    this.#verticalSpace.reserve(source, space);
  }

  /**
   * Room this staff's own content needs past its box — every reservation but
   * the row alignment below. Read by `<music-composition>` to line up the
   * same staff across every measure of a row.
   */
  get contentVerticalSpace(): VerticalBand {
    return this.#verticalSpace.reservedExcluding(ROW_ALIGNMENT_SOURCE);
  }

  /**
   * Sets the margin this staff takes so it lines up with its counterparts in
   * the other measures of its row. Returns whether the margin changed.
   */
  alignVerticalSpace(space: VerticalBand): boolean {
    return this.#verticalSpace.reserve(ROW_ALIGNMENT_SOURCE, space);
  }

  /**
   * Extra room the ancestor `<music-measure>` needs on this staff's gap side
   * so what it places between the staves (a double-stemmed beam, a tuplet
   * bracket) fits beside a gap-side octave sign, which stays next to its own
   * staff. Returns whether the margin changed.
   */
  reserveGapClearance(space: VerticalBand): boolean {
    return this.#verticalSpace.reserve(GAP_CLEARANCE_SOURCE, space);
  }

  /**
   * Room an ancestor's decoration drawn past this staff (an ending bracket)
   * needs, under its own `source`. Returns whether the margin changed.
   */
  reserveDecorationSpace(source: string, space: VerticalBand): boolean {
    return this.#verticalSpace.reserve(source, space);
  }

  /**
   * How far this staff's notes and decorations reach above its top line, in
   * px, leaving out the clef/key/time area, barlines and end-of-measure
   * warnings. Measured from the line, so the staff's margin doesn't change it.
   */
  get inkAboveTopLine(): number {
    const { top, bottom } = this.staffContainer.getBoundingClientRect();
    return Math.max(0, top - this.#inkExtent({ top, bottom }).top);
  }

  /** As `inkAboveTopLine`, below the staff's bottom line. */
  protected get inkBelowBottomLine(): number {
    const { top, bottom } = this.staffContainer.getBoundingClientRect();
    return Math.max(0, this.#inkExtent({ top, bottom }).bottom - bottom);
  }

  /** Ink (client px) drawn over this staff by another, counted as its own. */
  protected get borrowedInkBands(): readonly VerticalBand[] {
    return [];
  }

  #inkExtent(stave: VerticalBand): VerticalBand {
    const extent = { ...stave };
    for (const band of this.borrowedInkBands) {
      extent.top = Math.min(extent.top, band.top);
      extent.bottom = Math.max(extent.bottom, band.bottom);
    }
    const visit = (root: ParentNode | null | undefined) => {
      for (const element of Array.from(
        root?.querySelectorAll<SVGGraphicsElement>(INK_SELECTOR) ?? []
      )) {
        if (element.closest(NON_ENTRY_INK) !== null) {
          continue;
        }
        const rect = element.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          extent.top = Math.min(extent.top, rect.top);
          extent.bottom = Math.max(extent.bottom, rect.bottom);
        }
      }
    };
    visit(this.transcribeContainer);
    // A combined-voices chord lives in the shadow wrapper, not the light DOM.
    const entries = [
      ...Array.from(
        (this as unknown as ParentNode).querySelectorAll(ENTRY_SELECTOR)
      ),
      ...Array.from(
        this.wrapperElement?.querySelectorAll(ENTRY_SELECTOR) ?? []
      ),
    ];
    for (const entry of entries) {
      visit(entry.shadowRoot);
    }
    return extent;
  }

  // Where a lone staff finds the notes its connectors join.
  protected get connectorRoot(): ParentNode {
    return this as unknown as ParentNode;
  }

  protected drawConnectorsWhenStandalone(): void {
    // A <music-measure> or <music-composition> ancestor owns connector
    // drawing once present — it can see this staff's siblings, which a lone
    // staff cannot, so a cross-staff pair (e.g. a slur from one hand of a
    // grand staff to the other) can only ever be paired at that level. That
    // ancestor also owns the room its connectors need.
    if (this.closest(MUSIC_COMPOSITION) || this.closest(MUSIC_MEASURE)) {
      this.#verticalSpace.release(STANDALONE_OVERLAY_SOURCE);
      return;
    }

    while (this.#standaloneConnectorsOverlay.firstChild) {
      this.#standaloneConnectorsOverlay.removeChild(
        this.#standaloneConnectorsOverlay.firstChild
      );
    }

    const { pairs } = collectConnectorPairs(this.connectorRoot);
    if (pairs.length === 0) {
      this.#verticalSpace.release(STANDALONE_OVERLAY_SOURCE);
      return;
    }

    const rootRect = (this as unknown as HTMLElement).getBoundingClientRect();
    const svgs = buildConnectorSvgs(pairs, {
      rootRect,
      rowLeftOf: () => 0,
    });
    for (const svg of svgs) {
      this.#standaloneConnectorsOverlay.appendChild(svg);
    }
    this.#reserveStandaloneOverlaySpace();
  }

  // The overlay moves with this host, so growing the margin needs no redraw.
  #reserveStandaloneOverlaySpace(): void {
    const rect = (this as unknown as HTMLElement).getBoundingClientRect();
    const [overflow] = computeBandOverflow(
      [{ top: rect.top, bottom: rect.bottom }],
      measureVerticalExtents(
        this.#standaloneConnectorsOverlay,
        '.connector path'
      ),
      VERTICAL_OVERFLOW_CLEARANCE_PX
    );
    this.#verticalSpace.reserve(STANDALONE_OVERLAY_SOURCE, overflow);
  }

  disconnectedCallback(): void {
    this.staffResizeObserver.disconnect();

    const slot = this.shadowRoot?.querySelector('slot');
    if (slot) {
      slot.removeEventListener('slotchange', this.#slotChangeHandler);
    }

    this.onDisconnectedCallback();
  }

  protected abstract onDisconnectedCallback(): void;

  attributeChangedCallback(
    _name: string,
    oldValue: string | null,
    newValue: string | null
  ): void {
    if (oldValue !== newValue) {
      this.render();
    }
  }
}
