import { MUSIC_STAFF } from '../utils/consts';

type RhythmOnlyStaff = HTMLElement & { rhythmOnly: boolean };

/**
 * A rhythm line outside a staff draws itself on a staff of its own, in its
 * shadow root, that shows the rhythm alone (see `rhythmOnly`): its notes are
 * slotted through to that staff. Disconnecting leaves a plain slot, so moved
 * into a staff its notes show as the staff draws them.
 */
export function mountStandaloneRhythmLine(line: HTMLElement): {
  disconnect: () => void;
} {
  const root = line.shadowRoot ?? line.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>:host { display: block; }</style>';
  const staff = document.createElement(MUSIC_STAFF) as RhythmOnlyStaff;
  staff.rhythmOnly = true;
  staff.appendChild(document.createElement('slot'));
  root.appendChild(staff);
  return {
    disconnect: () => {
      root.innerHTML = '<slot></slot>';
    },
  };
}
