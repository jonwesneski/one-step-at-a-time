/**
 * @jest-environment jsdom
 */
import '../index';
import type { StaffElementType } from '../types/elements';
import { collectConnectorPairs } from '../utils/connectorsBuilder';
import {
  COMMON_ATTRIBUTES,
  MUSIC_BARLINE,
  MUSIC_CLEF,
  MUSIC_COMPOSITION,
  MUSIC_MEASURE,
  MUSIC_NOTE,
  MUSIC_REST,
  MUSIC_RHYTHM_LINE,
  MUSIC_STAFF,
  MUSIC_VOICE,
} from '../utils/consts';

afterEach(() => {
  document.body.innerHTML = '';
});

describe(MUSIC_COMPOSITION, () => {
  it('renders with default keySig, mode, and time', () => {
    const el = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(el);

    expect(el.keySig).toBe('C');
    expect(el.mode).toBe('major');
    expect(el.time).toBe('4/4');
    expect(el.shadowRoot).not.toBeNull();
    expect(el.shadowRoot.innerHTML).not.toBe('');
  });
});

describe(`${MUSIC_COMPOSITION} attribute propagation`, () => {
  function makeTree(clef: 'treble' | 'bass' = 'treble'): {
    composition: any;
    measure: any;
    staff: StaffElementType;
  } {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);

    const measure = document.createElement(MUSIC_MEASURE) as any;
    composition.appendChild(measure);

    const staff = document.createElement(MUSIC_STAFF) as StaffElementType;
    staff.setAttribute('clef', clef);
    measure.appendChild(staff);

    return { composition, measure, staff };
  }

  it('propagates key-sig change to a descendant treble staff', () => {
    const { composition, staff } = makeTree('treble');

    expect(staff.keySig).toBe('C');

    composition.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'G');

    expect(staff.keySig).toBe('G');
  });

  it('propagates mode change to a descendant treble staff', () => {
    const { composition, staff } = makeTree('treble');

    expect(staff.mode).toBe('major');

    composition.setAttribute(COMMON_ATTRIBUTES.MODE, 'minor');

    expect(staff.mode).toBe('minor');
  });

  it('propagates time change to a descendant treble staff', () => {
    const { composition, staff } = makeTree('treble');

    expect(staff.time).toBe('4/4');

    composition.setAttribute(COMMON_ATTRIBUTES.TIME, '3/4');

    expect(staff.time).toBe('3/4');
  });

  it('propagates key-sig change to a descendant bass staff', () => {
    const { composition, staff } = makeTree('bass');

    expect(staff.keySig).toBe('C');

    composition.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'Bb');

    expect(staff.keySig).toBe('Bb');
  });

  it('respects a staff-level key-sig override over the composition value', () => {
    const { composition, staff } = makeTree('treble');
    staff.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'D');

    expect(staff.keySig).toBe('D');

    composition.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'G');

    expect(staff.keySig).toBe('D');
  });

  it('respects a measure-level key-sig override over the composition value', () => {
    // Set the measure's key-sig BEFORE the staff connects so #resolveInheritedValue
    // picks it up during onConnectedCallback.
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);

    const measure = document.createElement(MUSIC_MEASURE) as any;
    measure.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'F');
    composition.appendChild(measure);

    const staff = document.createElement(MUSIC_STAFF) as StaffElementType;
    measure.appendChild(staff);

    expect(staff.keySig).toBe('F');

    composition.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'G');

    // Measure-level override still wins after composition propagates
    expect(staff.keySig).toBe('F');
  });
  it('propagates changes to a staff in parsed markup, with no values copied onto the measure', () => {
    document.body.innerHTML = `<${MUSIC_COMPOSITION} key-sig="C" time="4/4"><${MUSIC_MEASURE}><${MUSIC_STAFF} clef="treble"></${MUSIC_STAFF}></${MUSIC_MEASURE}></${MUSIC_COMPOSITION}>`;
    const composition = document.querySelector(MUSIC_COMPOSITION) as any;
    const measure = document.querySelector(MUSIC_MEASURE) as HTMLElement;
    const staff = document.querySelector(MUSIC_STAFF) as StaffElementType;

    expect(measure.hasAttribute(COMMON_ATTRIBUTES.KEY_SIG)).toBe(false);
    expect(measure.hasAttribute(COMMON_ATTRIBUTES.MODE)).toBe(false);

    composition.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'G');
    composition.setAttribute(COMMON_ATTRIBUTES.MODE, 'minor');
    composition.setAttribute(COMMON_ATTRIBUTES.TIME, '3/4');

    expect(staff.keySig).toBe('G');
    expect(staff.mode).toBe('minor');
    expect(staff.time).toBe('3/4');
  });

  it('propagates a time change to the first measure once measures are numbered', async () => {
    const { composition, measure, staff } = makeTree('treble');
    // Let the composition's child-list observer number the measures.
    await Promise.resolve();
    expect(measure.getAttribute('number')).toBe('1');

    composition.setAttribute(COMMON_ATTRIBUTES.TIME, '3/4');

    expect(staff.time).toBe('3/4');
  });

  it("updates a staff when its connected measure's own values change", () => {
    const { measure, staff } = makeTree('treble');

    measure.setAttribute(COMMON_ATTRIBUTES.TIME, '6/8');
    measure.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'D');

    expect(staff.time).toBe('6/8');
    expect(staff.keySig).toBe('D');
  });
});

