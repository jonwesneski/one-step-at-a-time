import { beamOverWarning } from '../rules/restRules';
import { textAttributeWarning } from '../rules/techniqueTextRules';
import { IRestElement } from '../types/elements';
import {
  DurationType,
  RestStaffSide,
  TextPlacement,
  TextStyle,
} from '../types/theory';
import {
  MUSIC_REST,
  MUSIC_TREMOLO_NODE,
  NOTE_EVENTS,
  STAFF_TAGS,
} from '../utils/consts';
import { REST_HALF_WIDTH_PX } from '../utils/notationDimensions';
import {
  parseDuration,
  parseRestStaffSide,
  parseTextPlacement,
  parseTextStyle,
  warnIfInvalidDuration,
} from '../utils/parsers';
import { NOTE_SVG_WIDTH } from '../utils/svgCreator/note';
import {
  createRestSvg,
  restAugmentationDotLayout,
  restInkBottomPx,
  restInkTopPx,
} from '../utils/svgCreator/rest';
import {
  appendTechniqueLabels,
  appendTechniqueTextBelow,
  techniqueTextLabel,
} from '../utils/svgCreator/techniqueLabel';
import { upgradeShadowedProperties } from '../utils/upgradeShadowedProperties';

if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
  /**
   * A rest of a given duration. Renders its glyph standalone or spaced inside a
   * `<music-staff>`.
   *
   * @customElement music-rest
   * @attr {DurationType} duration - Rest length: `whole`, `half`, `quarter`, `eighth`, `sixteenth`, …, optionally dotted (`dotted-quarter`, `double-dotted-eighth`). Defaults to `quarter`.
   * @attr {string} beam-group - `id` shared by every note/chord/rest across a measure's two adjacent grand-staff staves that joins one cross-staff double-stemmed beam group. A rest carries this purely as a correlation key — it never contributes to the beam polygon itself.
   * @attr {boolean} beam-over - Joins the beam of the notes beside it in its beat group: the beam reaches toward the rest at the end of a run and runs over it inside one, and a lone note beside it takes beam stubs instead of a tail. Rests shorter than a crotchet only; several rests in a row each need it. Ignored in a cross-staff `beam-group`.
   * @attr {RestStaffSide} rest-staff-side - Placement relative to a double-stemmed beam this rest is a member of (`above`/`below` the beam itself, or `centered` in the real gap between staves) — meaningless outside an active `beam-group`. Unset = auto-classified by the ancestor `<music-measure>`.
   * @attr {boolean} hidden - Spacer rest: still occupies its beat time (bar-fit and spacing) but draws nothing — e.g. the empty staff's share of a single line passed between the hands. In a staff its `technique-text` is still drawn.
   * @attr {string} technique-text - Technique text over the rest, starting at its left edge, `|` starting a new line and `_…_` switching style (see `<music-note>`).
   * @attr {TextPlacement} technique-text-placement - `below` draws the technique text under the stave. Defaults to `above`.
   * @attr {TextStyle} technique-text-style - `italic` sets the technique text in italics. Defaults to `normal`.
   *
   * @example
   * <music-staff clef="treble" time="4/4">
   *   <music-note note="C" octave="4" duration="quarter"></music-note>
   *   <music-rest duration="quarter"></music-rest>
   * </music-staff>
   */
  class RestElement extends HTMLElement implements IRestElement {
    static get observedAttributes(): string[] {
      return [
        'duration',
        'beam-group',
        'beam-over',
        'rest-staff-side',
        'technique-text',
        'technique-text-placement',
        'technique-text-style',
      ];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    get duration(): DurationType {
      return parseDuration(this.getAttribute('duration')) ?? 'quarter';
    }

    set duration(value: DurationType) {
      this.setAttribute('duration', value);
    }

    get augmentationDotsRightEdgePx(): number | null {
      return restAugmentationDotLayout(this.duration)?.rightEdgeX ?? null;
    }

    // `id` shared by every element across a measure's two adjacent grand-staff
    // staves that joins one cross-staff double-stemmed beam group. Resolved
    // by the ancestor <music-measure>.
    // Ignored on a <music-tremolo> spacer.
    get beamGroup(): string | null {
      return this.parentElement?.nodeName === MUSIC_TREMOLO_NODE
        ? null
        : this.getAttribute('beam-group');
    }
    set beamGroup(value: string | null) {
      if (value === null) {
        this.removeAttribute('beam-group');
      } else {
        this.setAttribute('beam-group', value);
      }
    }

    // A spacer in a <music-tremolo> never joins a beam.
    get beamOver(): boolean {
      return (
        this.parentElement?.nodeName !== MUSIC_TREMOLO_NODE &&
        this.hasAttribute('beam-over')
      );
    }
    set beamOver(value: boolean) {
      this.toggleAttribute('beam-over', value);
    }

    // Placement relative to a double-stemmed beam this rest is a member
    // of — meaningless (inert) outside an active beam-group. Resolved by
    // the ancestor <music-measure>.
    get restStaffSide(): RestStaffSide | null {
      return parseRestStaffSide(this.getAttribute('rest-staff-side'));
    }
    set restStaffSide(value: RestStaffSide | null) {
      if (value === null) {
        this.removeAttribute('rest-staff-side');
      } else {
        this.setAttribute('rest-staff-side', value);
      }
    }

    get techniqueText(): string | null {
      return this.getAttribute('technique-text');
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
        parseTextPlacement(this.getAttribute('technique-text-placement')) ??
        'above'
      );
    }
    set techniqueTextPlacement(value: TextPlacement) {
      this.setAttribute('technique-text-placement', value);
    }

    get techniqueTextStyle(): TextStyle {
      return (
        parseTextStyle(this.getAttribute('technique-text-style')) ?? 'normal'
      );
    }
    set techniqueTextStyle(value: TextStyle) {
      this.setAttribute('technique-text-style', value);
    }

    connectedCallback(): void {
      upgradeShadowedProperties(this);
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
      if (
        name === 'beam-over' ||
        name === 'duration' ||
        name === 'beam-group'
      ) {
        this.#warnBeamOver();
      }
      const textWarning = textAttributeWarning(name, newValue);
      if (textWarning !== null) {
        console.warn(`[music-rest] ${textWarning}`);
      }
      if (!this.isConnected) {
        return;
      }
      if (name === 'beam-group') {
        // The ancestor measure resolves cross-staff double-stemmed beam
        // groups over both staves' element streams; nothing renders locally
        // in this rest's own shadow DOM.
        this.dispatchEvent(
          new CustomEvent(NOTE_EVENTS.BEAM_GROUP_ATTRIBUTE_CHANGE, {
            bubbles: true,
            composed: true,
          })
        );
        return;
      }
      if (name === 'rest-staff-side') {
        // Same shape as beam-group — the ancestor measure resolves and
        // writes this rest's real position; nothing renders locally here.
        this.dispatchEvent(
          new CustomEvent(NOTE_EVENTS.REST_STAFF_SIDE_ATTRIBUTE_CHANGE, {
            bubbles: true,
            composed: true,
          })
        );
        return;
      }
      this.render();
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.NOTE_Y_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
    }

    #lastBeamOverWarning: string | null = null;

    #warnBeamOver(): void {
      const warning = this.hasAttribute('beam-over')
        ? beamOverWarning(this.duration, this.getAttribute('beam-group'))
        : null;
      if (warning !== null && warning !== this.#lastBeamOverWarning) {
        console.warn(`[music-rest] ${warning}`);
      }
      this.#lastBeamOverWarning = warning;
    }

    private render(): void {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- constructor creates it
      this.shadowRoot!.innerHTML = `
        <style>
          :host { display: inline-block; width: 32px; height: 60px; overflow: visible; }
          :host([hidden]) { visibility: hidden; }
        </style>
      `;

      const [restSvg] = createRestSvg({ duration: this.duration });
      const text = this.closest(STAFF_TAGS)
        ? null
        : techniqueTextLabel(this.techniqueText, this.techniqueTextStyle);
      if (text !== null) {
        const leftX = NOTE_SVG_WIDTH / 2 - REST_HALF_WIDTH_PX;
        if (this.techniqueTextPlacement === 'below') {
          appendTechniqueTextBelow(
            restSvg,
            leftX,
            restInkBottomPx(this.duration),
            text
          );
        } else {
          appendTechniqueLabels(restSvg, leftX, restInkTopPx(this.duration), [
            text,
          ]);
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- constructor creates it
      this.shadowRoot!.appendChild(restSvg);

      restSvg.addEventListener('click', (e) => {
        this.dispatchEvent(
          new CustomEvent(NOTE_EVENTS.CLICK, {
            bubbles: true,
            composed: true,
            detail: {
              duration: this.duration,
              originalEvent: e,
            },
          })
        );
      });
      restSvg.addEventListener('pointerdown', (e) => {
        this.dispatchEvent(
          new CustomEvent(NOTE_EVENTS.POINTERDOWN, {
            bubbles: true,
            composed: true,
            detail: {
              duration: this.duration,
              originalEvent: e,
            },
          })
        );
      });
      restSvg.addEventListener('pointerup', (e) => {
        this.dispatchEvent(
          new CustomEvent(NOTE_EVENTS.POINTERUP, {
            bubbles: true,
            composed: true,
            detail: {
              duration: this.duration,
              originalEvent: e,
            },
          })
        );
      });
    }
  }

  if (!customElements.get(MUSIC_REST)) {
    customElements.define(MUSIC_REST, RestElement);
  }
}
