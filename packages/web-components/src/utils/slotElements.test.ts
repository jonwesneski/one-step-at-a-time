/**
 * @jest-environment jsdom
 */
import {
  MUSIC_ARPEGGIO,
  MUSIC_BARLINE,
  MUSIC_CHORD,
  MUSIC_CLEF,
  MUSIC_LYRICS,
  MUSIC_NOTE,
  MUSIC_REST,
  MUSIC_RHYTHM_LINE,
  MUSIC_TREMOLO,
  MUSIC_TUPLET,
  MUSIC_VOICE,
} from './consts';
import { flattenSlotElements, flattenStaffSlotElements } from './slotElements';

function note(pitch: string): HTMLElement {
  const el = document.createElement(MUSIC_NOTE);
  el.setAttribute('note', pitch);
  el.setAttribute('duration', 'eighth');
  return el;
}
function chord(name: string): HTMLElement {
  const el = document.createElement(MUSIC_CHORD);
  el.setAttribute('chord', name);
  el.setAttribute('duration', 'quarter');
  return el;
}
function arpeggio(children: HTMLElement[]): HTMLElement {
  const el = document.createElement(MUSIC_ARPEGGIO);
  el.append(...children);
  return el;
}
function rest(): HTMLElement {
  const el = document.createElement(MUSIC_REST);
  el.setAttribute('duration', 'quarter');
  return el;
}
function voice(children: HTMLElement[]): HTMLElement {
  const el = document.createElement(MUSIC_VOICE);
  el.append(...children);
  return el;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('flattenSlotElements — arpeggioGroups', () => {
  it('keeps every group child in flatElements, in order', () => {
    const group = arpeggio([note('C'), note('E'), note('G'), chord('Cmaj')]);
    const { flatElements, arpeggioGroups } = flattenSlotElements([
      note('D'),
      group,
      note('F'),
    ]);
    expect(flatElements.map((e) => e.nodeName)).toEqual([
      MUSIC_NOTE.toUpperCase(),
      MUSIC_NOTE.toUpperCase(),
      MUSIC_NOTE.toUpperCase(),
      MUSIC_NOTE.toUpperCase(),
      MUSIC_CHORD.toUpperCase(),
      MUSIC_NOTE.toUpperCase(),
    ]);
    expect(arpeggioGroups[0].runIndices).toEqual([1, 2, 3]);
    expect(arpeggioGroups[0].targetIndex).toBe(4);
  });

  it('indexes the run and target correctly amidst plain notes', () => {
    const group = arpeggio([note('C'), note('E'), chord('Cmaj')]);
    const { flatElements, arpeggioGroups } = flattenSlotElements([
      note('D'),
      group,
      note('F'),
    ]);
    expect(flatElements.length).toBe(5); // D, C, E, chord, F
    expect(arpeggioGroups).toHaveLength(1);
    expect(arpeggioGroups[0].runIndices).toEqual([1, 2]);
    expect(arpeggioGroups[0].targetIndex).toBe(3);
  });

  it('warns and flattens plain when the group has fewer than two note/chord children', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { arpeggioGroups } = flattenSlotElements([arpeggio([note('C')])]);
    expect(arpeggioGroups).toHaveLength(0);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('at least a run note')
    );
    warn.mockRestore();
  });

  it('warns and flattens plain for an arpeggio nested inside a tuplet', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const tuplet = document.createElement(MUSIC_TUPLET);
    tuplet.setAttribute('ratio', '3');
    tuplet.append(arpeggio([note('C'), note('E'), chord('Cmaj')]));
    const { arpeggioGroups, tupletsByIndex } = flattenSlotElements([tuplet]);
    expect(arpeggioGroups).toHaveLength(0);
    expect(tupletsByIndex.size).toBeGreaterThan(0);
    warn.mockRestore();
  });
});