describe(`${MUSIC_COMPOSITION} max-width`, () => {
  it('updates the wrapper cap in place without replacing the shadow slot', () => {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);

    const slotBefore = composition.shadowRoot.querySelector('slot');
    const wrapper = composition.shadowRoot.querySelector(
      '.composition-wrapper'
    ) as HTMLElement;

    composition.setAttribute('max-width', '500');

    // The slot must survive so the slotchange listener wired in
    // #observeForRedraws() keeps firing on later measure inserts/reorders.
    expect(composition.shadowRoot.querySelector('slot')).toBe(slotBefore);
    expect(wrapper.isConnected).toBe(true);
    expect(wrapper.style.maxWidth).toBe('500px');

    composition.setAttribute('max-width', 'none');
    expect(wrapper.style.maxWidth).toBe('none');

    composition.removeAttribute('max-width');
    expect(wrapper.style.maxWidth).toBe('900px');
  });
});

describe(`${MUSIC_COMPOSITION} measure numbering`, () => {
  function flushMutations(): Promise<void> {
    return new Promise((resolve) => queueMicrotask(resolve));
  }

  it('numbers measures sequentially starting at 1 on initial connect', () => {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    const measures = [0, 1, 2].map(() => document.createElement(MUSIC_MEASURE));
    measures.forEach((measure) => composition.appendChild(measure));
    document.body.appendChild(composition);

    expect(measures.map((m) => m.getAttribute('number'))).toEqual([
      '1',
      '2',
      '3',
    ]);
  });

  it('continues numbering when a measure is dynamically added', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);
    composition.appendChild(document.createElement(MUSIC_MEASURE));
    await flushMutations();

    const secondMeasure = document.createElement(MUSIC_MEASURE);
    composition.appendChild(secondMeasure);
    await flushMutations();

    expect(secondMeasure.getAttribute('number')).toBe('2');
  });

  it('renumbers from 1 after removing every measure and adding a new one', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);
    const original = [0, 1, 2].map(() => {
      const measure = document.createElement(MUSIC_MEASURE);
      composition.appendChild(measure);
      return measure;
    });
    await flushMutations();

    original.forEach((measure) => composition.removeChild(measure));
    await flushMutations();

    const freshMeasure = document.createElement(MUSIC_MEASURE);
    composition.appendChild(freshMeasure);
    await flushMutations();

    expect(freshMeasure.getAttribute('number')).toBe('1');
  });

  function measureWithStaves(...times: string[]): {
    measure: HTMLElement;
    staves: any[];
  } {
    const measure = document.createElement(MUSIC_MEASURE);
    const staves = times.map((time) => {
      const staff = document.createElement(MUSIC_STAFF) as any;
      staff.setAttribute(COMMON_ATTRIBUTES.TIME, time);
      measure.appendChild(staff);
      return staff;
    });
    return { measure, staves };
  }

  const timeSigText = (staff: any): string | null =>
    staff.shadowRoot.querySelector('.time-signature')?.textContent ?? null;

  it('shows the first measure’s time signature after it is replaced by a fresh node', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);

    const first = measureWithStaves('4/4');
    composition.appendChild(first.measure);
    await flushMutations();
    expect(timeSigText(first.staves[0])).toBe('44');

    // A rebar replaces measure 1 with a brand-new node whose staff connects
    // before the MutationObserver runs #renumberMeasures.
    const fresh = measureWithStaves('5/4');
    composition.replaceChild(fresh.measure, first.measure);
    await flushMutations();

    expect(fresh.measure.getAttribute('number')).toBe('1');
    expect(timeSigText(fresh.staves[0])).toBe('54');
  });

  it('shows the time signature on both staves of a remounted grand-staff first measure', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);

    const original = measureWithStaves('4/4', '4/4'); // treble + bass
    composition.appendChild(original.measure);
    await flushMutations();

    // Replace measure 1 and add two more fresh measures at once (a multi-measure
    // rebar): measure 1 remounts as a grand staff, measures 2–3 do not show it.
    const m1 = measureWithStaves('3/4', '3/4');
    const m2 = measureWithStaves('3/4', '3/4');
    const m3 = measureWithStaves('3/4', '3/4');
    composition.replaceChild(m1.measure, original.measure);
    composition.appendChild(m2.measure);
    composition.appendChild(m3.measure);
    await flushMutations();

    expect(m1.staves.map(timeSigText)).toEqual(['34', '34']);
    expect(m2.staves.map(timeSigText)).toEqual([null, null]);
    expect(m3.staves.map(timeSigText)).toEqual([null, null]);
  });

  it('renumbers remaining measures with no gap after removing a middle measure', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION) as any;
    document.body.appendChild(composition);
    const [first, middle, last] = [0, 1, 2].map(() => {
      const measure = document.createElement(MUSIC_MEASURE);
      composition.appendChild(measure);
      return measure;
    });
    await flushMutations();

    composition.removeChild(middle);
    await flushMutations();

    expect(first.getAttribute('number')).toBe('1');
    expect(last.getAttribute('number')).toBe('2');
  });
});

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

