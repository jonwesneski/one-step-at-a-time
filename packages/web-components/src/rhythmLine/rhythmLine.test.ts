/**
 * @jest-environment jsdom
 */
import '../index';
import {
  MUSIC_NOTE,
  MUSIC_RHYTHM_LINE,
  MUSIC_STAFF,
  MUSIC_STAFF_VOCAL,
  MUSIC_VOICE,
} from '../utils/consts';

const line = (): HTMLElement => {
  const element = document.createElement(MUSIC_RHYTHM_LINE);
  const note = document.createElement(MUSIC_NOTE);
  note.setAttribute('duration', 'quarter');
  element.appendChild(note);
  return element;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe(MUSIC_RHYTHM_LINE, () => {
  it('leaves drawing to its <music-staff>', () => {
    const staff = document.createElement(MUSIC_STAFF);
    const rhythm = line();
    staff.appendChild(rhythm);
    document.body.appendChild(staff);
    expect(rhythm.style.display).toBe('');
    expect(rhythm.shadowRoot).toBeNull();
  });

  it.each([
    ['a vocal staff', () => document.createElement(MUSIC_STAFF_VOCAL)],
    [
      'a <music-voice>',
      () => {
        const staff = document.createElement(MUSIC_STAFF);
        const voice = document.createElement(MUSIC_VOICE);
        staff.appendChild(voice);
        document.body.appendChild(staff);
        return voice;
      },
    ],
  ])('hides itself in %s, with a warning', (_, parentOf) => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const parent = parentOf();
    const rhythm = line();
    parent.appendChild(rhythm);
    document.body.appendChild(parent.closest('music-staff') ?? parent);
    expect(rhythm.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('belongs directly inside a <music-staff>')
    );
    warn.mockRestore();
  });

  it('draws itself standalone on a rhythm-only staff of its own', () => {
    const rhythm = line();
    document.body.appendChild(rhythm);
    const staff = rhythm.shadowRoot?.querySelector(MUSIC_STAFF) as
      | (HTMLElement & { rhythmOnly: boolean })
      | null;
    expect(staff?.rhythmOnly).toBe(true);
    expect(staff?.querySelector('slot')).not.toBeNull();
  });

  it('hands its notes back when moved into a staff', () => {
    const rhythm = line();
    document.body.appendChild(rhythm);
    const staff = document.createElement(MUSIC_STAFF);
    document.body.appendChild(staff);
    staff.appendChild(rhythm);
    expect(rhythm.shadowRoot?.querySelector(MUSIC_STAFF)).toBeNull();
    expect(rhythm.shadowRoot?.querySelector('slot')).not.toBeNull();
  });
});