describe('flattenStaffSlotElements', () => {
  it('leaves lyrics beside voices alone', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const lyrics = document.createElement(MUSIC_LYRICS);
    flattenStaffSlotElements([document.createElement(MUSIC_VOICE), lyrics]);
    expect(lyrics.style.display).toBe('');
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('behaves byte-identical to flattenSlotElements when there are zero <music-voice> siblings', () => {
    const assigned = [note('C'), note('D'), rest()];
    const direct = flattenSlotElements(assigned);
    const { voices, streamMarkers } = flattenStaffSlotElements(assigned);

    expect(voices.size).toBe(1);
    expect(voices.get(1)?.flatElements).toEqual(direct.flatElements);
    expect(streamMarkers).toEqual(direct.streamMarkers);
  });

  it('numbers voices by sibling order among <music-voice> children', () => {
    const v1 = voice([note('C'), note('D')]);
    const v2 = voice([note('E')]);
    const { voices } = flattenStaffSlotElements([v1, v2]);

    expect(voices.size).toBe(2);
    expect(voices.get(1)?.flatElements).toHaveLength(2);
    expect(voices.get(2)?.flatElements).toHaveLength(1);
  });

  it('supports 3 voices', () => {
    const { voices } = flattenStaffSlotElements([
      voice([note('C')]),
      voice([note('D')]),
      voice([note('E')]),
    ]);

    expect(voices.size).toBe(3);
    expect([...voices.keys()]).toEqual([1, 2, 3]);
  });

  it('warns, ignores, and hides a 4th <music-voice> sibling (its descendants would otherwise render unpositioned)', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const fourthVoice = voice([note('F')]) as HTMLElement;
    const { voices } = flattenStaffSlotElements([
      voice([note('C')]),
      voice([note('D')]),
      voice([note('E')]),
      fourthVoice,
    ]);

    expect(voices.size).toBe(3);
    expect(fourthVoice.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('at most 3 <music-voice> siblings')
    );
    warn.mockRestore();
  });

  it('re-shows a formerly-hidden 4th voice once an earlier voice is removed and it becomes the 3rd', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const v1 = voice([note('C')]) as HTMLElement;
    const v2 = voice([note('D')]) as HTMLElement;
    const v3 = voice([note('E')]) as HTMLElement;
    const v4 = voice([note('F')]) as HTMLElement;

    flattenStaffSlotElements([v1, v2, v3, v4]);
    expect(v4.style.display).toBe('none');

    // v2 removed — v4 is now the 3rd sibling and must become visible again.
    const { voices } = flattenStaffSlotElements([v1, v3, v4]);
    expect(voices.size).toBe(3);
    expect(v4.style.display).toBe('');
    warn.mockRestore();
  });

  it('warns, hides, and discards a bare top-level note alongside <music-voice> siblings, rather than folding it into voice 1', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const bareNote = note('G');
    const { voices } = flattenStaffSlotElements([
      voice([note('C')]),
      voice([note('D')]),
      bareNote,
    ]);

    expect(voices.get(1)?.flatElements).toHaveLength(1);
    expect(voices.get(1)?.flatElements).not.toContain(bareNote);
    expect(bareNote.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('cannot appear alongside <music-voice> siblings')
    );
    warn.mockRestore();
  });

  it('collects a <music-clef> nested inside the first <music-voice> as the staff-wide marker list, without warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const clef = document.createElement(MUSIC_CLEF);
    const { voices, streamMarkers } = flattenStaffSlotElements([
      voice([note('C'), clef, note('D')]),
      voice([note('E')]),
    ]);

    expect(voices.size).toBe(2);
    expect(voices.get(1)?.flatElements).toHaveLength(2);
    expect(streamMarkers).toHaveLength(1);
    expect(streamMarkers[0].element).toBe(clef);
    expect(streamMarkers[0].afterElementIndex).toBe(0);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('warns and hides a <music-clef> nested inside voice 2 or voice 3', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const clef = document.createElement(MUSIC_CLEF) as HTMLElement;
    const { voices, streamMarkers } = flattenStaffSlotElements([
      voice([note('C')]),
      voice([note('D'), clef]),
    ]);

    expect(voices.size).toBe(2);
    expect(streamMarkers).toHaveLength(0);
    expect(clef.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        '<music-clef> is only supported inside the first <music-voice>'
      )
    );
    warn.mockRestore();
  });

  it('warns and hides a bare top-level <music-clef> sibling alongside <music-voice> siblings', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const clef = document.createElement(MUSIC_CLEF) as HTMLElement;
    const { voices, streamMarkers } = flattenStaffSlotElements([
      voice([note('C')]),
      clef,
      voice([note('D')]),
    ]);

    expect(voices.size).toBe(2);
    expect(streamMarkers).toHaveLength(0);
    expect(clef.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('nest it inside the first <music-voice>')
    );
    warn.mockRestore();
  });
});