function addMeasure(
  composition: HTMLElement,
  attributes: Record<string, string>,
  content: () => Element[] = () => [whole()],
  staffAttributes: Record<string, string> = {}
): any {
  const measure = document.createElement(MUSIC_MEASURE);
  for (const [name, value] of Object.entries(attributes)) {
    measure.setAttribute(name, value);
  }
  const staff = document.createElement(MUSIC_STAFF) as any;
  for (const [name, value] of Object.entries(staffAttributes)) {
    staff.setAttribute(name, value);
  }
  const elements = content();
  staff.append(...elements);
  measure.appendChild(staff);
  composition.appendChild(measure);
  const slot = staff.shadowRoot.querySelector('slot');
  slot.assignedElements = () => elements;
  slot.dispatchEvent(new Event('slotchange'));
  return staff;
}

function whole(): Element {
  const note = document.createElement(MUSIC_NOTE);
  note.setAttribute('note', 'C');
  note.setAttribute('octave', '4');
  note.setAttribute('duration', 'whole');
  return note;
}

function half(): Element {
  const note = document.createElement(MUSIC_NOTE);
  note.setAttribute('note', 'C');
  note.setAttribute('octave', '4');
  note.setAttribute('duration', 'half');
  return note;
}

describe(`${MUSIC_COMPOSITION} barline junctions`, () => {
  it('joins an end repeat and the next bar’s start repeat on one row', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const first = addMeasure(composition, {});
    const second = addMeasure(composition, { barline: 'repeat-end' });
    const third = addMeasure(composition, { 'repeat-start': '' });
    const fourth = addMeasure(composition, { barline: 'final' });
    await nextFrame();

    expect(first.startRepeat).toBe('none');
    expect(second.endBarline).toBe('repeat-end-thin');
    expect(third.startRepeat).toBe('shared-thick');
    expect(fourth.endBarline).toBe('final');
  });

  it('replaces a plain barline with a start repeat', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const first = addMeasure(composition, {});
    const second = addMeasure(composition, { 'repeat-start': '' });
    await nextFrame();

    expect(first.endBarline).toBe('none');
    expect(second.startRepeat).toBe('shared-thick');

    second.parentElement.removeAttribute('repeat-start');
    await nextFrame();
    expect(first.endBarline).toBe('single');
    expect(second.startRepeat).toBe('none');
  });

  it('warns once about a repeat that does not hold whole bars', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    addMeasure(composition, {}, () => {
      const barline = document.createElement(MUSIC_BARLINE);
      barline.setAttribute('type', 'repeat-start');
      return [half(), barline, half()];
    });
    addMeasure(composition, { barline: 'repeat-end' });
    await nextFrame();
    await nextFrame();

    const pickupWarnings = warn.mock.calls.filter(([message]) =>
      String(message).includes('whole bars')
    );
    expect(pickupWarnings).toHaveLength(1);
    warn.mockRestore();
  });
});

describe(`${MUSIC_COMPOSITION} key changes and courtesy warnings`, () => {
  // jsdom lays nothing out, so each measure reports the row it sits on.
  function placeOnRows(staves: any[], rows: number[]) {
    staves.forEach((staff, index) => {
      staff.parentElement.getBoundingClientRect = () =>
        ({ top: rows[index] * 100 } as DOMRect);
    });
  }

  it('flags a key change only where the key signature differs', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const staves = [
      addMeasure(composition, { 'key-sig': 'D' }),
      addMeasure(composition, { 'key-sig': 'D' }),
      addMeasure(composition, { 'key-sig': 'C' }),
      addMeasure(composition, { 'key-sig': 'A', mode: 'minor' }),
    ];
    await nextFrame();

    expect(staves.map((staff) => staff.keyChangeAtBoundary)).toEqual([
      null,
      null,
      {
        from: { keySig: 'D', mode: 'major' },
        to: { keySig: 'C', mode: 'major' },
      },
      null,
    ]);
  });

  it('warns of the next key and clef at a row end only', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const staves = [
      addMeasure(composition, { 'key-sig': 'D' }),
      addMeasure(composition, { 'key-sig': 'C' }, undefined, {
        clef: 'bass',
      }),
      addMeasure(composition, { 'key-sig': 'C' }, undefined, {
        clef: 'bass',
      }),
      addMeasure(composition, { 'key-sig': 'G' }, undefined, {
        clef: 'treble',
      }),
    ];
    placeOnRows(staves, [0, 0, 0, 1]);
    composition.dispatchEvent(new Event('staff-notes-positioned'));
    await nextFrame();

    expect(staves[0].endWarnings).toBeNull();
    expect(staves[1].endWarnings).toBeNull();
    expect(staves[2].endWarnings).toEqual({
      clef: 'treble',
      key: {
        from: { keySig: 'C', mode: 'major' },
        to: { keySig: 'G', mode: 'major' },
      },
      time: null,
      reservesWidth: false,
    });
    expect(staves[3].endWarnings).toBeNull();

    placeOnRows(staves, [0, 0, 0, 0]);
    composition.dispatchEvent(new Event('staff-notes-positioned'));
    await nextFrame();
    expect(staves[2].endWarnings).toBeNull();
  });

  it('puts a start repeat after a key change', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const first = addMeasure(composition, { 'key-sig': 'D' });
    const second = addMeasure(composition, {
      'key-sig': 'C',
      'repeat-start': '',
    });
    await nextFrame();

    expect(first.endBarline).toBe('single');
    expect(second.startRepeat).toBe('full');
  });
});

