import {
  MUSIC_RHYTHM_LINE,
  MUSIC_STAFF,
  NOTE_EVENTS,
  STAFF_TAGS,
} from '../utils/consts';
import { mountStandaloneRhythmLine } from './standalone';

if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
  /**
   * A line of rhythm above a `<music-staff>`'s stave, for changes of mute or
   * hand position written as their own rhythm over the played notes. Its
   * `<music-note>`, `<music-rest>` and `<music-tuplet>` children need no pitch:
   * every head sits on one invisible line above the stave, stems up, with
   * ties under the heads and `sign`s (and their arrows, lines and trills)
   * below the ties. It shares the bar's beats with the staff's notes, and its
   * durations fill the bar like a voice's. Technique text over the staff goes
   * above it.
   *
   * Inside a `<music-staff>` it is layout-only; the staff draws it. At most
   * one per staff, beside the staff's notes or its `<music-voice>` children;
   * any other parent staff hides it. Outside a staff it lays its rhythm out
   * on its own, with no bar to check.
   *
   * A note's pitch is ignored. Its `duration`, `tie`, `slur`, `sign` and the
   * other sign attributes, `notehead` shape, `size`, `technique-text` above
   * and `articulation` are drawn; any other attribute is ignored with a
   * warning.
   *
   * @customElement music-rhythm-line
   *
   * @example
   * <music-staff clef="treble" time="3/4" label="Trumpet">
   *   <music-rhythm-line>
   *     <music-tuplet ratio="3">
   *       <music-note duration="eighth" sign="plus"></music-note>
   *       <music-note duration="eighth" sign="circle"></music-note>
   *       <music-note duration="sixteenth" sign="plus"></music-note>
   *       <music-note duration="sixteenth" sign="circle" tie="start"></music-note>
   *     </music-tuplet>
   *     <music-note duration="dotted-quarter" tie="end"></music-note>
   *     <music-note duration="eighth" sign="plus" tie="start"></music-note>
   *   </music-rhythm-line>
   *   <music-note note="A" octave="4" duration="dotted-half" technique-text="harmon mute"></music-note>
   * </music-staff>
   */
  class RhythmLineElement extends HTMLElement {
    #childObserver: MutationObserver | null = null;
    #standalone: { disconnect: () => void } | null = null;

    connectedCallback(): void {
      this.#placeInParent();
      this.#childObserver = new MutationObserver(() => this.#notify());
      this.#childObserver.observe(this, { childList: true, subtree: true });
      this.#notify();
    }

    disconnectedCallback(): void {
      this.#childObserver?.disconnect();
      this.#childObserver = null;
      this.#standalone?.disconnect();
      this.#standalone = null;
    }

    // Inside a <music-staff> the staff draws it; inside any other staff or a
    // <music-voice> it is hidden; anywhere else it draws itself.
    #placeInParent(): void {
      const parent = this.parentElement;
      const parentTag = parent?.nodeName.toLowerCase() ?? '';
      if (parentTag === MUSIC_STAFF) {
        this.style.display = '';
        return;
      }
      if (this.closest(STAFF_TAGS) !== null) {
        console.warn(
          `[${MUSIC_RHYTHM_LINE}] belongs directly inside a <${MUSIC_STAFF}>, not <${parentTag}>; hiding it`
        );
        this.style.display = 'none';
        return;
      }
      this.style.display = '';
      this.#standalone = mountStandaloneRhythmLine(this);
    }

    #notify(): void {
      if (this.#standalone !== null) {
        return;
      }
      this.dispatchEvent(
        new CustomEvent(NOTE_EVENTS.NOTE_Y_CHANGE, {
          bubbles: true,
          composed: true,
        })
      );
    }
  }

  if (!customElements.get(MUSIC_RHYTHM_LINE)) {
    customElements.define(MUSIC_RHYTHM_LINE, RhythmLineElement);
  }
}