describe('flattenSlotElements — tremoloGroups', () => {
  function tremolo(children: HTMLElement[], group?: string): HTMLElement {
    const el = document.createElement(MUSIC_TREMOLO);
    if (group !== undefined) {
      el.setAttribute('tremolo-group', group);
    }
    el.append(...children);
    return el;
  }

  it('records its members, in order, amidst plain notes', () => {
    const wrapper = tremolo([note('F'), note('A')]);
    const { flatElements, tremoloGroups } = flattenSlotElements([
      note('C'),
      wrapper,
      note('D'),
    ]);
    expect(flatElements).toHaveLength(4);
    expect(tremoloGroups).toEqual([
      { memberIndices: [1, 2], element: wrapper },
    ]);
  });

  it('warns and flattens plain with fewer than two notes', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { flatElements, tremoloGroups } = flattenSlotElements([
      tremolo([note('F')]),
    ]);
    expect(flatElements).toHaveLength(1);
    expect(tremoloGroups).toHaveLength(0);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('at least two'));
    warn.mockRestore();
  });

  it('warns and flattens plain when the members’ durations differ', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const long = note('A');
    long.setAttribute('duration', 'half');
    const { tremoloGroups } = flattenSlotElements([tremolo([note('F'), long])]);
    expect(tremoloGroups).toHaveLength(0);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('same duration'));
    warn.mockRestore();
  });

  it('refuses a visible rest but takes hidden spacers in a tremolo-group', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    expect(
      flattenSlotElements([tremolo([note('F'), rest()])]).tremoloGroups
    ).toHaveLength(0);
    const spacer = rest();
    spacer.setAttribute('duration', 'eighth');
    spacer.setAttribute('hidden', '');
    expect(
      flattenSlotElements([tremolo([note('F'), spacer], 't1')]).tremoloGroups
    ).toHaveLength(1);
    warn.mockRestore();
  });

  it('keeps a tremolo inside a tuplet, members carrying the tuplet', () => {
    const tuplet = document.createElement(MUSIC_TUPLET);
    tuplet.append(tremolo([note('F'), note('A')]), note('C'));
    const { tremoloGroups, tupletsByIndex } = flattenSlotElements([tuplet]);
    expect(tremoloGroups[0].memberIndices).toEqual([0, 1]);
    expect(tupletsByIndex.get(0)).toEqual([tuplet]);
  });

  it('warns once about a tie on a member, keeping the group', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const tied = note('F');
    tied.setAttribute('tie', 'start');
    const wrapper = tremolo([tied, note('A')]);
    flattenSlotElements([wrapper]);
    const { tremoloGroups } = flattenSlotElements([wrapper]);
    expect(tremoloGroups).toHaveLength(1);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('slur'));
    warn.mockRestore();
  });
});