describe(`${MUSIC_COMPOSITION} endings`, () => {
  function build(numbering: string | null): any[] {
    const composition = document.createElement(MUSIC_COMPOSITION);
    if (numbering !== null) {
      composition.setAttribute('ending-numbering', numbering);
    }
    composition.setAttribute('measure-numbers', 'row-start');
    document.body.appendChild(composition);
    return [
      addMeasure(composition, {}),
      addMeasure(composition, { ending: '1' }),
      addMeasure(composition, { ending: '1', barline: 'repeat-end' }),
      addMeasure(composition, { ending: '2' }),
      addMeasure(composition, { ending: '2' }),
      addMeasure(composition, {}),
    ].map((staff) => staff.parentElement);
  }

  const settle = (): Promise<void> => Promise.resolve();

  it('numbers duplicate endings with a letter each and shows them all', async () => {
    const measures = build('duplicate');
    await settle();

    expect(measures.map((measure) => measure.number)).toEqual([
      1, 2, 3, 2, 3, 4,
    ]);
    expect(measures.map((measure) => measure.numberLabel)).toEqual([
      null,
      '2a',
      '3a',
      '2b',
      '3b',
      null,
    ]);
    expect(measures.map((measure) => measure.forceNumberDisplay)).toEqual([
      false,
      true,
      true,
      true,
      true,
      false,
    ]);
  });

  it('renumbers when an ending or the numbering changes', async () => {
    const measures = build(null);
    await settle();
    expect(measures.map((measure) => measure.number)).toEqual([
      1, 2, 3, 4, 5, 6,
    ]);
    expect(measures[4].forceNumberDisplay).toBe(false);

    measures[4].removeAttribute('ending');
    measures[3].setAttribute('ending', '2');
    measures[3].parentElement.setAttribute('ending-numbering', 'duplicate');
    expect(measures.map((measure) => measure.number)).toEqual([
      1, 2, 3, 2, 4, 5,
    ]);
    expect(measures[3].numberLabel).toBe('2b');
  });

  it('hands every ending bar its piece of the bracket', async () => {
    const measures = build(null);
    await nextFrame();

    expect(
      measures.map((measure) => measure.endingSegment?.label ?? null)
    ).toEqual([null, '1.', null, '2.', null, null]);
    expect(measures[2].endingSegment.rightHook).toBe(true);
    expect(measures[4].endingSegment.rightHook).toBe(false);
    expect(
      measures[1].shadowRoot.querySelector('.endings-overlay .ending-label')
        ?.textContent
    ).toBe('1.');
  });
});

describe(`${MUSIC_COMPOSITION} repeat warnings`, () => {
  const note = (name: string, octave: number, duration: string) => () => {
    const element = document.createElement(MUSIC_NOTE);
    element.setAttribute('note', name);
    element.setAttribute('octave', `${octave}`);
    element.setAttribute('duration', duration);
    return element;
  };
  const clef = (value: string) => () => {
    const element = document.createElement(MUSIC_CLEF);
    element.setAttribute('clef', value);
    return element;
  };
  const barline = (type: string) => () => {
    const element = document.createElement(MUSIC_BARLINE);
    element.setAttribute('type', type);
    return element;
  };
  const bars =
    (...parts: (() => Element)[]) =>
    () =>
      parts.map((part) => part());

  it('reinstates the section start before :‖ and draws no clef after it', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    addMeasure(
      composition,
      { 'repeat-start': '' },
      bars(note('C', 3, 'half'), clef('treble'), note('G', 4, 'half')),
      { clef: 'bass' }
    );
    const end = addMeasure(
      composition,
      { barline: 'repeat-end' },
      bars(note('G', 4, 'whole')),
      { clef: 'treble' }
    );
    const after = addMeasure(composition, {}, bars(note('C', 3, 'whole')), {
      clef: 'bass',
    });
    await nextFrame();

    expect(end.endWarnings).toEqual({
      clef: 'bass',
      key: null,
      time: null,
      reservesWidth: true,
    });
    expect(after.clefChangeAtBoundary).toBe(false);
  });

  it('brackets the state a later ending resumes in', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    composition.setAttribute('time', '4/4');
    document.body.appendChild(composition);
    addMeasure(
      composition,
      { 'repeat-start': '' },
      bars(note('C', 3, 'whole')),
      {
        clef: 'bass',
      }
    );
    const dotted = bars(note('A', 4, 'dotted-half'));
    addMeasure(composition, { 'key-sig': 'D', time: '3/4' }, dotted, {
      clef: 'treble',
    });
    const first = addMeasure(
      composition,
      { 'key-sig': 'D', time: '3/4', ending: '1', barline: 'repeat-end' },
      dotted,
      { clef: 'treble' }
    );
    const second = addMeasure(
      composition,
      { 'key-sig': 'D', time: '3/4', ending: '2' },
      dotted,
      { clef: 'treble' }
    );
    await nextFrame();

    expect(first.endWarnings).toEqual({
      clef: 'bass',
      key: {
        from: { keySig: 'D', mode: 'major' },
        to: { keySig: 'C', mode: 'major' },
      },
      time: '4/4',
      reservesWidth: true,
    });
    expect(second.describeReminder).toEqual({
      clef: true,
      key: true,
      time: true,
    });
  });

  it('warns of a clef before a mid-bar end repeat', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    addMeasure(
      composition,
      { 'repeat-start': '' },
      bars(note('C', 3, 'whole')),
      {
        clef: 'bass',
      }
    );
    const midBar = addMeasure(
      composition,
      {},
      bars(note('G', 4, 'half'), barline('repeat-end'), note('G', 4, 'half')),
      { clef: 'treble' }
    );
    await nextFrame();

    expect([...midBar.markerWarnings]).toEqual([[1 / 2, 'bass']]);
  });
});

describe(`${MUSIC_COMPOSITION} flutter-tongue passages`, () => {
  const note =
    (name: string, duration: string, attributes: Record<string, string> = {}) =>
    (): Element => {
      const element = document.createElement(MUSIC_NOTE);
      element.setAttribute('note', name);
      element.setAttribute('octave', '4');
      element.setAttribute('duration', duration);
      for (const [attribute, value] of Object.entries(attributes)) {
        element.setAttribute(attribute, value);
      }
      return element;
    };
  const rest = (duration: string) => (): Element => {
    const element = document.createElement(MUSIC_REST);
    element.setAttribute('duration', duration);
    return element;
  };
  const bars =
    (...parts: (() => Element)[]) =>
    () =>
      parts.map((part) => part());
  const flutterHalf = (name: string) =>
    note(name, 'half', {
      tremolo: 'unmeasured',
      'tremolo-label': 'flz',
      tie: 'start',
    });

  function referencePhrase(composition: HTMLElement, cancel: boolean) {
    return [
      addMeasure(
        composition,
        { time: '2/4' },
        bars(
          note('F', 'quarter', {
            tremolo: 'unmeasured',
            'tremolo-label': 'flz',
            tie: 'start',
          }),
          note('F', 'eighth', { tremolo: 'unmeasured', tie: 'end' }),
          note('A', 'eighth')
        )
      ),
      addMeasure(
        composition,
        { time: '3/4' },
        bars(rest('quarter'), flutterHalf('E'))
      ),
      addMeasure(
        composition,
        { time: '2/4' },
        bars(
          note(
            'E',
            'eighth',
            cancel ? { tie: 'end', 'tremolo-label': 'ord' } : { tie: 'end' }
          ),
          note('D', 'eighth'),
          note('A', 'quarter')
        )
      ),
    ];
  }

  it('carries an open passage into the next measure', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const [first, second, third] = referencePhrase(composition, true);
    await nextFrame();

    expect([...first.flutterCarryIn]).toEqual([]);
    expect([...second.flutterCarryIn]).toEqual([1]);
    expect([...third.flutterCarryIn]).toEqual([1]);
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining('flutter-tongued')
    );
    warn.mockRestore();
  });

  it('warns once, naming the measure, when a tie across a barline lacks ord.', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    referencePhrase(composition, false);
    await nextFrame();

    const flutterWarnings = warn.mock.calls
      .map(([message]) => String(message))
      .filter((message) => message.includes('flutter-tongued'));
    expect(flutterWarnings).toEqual([
      expect.stringMatching(/^\[music-composition\] measure 3: /),
    ]);
    warn.mockRestore();
  });
});