describe('flattenSlotElements — barline markers', () => {
  it('collects a mid-bar <music-barline> after the entry it follows', () => {
    const barline = document.createElement(MUSIC_BARLINE);
    const { flatElements, streamMarkers } = flattenSlotElements([
      note('C'),
      barline,
      note('D'),
    ]);

    expect(flatElements).toHaveLength(2);
    expect(streamMarkers).toEqual([
      { kind: 'barline', afterElementIndex: 0, element: barline },
    ]);
  });

  it('keeps a clef and a barline on one anchor, in stream order', () => {
    const clef = document.createElement(MUSIC_CLEF);
    const barline = document.createElement(MUSIC_BARLINE);
    const { streamMarkers } = flattenSlotElements([
      note('C'),
      clef,
      barline,
      note('D'),
    ]);

    expect(streamMarkers.map((marker) => marker.kind)).toEqual([
      'clef',
      'barline',
    ]);
  });

  it('keeps only the first of two barlines on one anchor', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const first = document.createElement(MUSIC_BARLINE);
    const second = document.createElement(MUSIC_BARLINE);
    const { streamMarkers } = flattenSlotElements([note('C'), first, second]);

    expect(streamMarkers).toHaveLength(1);
    expect(second.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('consecutive <music-barline>')
    );
    warn.mockRestore();
  });

  it('ignores a <music-barline> inside a tuplet', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const barline = document.createElement(MUSIC_BARLINE);
    const tuplet = document.createElement(MUSIC_TUPLET);
    tuplet.append(note('C'), barline, note('D'), note('E'));
    const { streamMarkers } = flattenSlotElements([tuplet]);

    expect(streamMarkers).toHaveLength(0);
    expect(barline.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('<music-barline> inside <music-tuplet>')
    );
    warn.mockRestore();
  });
});

describe('flattenStaffSlotElements with a rhythm line', () => {
  const staffWith = (children: HTMLElement[]) => {
    const staff = document.createElement('music-staff');
    staff.append(...children);
    return Array.from(staff.children);
  };
  const line = (children: HTMLElement[]) => {
    const element = document.createElement(MUSIC_RHYTHM_LINE);
    element.append(...children);
    return element;
  };

  it('returns it as a stream of its own, not a voice', () => {
    const tuplet = document.createElement(MUSIC_TUPLET);
    const triplet = [note('C'), note('C'), note('C')];
    tuplet.append(...triplet);
    const rhythm = line([tuplet, rest()]);
    const played = note('A');
    const { voices, rhythmLine } = flattenStaffSlotElements(
      staffWith([rhythm, played])
    );
    expect(voices.get(1)?.flatElements).toEqual([played]);
    expect(rhythmLine?.flatElements).toHaveLength(4);
    expect(rhythmLine?.tupletsByIndex.get(0)).toEqual([tuplet]);
  });

  it('stands beside <music-voice> siblings without hiding them', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const rhythm = line([note('C')]);
    const { voices, rhythmLine } = flattenStaffSlotElements(
      staffWith([rhythm, voice([note('E')]), voice([note('C')])])
    );
    expect(voices.size).toBe(2);
    expect(rhythmLine?.flatElements).toHaveLength(1);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('hides what a rhythm line can’t hold, and a second line', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const wrong = chord('C');
    const second = line([note('C')]);
    const { rhythmLine } = flattenStaffSlotElements(
      staffWith([line([note('C'), wrong]), second])
    );
    expect(rhythmLine?.flatElements).toHaveLength(1);
    expect(wrong.style.display).toBe('none');
    expect(second.style.display).toBe('none');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("<music-chord> isn't allowed in a rhythm line")
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('a staff has one rhythm line')
    );
    warn.mockRestore();
  });

  it('warns once per note about attributes the line doesn’t draw', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const loud = note('C');
    loud.setAttribute('dynamic', 'f');
    const children = staffWith([line([loud])]);
    flattenStaffSlotElements(children);
    flattenStaffSlotElements(children);
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('ignoring dynamic')
      )
    ).toHaveLength(1);
    warn.mockRestore();
  });

  it('takes no rhythm line on any other staff', () => {
    const staff = document.createElement('music-staff-vocal');
    staff.append(line([note('C')]));
    expect(
      flattenStaffSlotElements(Array.from(staff.children)).rhythmLine
    ).toBeNull();
  });
});