describe(`${MUSIC_COMPOSITION} swells over a barline`, () => {
  const note = (attributes: Record<string, string>): Element => {
    const element = document.createElement(MUSIC_NOTE);
    element.setAttribute('octave', '4');
    element.setAttribute('duration', 'whole');
    for (const [attribute, value] of Object.entries(attributes)) {
      element.setAttribute(attribute, value);
    }
    return element;
  };
  const voice = (...notes: Element[]): Element => {
    const element = document.createElement(MUSIC_VOICE);
    element.append(...notes);
    return element;
  };

  it("hands a dynamic-end to the bar its own voice's chain ends in", async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const upperEnd = note({ note: 'E' });
    const lowerEnd = note({ note: 'C', tie: 'end' });
    addMeasure(composition, {}, () => [
      voice(note({ note: 'E', tie: 'start' })),
      voice(note({ note: 'C', tie: 'start', swell: '', 'dynamic-end': 'f' })),
    ]);
    const second = addMeasure(composition, {}, () => [
      voice(upperEnd),
      voice(lowerEnd),
    ]);
    await nextFrame();

    expect([...second.swellContinuations.dynamicEnds]).toEqual([
      [lowerEnd, 'f'],
    ]);
  });

  it('covers a later swell on the chain, with one warning', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const covered = note({ note: 'C', tie: 'continue', swell: '' });
    const first = addMeasure(composition, {}, () => [
      note({ note: 'C', tie: 'start', swell: '' }),
    ]);
    const second = addMeasure(composition, {}, () => [covered]);
    addMeasure(composition, {}, () => [note({ note: 'C', tie: 'end' })]);
    await nextFrame();
    await nextFrame();

    expect([...second.swellContinuations.covered]).toEqual([covered]);
    expect([...first.swellContinuations.covered]).toEqual([]);
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('an earlier swell')
      )
    ).toHaveLength(1);
    warn.mockRestore();
  });

  it('keeps each staff of a measure to its own track', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const ends: Element[] = [];
    const stavesOf = (lowerAttributes: Record<string, string>) => {
      const measure = document.createElement(MUSIC_MEASURE);
      const staves = [{}, lowerAttributes].map((attributes) => {
        const staff = document.createElement(MUSIC_STAFF) as any;
        const element = note({ note: 'C', ...attributes });
        staff.append(element);
        measure.appendChild(staff);
        return { staff, element };
      });
      composition.appendChild(measure);
      for (const { staff, element } of staves) {
        const slot = staff.shadowRoot.querySelector('slot');
        slot.assignedElements = () => [element];
        slot.dispatchEvent(new Event('slotchange'));
      }
      return staves;
    };
    stavesOf({ tie: 'start', swell: '', 'dynamic-end': 'p' });
    const [upper, lower] = stavesOf({ tie: 'end' });
    ends.push(lower.element);
    await nextFrame();

    expect([...upper.staff.swellContinuations.dynamicEnds]).toEqual([]);
    expect([...lower.staff.swellContinuations.dynamicEnds]).toEqual([
      [ends[0], 'p'],
    ]);
  });
});

describe(`${MUSIC_COMPOSITION} hand-position signs over a barline`, () => {
  const note = (attributes: Record<string, string> = {}): Element => {
    const element = document.createElement(MUSIC_NOTE);
    element.setAttribute('note', 'E');
    element.setAttribute('octave', '5');
    element.setAttribute('duration', 'whole');
    for (const [attribute, value] of Object.entries(attributes)) {
      element.setAttribute(attribute, value);
    }
    return element;
  };
  // jsdom lays nothing out, so each measure reports the row it sits on.
  const placeOnRows = (staves: any[], rows: number[]) => {
    staves.forEach((staff, index) => {
      staff.parentElement.getBoundingClientRect = () =>
        ({ top: rows[index] * 100 } as DOMRect);
    });
  };
  const signLines = (staff: any) =>
    Array.from(
      staff.shadowRoot.querySelectorAll('.sign-lines-container .sign-line')
    ).map((line: any) => line.getAttribute('d') as string);

  it('carries a passage line over the barline at one height, hooked only at its end', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const start = note({ sign: 'plus', 'sign-line': 'start' });
    const first = addMeasure(composition, {}, () => [start]);
    const second = addMeasure(composition, {}, () => [
      note({ 'sign-line': 'end' }),
    ]);
    await nextFrame();

    expect(first.signLineContinuations.leaving.has(1)).toBe(true);
    expect(second.signLineContinuations.entering.get(1)).toEqual({
      start,
      restate: false,
    });
    const [out] = signLines(first);
    const [into] = signLines(second);
    expect(out).not.toContain('V');
    expect(into).toContain('V');
    const yOf = (d: string) => Number(d.split(' ')[2]);
    expect(yOf(into)).toBeCloseTo(yOf(out), 0);
    expect(
      second.shadowRoot.querySelector('.sign-lines-container .sign')
    ).toBeNull();
  });

  it('draws the sign again where the line starts a new system', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const staves = [
      addMeasure(composition, {}, () => [
        note({ sign: 'plus', 'sign-line': 'start' }),
      ]),
      addMeasure(composition, {}, () => [note({ 'sign-line': 'end' })]),
    ];
    placeOnRows(staves, [0, 1]);
    staves[0].setAttribute('key-sig', 'C');
    await nextFrame();
    await nextFrame();

    expect(staves[1].signLineContinuations.entering.get(1)?.restate).toBe(true);
    expect(
      staves[1].shadowRoot.querySelector('.sign-lines-container .sign-plus')
    ).not.toBeNull();
    expect(signLines(staves[0])[0]).not.toContain('V');
  });

  it('warns once about a line the composition never ends', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    addMeasure(composition, {}, () => [
      note({ sign: 'plus', 'sign-line': 'start' }),
    ]);
    const last = addMeasure(composition, {}, () => [note()]);
    await nextFrame();
    await nextFrame();
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('no sign-line="end"')
      )
    ).toHaveLength(1);
    expect(signLines(last)[0]).toContain('V');
    warn.mockRestore();
  });

  it('draws an arrow over the barline to the next bar’s sign', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const first = addMeasure(composition, {}, () => [
      note({ sign: 'circle', 'sign-arrow': '' }),
    ]);
    const second = addMeasure(composition, {}, () => [note({ sign: 'plus' })]);
    // jsdom lays nothing out: each bar's signs, where a browser has them.
    const boxAt = (left: number) => () => ({
      box: { left, right: left + 6, y: 20, signed: true },
      middleY: 20,
    });
    first.signBoxes = boxAt(20);
    second.signBoxes = boxAt(120);
    await nextFrame();

    expect(first.shadowRoot.querySelector('.sign-arrow')).toBeNull();
    expect(
      composition.shadowRoot!.querySelector('.connectors-overlay .sign-arrow')
    ).not.toBeNull();
  });
});

describe(`${MUSIC_COMPOSITION} harmonic series over a barline`, () => {
  const note = (attributes: Record<string, string> = {}): Element => {
    const element = document.createElement(MUSIC_NOTE);
    element.setAttribute('note', 'E');
    element.setAttribute('octave', '5');
    element.setAttribute('duration', 'whole');
    for (const [attribute, value] of Object.entries(attributes)) {
      element.setAttribute(attribute, value);
    }
    return element;
  };
  const placeOnRows = (staves: any[], rows: number[]) => {
    staves.forEach((staff, index) => {
      staff.parentElement.getBoundingClientRect = () =>
        ({ top: rows[index] * 100 } as DOMRect);
    });
  };
  const seriesLines = (staff: any) =>
    Array.from(
      staff.shadowRoot.querySelectorAll(
        '.technique-labels-container .harmonic-series-line'
      )
    ).map((line: any) =>
      Array.from(line.querySelectorAll('path')).map(
        (path: any) => path.getAttribute('d') as string
      )
    );
  const seriesLabels = (staff: any) =>
    Array.from(
      staff.shadowRoot.querySelectorAll(
        '.technique-labels-container .harmonic-series-label'
      )
    ).map((label: any) => label.textContent as string);
  const yOf = (d: string) => Number(d.split(' ')[2]);
  // jsdom lays nothing out: each bar as wide as a browser draws it.
  const widen = (...staves: any[]) => {
    for (const staff of staves) {
      staff.shadowRoot.querySelector(
        '.transcribe-container'
      ).getBoundingClientRect = () => ({
        width: 300,
        left: 0,
        right: 300,
        top: 0,
        bottom: 0,
        height: 0,
      });
    }
  };

  it('carries a line over the barline at one height, hooked only at its stop', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const start = note({ 'harmonic-series': 'Eb' });
    const first = addMeasure(composition, {}, () => [start]);
    const second = addMeasure(composition, {}, () => [
      note({ 'harmonic-series-stop': '' }),
    ]);
    widen(first, second);
    first.setAttribute('key-sig', 'C');
    await nextFrame();
    await nextFrame();

    expect(first.harmonicSeriesContinuations.leaving.has(1)).toBe(true);
    expect(second.harmonicSeriesContinuations.entering.get(1)).toEqual({
      start,
      restate: false,
    });
    const [out] = seriesLines(first);
    const [into] = seriesLines(second);
    expect(out.join(' ')).not.toContain('V');
    expect(into.join(' ')).toContain('V');
    expect(yOf(into[0])).toBeCloseTo(yOf(out[0]), 0);
    expect(seriesLabels(second)).toEqual([]);
  });

  it('restates the label in brackets where the line starts a new system', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const staves = [
      addMeasure(composition, {}, () => [note({ 'harmonic-series': 'Eb' })]),
      addMeasure(composition, {}, () => [note({ 'harmonic-series-stop': '' })]),
    ];
    placeOnRows(staves, [0, 1]);
    widen(...staves);
    staves[0].setAttribute('key-sig', 'C');
    await nextFrame();
    await nextFrame();

    expect(staves[1].harmonicSeriesContinuations.entering.get(1)?.restate).toBe(
      true
    );
    expect(seriesLabels(staves[1])).toEqual(['(E)']);
    expect(seriesLines(staves[0])[0].join(' ')).not.toContain('V');
  });

  it('draws no line for a label the composition never stops', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const first = addMeasure(composition, {}, () => [
      note({ 'harmonic-series': 'I' }),
    ]);
    const second = addMeasure(composition, {}, () => [note()]);
    await nextFrame();
    await nextFrame();
    expect(seriesLabels(first)).toEqual(['I']);
    expect(seriesLines(first)).toEqual([]);
    expect(seriesLines(second)).toEqual([]);
  });

  it('warns once about a stop with nothing open', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    addMeasure(composition, {}, () => [note()]);
    addMeasure(composition, {}, () => [note({ 'harmonic-series-stop': '' })]);
    await nextFrame();
    await nextFrame();
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('harmonic-series-stop closes no')
      )
    ).toHaveLength(1);
    warn.mockRestore();
  });
});

describe(`${MUSIC_COMPOSITION} rhythm line over a barline`, () => {
  const rhythmNote = (attributes: Record<string, string>): Element => {
    const note = document.createElement(MUSIC_NOTE);
    for (const [name, value] of Object.entries(attributes)) {
      note.setAttribute(name, value);
    }
    return note;
  };
  const playedNote = (attributes: Record<string, string> = {}): Element =>
    rhythmNote({ note: 'A', octave: '4', duration: 'whole', ...attributes });
  const line = (notes: Element[]): Element => {
    const element = document.createElement(MUSIC_RHYTHM_LINE);
    element.append(...notes);
    return element;
  };

  it('ties its last note into the next bar’s rhythm line, not the played notes', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const from = rhythmNote({ duration: 'whole', sign: 'plus', tie: 'start' });
    const into = rhythmNote({ duration: 'half', tie: 'end' });
    addMeasure(composition, {}, () => [
      line([from]),
      playedNote({ tie: 'start' }),
    ]);
    addMeasure(composition, {}, () => [
      line([into, rhythmNote({ duration: 'half' })]),
      playedNote({ tie: 'end' }),
    ]);
    await nextFrame();
    const ties = collectConnectorPairs(composition).pairs.filter(
      ({ kind }) => kind === 'tie'
    );
    expect(ties.map(({ start, end }) => [start, end])).toContainEqual([
      from,
      into,
    ]);
    expect(ties).toHaveLength(2);
  });

  it('draws bar 2’s arrows from tied notes to the next sign (R2)', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const staff = addMeasure(
      composition,
      {},
      () => [
        line([
          rhythmNote({ duration: 'sixteenth', tie: 'end' }),
          rhythmNote({
            duration: 'dotted-eighth',
            sign: 'circle',
            tie: 'start',
          }),
          rhythmNote({ duration: 'sixteenth', tie: 'end', 'sign-arrow': '' }),
          rhythmNote({ duration: 'dotted-eighth', sign: 'plus', tie: 'start' }),
          rhythmNote({ duration: 'eighth', tie: 'end', 'sign-arrow': '' }),
          rhythmNote({ duration: 'eighth', sign: 'circle' }),
        ]),
        playedNote({ duration: 'dotted-half' }),
      ],
      { time: '3/4' }
    );
    staff.shadowRoot.querySelector(
      '.transcribe-container'
    ).getBoundingClientRect = () =>
      ({
        width: 500,
        left: 0,
        right: 500,
        top: 0,
        bottom: 0,
        height: 0,
      } as DOMRect);
    staff.setAttribute('key-sig', 'C');
    await nextFrame();
    expect(
      staff.shadowRoot.querySelectorAll('.sign-lines-container .sign-arrow')
    ).toHaveLength(2);
  });

  it('warns about a tie into a bar with no rhythm line', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    addMeasure(composition, {}, () => [
      line([rhythmNote({ duration: 'whole', tie: 'start' })]),
      playedNote(),
    ]);
    addMeasure(composition, {}, () => [playedNote()]);
    await nextFrame();
    await nextFrame();
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('runs into a bar with no rhythm line')
      )
    ).toHaveLength(1);
    warn.mockRestore();
  });
});

describe(`${MUSIC_COMPOSITION} phonemes over a barline`, () => {
  const note = (attributes: Record<string, string>): Element => {
    const element = document.createElement(MUSIC_NOTE);
    element.setAttribute('note', 'E');
    element.setAttribute('octave', '4');
    element.setAttribute('duration', 'whole');
    for (const [attribute, value] of Object.entries(attributes)) {
      element.setAttribute(attribute, value);
    }
    return element;
  };

  it('aims the arrow at the next bar and keeps its bracket open there', async () => {
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    const from = note({ phonemes: 'oo>ah>' });
    const to = note({ phonemes: 'oo' });
    const first = addMeasure(composition, {}, () => [from]);
    const second = addMeasure(composition, {}, () => [to]);
    await nextFrame();

    expect([...first.phonemeContinuations.nextAnchors.keys()]).toEqual([from]);
    expect([...second.phonemeContinuations.continued]).toEqual([to]);
    expect([...first.phonemeContinuations.rows.keys()]).toEqual([1]);
    expect(first.phonemeContinuations.rows.get(1)).toBe(
      second.phonemeContinuations.rows.get(1)
    );
  });

  it('warns once about an arrow out of the last phoneme', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const composition = document.createElement(MUSIC_COMPOSITION);
    document.body.appendChild(composition);
    addMeasure(composition, {}, () => [note({ phonemes: 'oo>' })]);
    addMeasure(composition, {}, () => [note({})]);
    await nextFrame();
    await nextFrame();
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('leads to no phoneme')
      )
    ).toHaveLength(1);
    warn.mockRestore();
  });
});
