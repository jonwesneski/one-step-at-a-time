/**
 * @jest-environment jsdom
 */
import '../chord/index';
import '../staff/index';
import '../tuplet/index';
import type { NoteElementType, NoteLetterOctave } from '../types/elements';
import type {
  ArticulationType,
  DurationType,
  Note,
  Octave,
  TimeSignature,
} from '../types/theory';
import {
  COMMON_ATTRIBUTES,
  MUSIC_CHORD,
  MUSIC_NOTE,
  MUSIC_STAFF,
  MUSIC_VOICE,
  NOTE_EVENTS,
} from '../utils/consts';
import {
  ACCIDENTAL_NOTE_GAP,
  ARPEGGIO_FOOTPRINT_PX,
  ARPEGGIO_VERTICAL_OVERSHOOT_PX,
  FLAG_STEM_STEP_PX,
  GRACE_SCALE,
  SIGN_CROSS_SIZE_PX,
  STAFF_LINE_SPACING,
  STAFF_LINE_THICKNESS_PX,
  TWO_TAILS_LENGTH_PX,
} from '../utils/notationDimensions';
import { SLUR_HEAD_CLEARANCE_PX } from '../utils/svgCreator/graceNotes';
import {
  NOTE_HEAD_RADIUS_PX,
  NOTE_SCALE,
  NOTE_Y_HEAD_OFFSET_STEM_DOWN,
  NOTE_Y_HEAD_OFFSET_STEM_UP,
} from '../utils/svgCreator/note';
import './index';

afterEach(() => {
  document.body.innerHTML = '';
});

describe(MUSIC_NOTE, () => {
  it('renders with default duration and note', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.duration).toBe('quarter');
    expect(noteElement.note).toBe('C');
    expect(noteElement.shadowRoot).not.toBeNull();
    expect(noteElement.shadowRoot?.innerHTML).not.toBe('');
  });
});

describe('diminuendo alias', () => {
  it('normalizes the diminuendo attribute into decrescendo', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.setAttribute('diminuendo', 'start');

    expect(noteElement.getAttribute('decrescendo')).toBe('start');
    expect(noteElement.getAttribute('diminuendo')).toBeNull();
    expect(noteElement.decrescendo).toBe('start');
    expect(noteElement.diminuendo).toBe('start');
  });

  it('sets decrescendo through the diminuendo property setter', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.diminuendo = 'end';

    expect(noteElement.decrescendo).toBe('end');
    expect(noteElement.getAttribute('decrescendo')).toBe('end');
    expect(noteElement.getAttribute('diminuendo')).toBeNull();
  });

  it('clears decrescendo when diminuendo is set to null', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.decrescendo = 'start';
    noteElement.diminuendo = null;

    expect(noteElement.decrescendo).toBeNull();
    expect(noteElement.getAttribute('decrescendo')).toBeNull();
  });
});

describe('articulations', () => {
  it('round-trips the articulation and stress slots between property and attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.articulation = 'marcato-portato';
    noteElement.stress = 'stressed';

    expect(noteElement.getAttribute('articulation')).toBe('marcato-portato');
    expect(noteElement.getAttribute('stress')).toBe('stressed');
    expect(noteElement.articulation).toBe('marcato-portato');
    expect(noteElement.stress).toBe('stressed');
  });

  it('ignores unrecognized articulation values, including illegal combinations', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    // Illegal combos are simply not values of the union → parsed as null.
    noteElement.setAttribute('articulation', 'fermata-staccato');
    expect(noteElement.articulation).toBeNull();

    noteElement.setAttribute('articulation', 'staccato-staccatissimo');
    expect(noteElement.articulation).toBeNull();

    noteElement.setAttribute('stress', 'loud');
    expect(noteElement.stress).toBeNull();
  });

  it('clears the articulation slot when set to null', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.articulation = 'staccato';
    noteElement.articulation = null;

    expect(noteElement.articulation).toBeNull();
    expect(noteElement.getAttribute('articulation')).toBeNull();
  });

  it('renders the decomposed glyphs for a combined value inside the note SVG', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    // accent-portato = standard accent + (tenuto + staccato).
    noteElement.setAttribute('articulation', 'accent-portato');
    document.body.appendChild(noteElement);

    const marks = noteElement.shadowRoot?.querySelector('.articulations');
    expect(marks).not.toBeNull();
    expect(marks?.querySelector('.staccato')).not.toBeNull();
    expect(marks?.querySelector('.tenuto')).not.toBeNull();
    expect(marks?.querySelector('.accent')).not.toBeNull();
  });

  it('places the fermata opposite the stem, outermost of the marks', () => {
    // Stem-up note: marks go below the head. Fermata sits below, further out
    // than the accent.
    const stemUpNote = document.createElement(MUSIC_NOTE) as NoteElementType;
    stemUpNote.stemUp = true;
    stemUpNote.setAttribute('articulation', 'accent-fermata');
    document.body.appendChild(stemUpNote);

    const fermata = stemUpNote.shadowRoot?.querySelector('.fermata');
    const accent = stemUpNote.shadowRoot?.querySelector('.accent');
    const head = stemUpNote.shadowRoot?.querySelector('.head');
    expect(fermata).not.toBeNull();
    expect(accent).not.toBeNull();

    const fermataDotY = Number(
      fermata?.querySelector('circle')?.getAttribute('cy')
    );
    const headY = Number(head?.getAttribute('cy'));
    // Middle vertex of the accent chevron ("x1,y1 x2,y2 x3,y3") is its center y.
    const accentPoints = accent?.getAttribute('points') ?? '';
    const accentY = Number(accentPoints.split(' ')[1]?.split(',')[1]);
    // Below the head (larger y), and further from it than the accent chevron.
    expect(fermataDotY).toBeGreaterThan(headY);
    expect(fermataDotY).toBeGreaterThan(accentY);
  });

  it('places the fermata above a stem-down note', () => {
    const stemDownNote = document.createElement(MUSIC_NOTE) as NoteElementType;
    stemDownNote.stemUp = false;
    stemDownNote.setAttribute('articulation', 'fermata');
    document.body.appendChild(stemDownNote);

    const fermataDotY = Number(
      stemDownNote.shadowRoot
        ?.querySelector('.fermata')
        ?.querySelector('circle')
        ?.getAttribute('cy')
    );
    const headY = Number(
      stemDownNote.shadowRoot?.querySelector('.head')?.getAttribute('cy')
    );
    expect(fermataDotY).toBeLessThan(headY);
  });

  it('renders no articulation group when no marks are set', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.shadowRoot?.querySelector('.articulations')).toBeNull();
  });

  it('places marks on the side opposite the stem', () => {
    // Stem-up note (default standalone): marks sit below the notehead (larger y).
    const stemUpNote = document.createElement(MUSIC_NOTE) as NoteElementType;
    stemUpNote.stemUp = true;
    stemUpNote.setAttribute('articulation', 'staccato');
    document.body.appendChild(stemUpNote);
    const upDot = stemUpNote.shadowRoot?.querySelector('.staccato');
    const upHead = stemUpNote.shadowRoot?.querySelector('.head');

    const stemDownNote = document.createElement(MUSIC_NOTE) as NoteElementType;
    stemDownNote.stemUp = false;
    stemDownNote.setAttribute('articulation', 'staccato');
    document.body.appendChild(stemDownNote);
    const downDot = stemDownNote.shadowRoot?.querySelector('.staccato');
    const downHead = stemDownNote.shadowRoot?.querySelector('.head');

    const upDotY = Number(upDot?.getAttribute('cy'));
    const upHeadY = Number(upHead?.getAttribute('cy'));
    const downDotY = Number(downDot?.getAttribute('cy'));
    const downHeadY = Number(downHead?.getAttribute('cy'));

    // Below the head when stem is up, above it when stem is down.
    expect(upDotY).toBeGreaterThan(upHeadY);
    expect(downDotY).toBeLessThan(downHeadY);
  });
});

describe('grace notes', () => {
  it('round-trips the grace attributes between property and attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.grace = ['F#', 'G'];
    noteElement.graceOctave = [4, 4];
    noteElement.graceType = 'appoggiatura';
    noteElement.graceDuration = 'sixteenth';
    noteElement.graceSlur = 'none';

    expect(noteElement.getAttribute('grace')).toBe('F#,G');
    expect(noteElement.grace).toEqual(['F#', 'G']);
    expect(noteElement.getAttribute('grace-octave')).toBe('4,4');
    expect(noteElement.graceOctave).toEqual([4, 4]);
    expect(noteElement.graceType).toBe('appoggiatura');
    expect(noteElement.graceDuration).toBe('sixteenth');
    expect(noteElement.graceSlur).toBe('none');
  });

  it('accepts the comma-separated string form on the grace list setters', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.grace = 'F#,G';
    noteElement.graceOctave = '4,,5';
    noteElement.graceArticulation = ',staccato';

    expect(noteElement.getAttribute('grace')).toBe('F#,G');
    expect(noteElement.grace).toEqual([
      'F#' satisfies Note,
      'G' satisfies Note,
    ]);
    expect(noteElement.graceOctave).toEqual([
      4 satisfies Octave,
      null,
      5 satisfies Octave,
    ]);
    expect(noteElement.graceArticulation).toEqual([
      null,
      'staccato' satisfies ArticulationType,
    ]);
  });

  it('clears the grace list attributes when set to an empty string', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('grace', 'C');
    document.body.appendChild(noteElement);

    noteElement.grace = '';
    expect(noteElement.hasAttribute('grace')).toBe(false);
    expect(noteElement.grace).toBeNull();
  });

  it('rejects an invalid grace string set via the property (no attribute written)', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.grace = 'H,I';
    expect(noteElement.hasAttribute('grace')).toBe(false);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('defaults grace-type to acciaccatura and grace-slur to auto', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.graceType).toBe('acciaccatura');
    expect(noteElement.graceSlur).toBe('auto');
    expect(noteElement.graceDuration).toBeNull();
    expect(noteElement.graceOctave).toBeNull();

    noteElement.setAttribute('grace-type', 'not-a-real-type');
    expect(noteElement.graceType).toBe('acciaccatura');
  });

  it('accepts grace-type="trill" as a plain unslashed leading grace note', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.setAttribute('grace-type', 'trill');
    expect(noteElement.graceType).toBe('trill');
  });

  it('rejects the whole grace list when any note token is invalid', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    for (const invalid of ['G4', 'H', 'F#4', 'G,H']) {
      noteElement.setAttribute('grace', invalid);
      expect(noteElement.grace).toBeNull();
    }
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('falls back to the main note octave for missing or invalid grace-octave slots', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'C' satisfies Note);
    noteElement.setAttribute('octave', '5');
    noteElement.setAttribute('grace', 'B');
    document.body.appendChild(noteElement);

    // grace-octave omitted entirely → getter returns null.
    expect(noteElement.graceOctave).toBeNull();

    // Invalid single token → null slot, not a rejection.
    noteElement.setAttribute('grace-octave', 'x');
    expect(noteElement.graceOctave).toEqual([null]);

    // Out of range → null slot.
    noteElement.setAttribute('grace-octave', '9');
    expect(noteElement.graceOctave).toEqual([null]);
  });

  it('re-renders grace notes on attribute change when used standalone', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'C' satisfies Note);
    noteElement.setAttribute('octave', '5');
    document.body.appendChild(noteElement);
    expect(noteElement.shadowRoot?.querySelector('.grace-notes')).toBeNull();

    // With no parent staff to catch the NOTE_Y_CHANGE event, the element
    // must render itself directly or this update would never appear.
    noteElement.setAttribute('grace', 'B');
    noteElement.setAttribute('grace-octave', '4');

    const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
    expect(graceGroup).not.toBeNull();
    expect(graceGroup?.querySelectorAll('.grace-head')).toHaveLength(1);
  });

  it('renders grace notes when the string form is set via the property (React path)', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'C' satisfies Note);
    noteElement.setAttribute('octave', '5');
    document.body.appendChild(noteElement);

    noteElement.grace = 'B,A';
    noteElement.graceOctave = '4,4';

    const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
    expect(graceGroup).not.toBeNull();
    expect(graceGroup?.querySelectorAll('.grace-head')).toHaveLength(2);
  });

  it('renders a single grace note as a small flagged note with a slash and slur', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'C' satisfies Note);
    noteElement.setAttribute('octave', '5');
    noteElement.setAttribute('grace', 'B');
    noteElement.setAttribute('grace-octave', '4');
    document.body.appendChild(noteElement);

    const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
    expect(graceGroup).not.toBeNull();
    expect(graceGroup?.querySelectorAll('.grace-head')).toHaveLength(1);
    expect(graceGroup?.querySelector('.flag')).not.toBeNull();
    expect(graceGroup?.querySelector('.grace-slash')).not.toBeNull();
    expect(graceGroup?.querySelector('.grace-slur')).not.toBeNull();
    expect(graceGroup?.querySelectorAll('.grace-beam')).toHaveLength(0);
  });

  it('renders the same layout when grace-octave is omitted and defaults to the main octave', () => {
    const explicit = document.createElement(MUSIC_NOTE) as NoteElementType;
    explicit.setAttribute('note', 'C' satisfies Note);
    explicit.setAttribute('octave', '5');
    explicit.setAttribute('grace', 'B');
    explicit.setAttribute('grace-octave', '5');
    document.body.appendChild(explicit);

    const defaulted = document.createElement(MUSIC_NOTE) as NoteElementType;
    defaulted.setAttribute('note', 'C' satisfies Note);
    defaulted.setAttribute('octave', '5');
    defaulted.setAttribute('grace', 'B');
    document.body.appendChild(defaulted);

    const headTransform = (element: NoteElementType): string | null =>
      element.shadowRoot
        ?.querySelector('.grace-notes .grace-note')
        ?.getAttribute('transform') ?? null;

    expect(headTransform(defaulted)).toBe(headTransform(explicit));
  });

  it('renders no slash for an appoggiatura and no slur when grace-slur is none', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('grace', 'B');
    noteElement.setAttribute('grace-octave', '4');
    noteElement.setAttribute('grace-type', 'appoggiatura');
    noteElement.setAttribute('grace-slur', 'none');
    document.body.appendChild(noteElement);

    const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
    expect(graceGroup).not.toBeNull();
    expect(graceGroup?.querySelector('.grace-slash')).toBeNull();
    expect(graceGroup?.querySelector('.grace-slur')).toBeNull();
  });

  it('renders a grace group as beamed stemless heads with two beams and no flags', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'C' satisfies Note);
    noteElement.setAttribute('octave', '5');
    noteElement.setAttribute('grace', 'G,A,B');
    noteElement.setAttribute('grace-octave', '4,4,4');
    document.body.appendChild(noteElement);

    const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
    expect(graceGroup?.querySelectorAll('.grace-head')).toHaveLength(3);
    expect(graceGroup?.querySelectorAll('.grace-stem')).toHaveLength(3);
    expect(graceGroup?.querySelectorAll('.grace-beam')).toHaveLength(2);
    expect(graceGroup?.querySelector('.flag')).toBeNull();
    expect(graceGroup?.querySelector('.grace-slash')).not.toBeNull();
  });

  it('controls flag count on a single grace via grace-duration', () => {
    const sixteenth = document.createElement(MUSIC_NOTE) as NoteElementType;
    sixteenth.setAttribute('grace', 'B');
    sixteenth.setAttribute('grace-octave', '4');
    sixteenth.setAttribute('grace-duration', 'sixteenth');
    document.body.appendChild(sixteenth);
    // A sixteenth flag is the base path plus one <use> copy.
    expect(
      sixteenth.shadowRoot?.querySelectorAll('.grace-notes .flag use')
    ).toHaveLength(1);

    const quarter = document.createElement(MUSIC_NOTE) as NoteElementType;
    quarter.setAttribute('grace', 'B');
    quarter.setAttribute('grace-octave', '4');
    quarter.setAttribute('grace-duration', 'quarter');
    document.body.appendChild(quarter);
    expect(quarter.shadowRoot?.querySelector('.grace-notes .flag')).toBeNull();
    expect(
      quarter.shadowRoot?.querySelector('.grace-notes .stem')
    ).not.toBeNull();
  });

  it('keeps the single-grace slash anchored near the stem tip regardless of flag count', () => {
    const slashY = (duration: 'eighth' | 'sixteenth' | 'thirtysecond') => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('grace', 'B');
      noteElement.setAttribute('grace-octave', '4');
      noteElement.setAttribute('grace-duration', duration);
      document.body.appendChild(noteElement);
      const slash = noteElement.shadowRoot?.querySelector('.grace-slash');
      expect(slash).not.toBeNull();
      const y1 = Number(slash?.getAttribute('y1'));
      const y2 = Number(slash?.getAttribute('y2'));
      const graceNote = noteElement.shadowRoot?.querySelector('.grace-note');
      const [, translateY, scale] =
        /translate\(\S+ (\S+)\) scale\((\S+)\)/.exec(
          graceNote?.getAttribute('transform') ?? ''
        ) ?? [];
      const stemTipY =
        Number(translateY) +
        Number(scale) *
          NOTE_SCALE *
          Number(graceNote?.querySelector('.stem')?.getAttribute('y1'));
      return (y1 + y2) / 2 - stemTipY;
    };

    const eighthY = slashY('eighth');
    const sixteenthY = slashY('sixteenth');
    const thirtysecondY = slashY('thirtysecond');
    expect(sixteenthY).toBeCloseTo(eighthY, 5);
    expect(thirtysecondY).toBeCloseTo(eighthY, 5);
  });

  it('controls beam count on a grace group via grace-duration', () => {
    const thirtysecond = document.createElement(MUSIC_NOTE) as NoteElementType;
    thirtysecond.setAttribute('grace', 'G,A');
    thirtysecond.setAttribute('grace-octave', '4,4');
    thirtysecond.setAttribute('grace-duration', 'thirtysecond');
    document.body.appendChild(thirtysecond);
    expect(
      thirtysecond.shadowRoot?.querySelectorAll('.grace-notes .grace-beam')
    ).toHaveLength(3);

    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
    const quarter = document.createElement(MUSIC_NOTE) as NoteElementType;
    quarter.setAttribute('grace', 'G,A');
    quarter.setAttribute('grace-octave', '4,4');
    quarter.setAttribute('grace-duration', 'quarter');
    document.body.appendChild(quarter);
    expect(
      quarter.shadowRoot?.querySelectorAll('.grace-notes .grace-beam')
    ).toHaveLength(2);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('keeps grace heads out of pitch-drag hit testing', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('grace', 'G,A');
    noteElement.setAttribute('grace-octave', '4,4');
    document.body.appendChild(noteElement);

    const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
    expect(graceGroup?.querySelector('.head-hit-zone')).toBeNull();
    expect(graceGroup?.querySelector('.head')).toBeNull();
  });

  it('renders a scaled accidental for a grace pitch with a suffix', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('grace', 'F#');
    noteElement.setAttribute('grace-octave', '4');
    document.body.appendChild(noteElement);

    expect(
      noteElement.shadowRoot?.querySelector('.grace-notes .grace-accidental')
    ).not.toBeNull();
  });

  it('arcs the slur above the heads when the main note shows an accidental', () => {
    const withAccidental = document.createElement(
      MUSIC_NOTE
    ) as NoteElementType;
    withAccidental.setAttribute('note', 'C#' satisfies Note);
    withAccidental.setAttribute('octave', '5');
    withAccidental.setAttribute('grace', 'B');
    withAccidental.setAttribute('grace-octave', '4');
    document.body.appendChild(withAccidental);

    const plain = document.createElement(MUSIC_NOTE) as NoteElementType;
    plain.setAttribute('note', 'C' satisfies Note);
    plain.setAttribute('octave', '5');
    plain.setAttribute('grace', 'B');
    plain.setAttribute('grace-octave', '4');
    document.body.appendChild(plain);

    // Path shape: M x y Q mx my ex ey — the control point y sits on the
    // bulge side of the endpoints.
    const controlPointY = (element: NoteElementType): number[] => {
      const d =
        element.shadowRoot
          ?.querySelector('.grace-slur path')
          ?.getAttribute('d') ?? '';
      const numbers = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      return numbers; // [x, y, mx, my, ex, ey]
    };

    const above = controlPointY(withAccidental);
    expect(above[3]).toBeLessThan(Math.min(above[1], above[5]));

    const below = controlPointY(plain);
    expect(below[3]).toBeGreaterThan(Math.max(below[1], below[5]));
  });

  it('lands the slur over the main head, past its accidental, without growing its gap to the head', () => {
    const endPoint = (element: NoteElementType): number[] => {
      const d =
        element.shadowRoot
          ?.querySelector('.grace-slur path')
          ?.getAttribute('d') ?? '';
      const [, , , , endX, endY] = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      return [endX, endY];
    };
    const headCenter = (element: NoteElementType): number[] => {
      const head = element.shadowRoot?.querySelector('.head');
      const cx = Number(head?.getAttribute('cx'));
      const cy = Number(head?.getAttribute('cy'));
      return [cx * NOTE_SCALE, cy * NOTE_SCALE];
    };

    const withAccidental = document.createElement(
      MUSIC_NOTE
    ) as NoteElementType;
    withAccidental.setAttribute('note', 'C#' satisfies Note);
    withAccidental.setAttribute('octave', '5');
    withAccidental.setAttribute('grace', 'B');
    withAccidental.setAttribute('grace-octave', '4');
    document.body.appendChild(withAccidental);

    const plain = document.createElement(MUSIC_NOTE) as NoteElementType;
    plain.setAttribute('note', 'C' satisfies Note);
    plain.setAttribute('octave', '5');
    plain.setAttribute('grace', 'B');
    plain.setAttribute('grace-octave', '4');
    document.body.appendChild(plain);

    const [endXWithAccidental, endYWithAccidental] = endPoint(withAccidental);
    const [mainHeadCenterX, mainHeadCenterY] = headCenter(withAccidental);
    expect(endXWithAccidental).toBeGreaterThan(-ACCIDENTAL_NOTE_GAP);
    expect(endXWithAccidental).toBeCloseTo(mainHeadCenterX, 5);

    // An ordinary accidental this close to the grace note needs no lift.
    const [, endYPlain] = endPoint(plain);
    const [, mainHeadCenterYPlain] = headCenter(plain);
    const gapWithAccidental = Math.abs(mainHeadCenterY - endYWithAccidental);
    const gapPlain = Math.abs(mainHeadCenterYPlain - endYPlain);
    expect(gapWithAccidental).toBeCloseTo(gapPlain, 5);
  });

  it("lifts the slur's end over a quarter-tone arrow and puts it back without one", () => {
    const element = document.createElement(MUSIC_NOTE) as NoteElementType;
    element.setAttribute('note', 'Bb' satisfies Note);
    element.setAttribute('octave', '4');
    element.setAttribute('grace', 'G');
    element.setAttribute('grace-octave', '4');
    element.setAttribute('grace-type', 'acciaccatura');
    document.body.appendChild(element);
    const slur = () =>
      element.shadowRoot?.querySelector('.grace-slur path')?.getAttribute('d');
    const endY = () => Number(slur()?.split(' ').at(-1));

    const plain = slur();
    const plainEndY = endY();
    element.setAttribute('quarter-tone', 'up');
    expect(endY()).toBeLessThan(plainEndY);
    element.removeAttribute('quarter-tone');
    expect(slur()).toBe(plain);
  });

  it('dips a slur below an inner grace note with a down-arrow', () => {
    const element = document.createElement(MUSIC_NOTE) as NoteElementType;
    element.setAttribute('note', 'B' satisfies Note);
    element.setAttribute('octave', '4');
    element.setAttribute('grace', 'F,G,A');
    element.setAttribute('grace-octave', '4,4,4');
    document.body.appendChild(element);
    const controlY = () => {
      const d =
        element.shadowRoot
          ?.querySelector('.grace-slur path')
          ?.getAttribute('d') ?? '';
      return Number(d.match(/-?\d+(\.\d+)?/g)?.[3]);
    };

    const plain = controlY();
    element.setAttribute('grace-quarter-tone', ',down');
    expect(controlY()).toBeGreaterThan(plain);
  });

  it('anchors the grace-side slur start at the stem/beam tip (not the notehead) when clearing a main accidental', () => {
    const graceHeadY = (element: NoteElementType): number => {
      const transform =
        element.shadowRoot
          ?.querySelector('.grace-note')
          ?.getAttribute('transform') ?? '';
      const [, y] = transform.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      return y;
    };
    const slurStartY = (element: NoteElementType): number => {
      const d =
        element.shadowRoot
          ?.querySelector('.grace-slur path')
          ?.getAttribute('d') ?? '';
      const [, y] = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      return y;
    };
    const firstBeamTopY = (element: NoteElementType): number => {
      const points =
        element.shadowRoot
          ?.querySelector('.grace-beam')
          ?.getAttribute('points') ?? '';
      const [, y] = points.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      return y;
    };

    const withAccidental = document.createElement(
      MUSIC_NOTE
    ) as NoteElementType;
    withAccidental.setAttribute('note', 'C#' satisfies Note);
    withAccidental.setAttribute('octave', '5');
    withAccidental.setAttribute('grace', 'G,A,B');
    withAccidental.setAttribute('grace-octave', '4,4,4');
    document.body.appendChild(withAccidental);

    const plain = document.createElement(MUSIC_NOTE) as NoteElementType;
    plain.setAttribute('note', 'C' satisfies Note);
    plain.setAttribute('octave', '5');
    plain.setAttribute('grace', 'G,A,B');
    plain.setAttribute('grace-octave', '4,4,4');
    document.body.appendChild(plain);

    // With an accidental shown, the slur must start near the beam tip — well
    // above (numerically less than) the grace notehead — rather than near
    // the notehead itself.
    expect(slurStartY(withAccidental)).toBeLessThan(graceHeadY(withAccidental));
    expect(
      Math.abs(slurStartY(withAccidental) - firstBeamTopY(withAccidental))
    ).toBeLessThan(
      Math.abs(slurStartY(withAccidental) - graceHeadY(withAccidental))
    );

    // Without an accidental, the default notehead-to-notehead rule still
    // applies: the slur start stays close to (below) the notehead, not the
    // beam tip.
    expect(slurStartY(plain)).toBeGreaterThan(graceHeadY(plain));
  });

  it("clears the beam's highest point on an ascending grace group, not just the first note's beam Y", () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'C#' satisfies Note);
    noteElement.setAttribute('octave', '5');
    // Ascending group (C4 -> D4): the first note's beam Y is the beam's
    // lowest point, not its highest — the slur must clear the highest point
    // (near the last note), not just the first.
    noteElement.setAttribute('grace', 'C,D');
    noteElement.setAttribute('grace-octave', '4,4');
    document.body.appendChild(noteElement);

    const stemTopYs = Array.from(
      noteElement.shadowRoot?.querySelectorAll('.grace-stem') ?? []
    ).map((stem) => Number(stem.getAttribute('y1')));
    const highestBeamY = Math.min(...stemTopYs);

    const d =
      noteElement.shadowRoot
        ?.querySelector('.grace-slur path')
        ?.getAttribute('d') ?? '';
    const [, startY] = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];

    expect(startY).toBeLessThan(highestBeamY);
  });

  it('anchors the slur clear of the grace stem and main stem', () => {
    // Path shape: M x y Q mx my ex ey
    const pathPoints = (element: NoteElementType): number[] => {
      const d =
        element.shadowRoot
          ?.querySelector('.grace-slur path')
          ?.getAttribute('d') ?? '';
      return d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []; // [x, y, mx, my, ex, ey]
    };
    const graceHeadX = (element: NoteElementType): number => {
      const transform =
        element.shadowRoot
          ?.querySelector('.grace-note')
          ?.getAttribute('transform') ?? '';
      const [x] = transform.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      return x;
    };

    const stemUpMain = document.createElement(MUSIC_NOTE) as NoteElementType;
    stemUpMain.setAttribute('note', 'C' satisfies Note);
    stemUpMain.setAttribute('octave', '5');
    stemUpMain.setAttribute('grace', 'B');
    stemUpMain.setAttribute('grace-octave', '4');
    document.body.appendChild(stemUpMain);

    const [startX] = pathPoints(stemUpMain);
    expect(startX).toBeGreaterThan(graceHeadX(stemUpMain));

    // The end anchor must clear the main notehead's own horizontal radius,
    // not just a flat pixel gap — otherwise a diagonally-approaching curve
    // still visually touches the (wider-than-tall) notehead ellipse.
    const headCxAttr = Number(
      stemUpMain.shadowRoot?.querySelector('.head')?.getAttribute('cx')
    );
    const mainHeadCenterXPx = headCxAttr * NOTE_SCALE;
    const stemUpEndX = pathPoints(stemUpMain).at(-2) as number;
    expect(mainHeadCenterXPx - stemUpEndX).toBeGreaterThanOrEqual(
      NOTE_HEAD_RADIUS_PX + SLUR_HEAD_CLEARANCE_PX
    );

    // A stem-down main note's stem is out of the way of a slur that arrives
    // above, over its accidental.
    const stemDownNoAccidental = document.createElement(
      MUSIC_NOTE
    ) as NoteElementType;
    stemDownNoAccidental.setAttribute('note', 'C' satisfies Note);
    stemDownNoAccidental.setAttribute('octave', '5');
    stemDownNoAccidental.setAttribute('grace', 'B');
    stemDownNoAccidental.setAttribute('grace-octave', '4');
    document.body.appendChild(stemDownNoAccidental);
    stemDownNoAccidental.stemUp = false;

    const stemDownWithAccidental = document.createElement(
      MUSIC_NOTE
    ) as NoteElementType;
    stemDownWithAccidental.setAttribute('note', 'C' satisfies Note);
    stemDownWithAccidental.setAttribute('octave', '5');
    stemDownWithAccidental.setAttribute('grace', 'B');
    stemDownWithAccidental.setAttribute('grace-octave', '4');
    document.body.appendChild(stemDownWithAccidental);
    stemDownWithAccidental.stemUp = false;
    stemDownWithAccidental.showAccidental = 'natural';

    const stemDownEnd = pathPoints(stemDownNoAccidental).at(-2) as number;
    const [accidentalEndX, accidentalEndY] = pathPoints(
      stemDownWithAccidental
    ).slice(-2);
    const stemDownHead =
      stemDownWithAccidental.shadowRoot?.querySelector('.head');
    expect(
      Number(
        stemDownNoAccidental.shadowRoot
          ?.querySelector('.head')
          ?.getAttribute('cx')
      ) *
        NOTE_SCALE -
        stemDownEnd
    ).toBeGreaterThan(NOTE_HEAD_RADIUS_PX);
    expect(accidentalEndX).toBeCloseTo(
      Number(stemDownHead?.getAttribute('cx')) * NOTE_SCALE,
      5
    );
    expect(accidentalEndY).toBeLessThan(
      Number(stemDownHead?.getAttribute('cy')) * NOTE_SCALE
    );
  });

  describe('descending grace group (stem-tip slur anchoring)', () => {
    // Reconstructs the true rendered center of an SVG element bearing a
    // local (cx, cy) by composing every ancestor translate+scale transform
    // up to (not including) `root` — a generic transform-chain walk, not a
    // reimplementation of any layout formula, so it stays honest as a check
    // against buildGraceSlur's own math (rotate is ignored: rotating about
    // a point never moves that point).
    const parseTranslate = (transform: string): [number, number] => {
      const match = transform.match(
        /translate\(\s*(-?[\d.]+)[ ,]\s*(-?[\d.]+)\s*\)/
      );
      return match ? [Number(match[1]), Number(match[2])] : [0, 0];
    };
    const parseScale = (transform: string): number => {
      const match = transform.match(/scale\(\s*(-?[\d.]+)/);
      return match ? Number(match[1]) : 1;
    };
    const trueCenter = (
      element: Element,
      root: Element,
      localX: number,
      localY: number
    ): [number, number] => {
      let x = localX;
      let y = localY;
      let node: Element | null = element;
      while (node !== null && node !== root) {
        const transform = node.getAttribute('transform');
        if (transform !== null) {
          const scale = parseScale(transform);
          const [translateX, translateY] = parseTranslate(transform);
          x = translateX + scale * x;
          y = translateY + scale * y;
        }
        node = node.parentElement;
      }
      return [x, y];
    };
    const slurPathD = (element: NoteElementType): string =>
      element.shadowRoot
        ?.querySelector('.grace-slur path')
        ?.getAttribute('d') ?? '';

    it('arcs the slur above every grace head when the group descends in pitch, stem-up main note', () => {
      // grace="F,E" before main note G4: the group descends, and the slur
      // must stay above every head, not just the two endpoints.
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'G' satisfies Note);
      noteElement.setAttribute('octave', '4');
      noteElement.setAttribute('grace', 'F,E');
      noteElement.setAttribute('grace-octave', '4,4');
      document.body.appendChild(noteElement);

      const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
      const heads = Array.from(
        graceGroup?.querySelectorAll('.grace-head') ?? []
      );
      const d = slurPathD(noteElement);
      const [, , , controlY] = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];

      for (const head of heads) {
        const cx = Number(head.getAttribute('cx'));
        const cy = Number(head.getAttribute('cy'));
        const [, y] = trueCenter(head, graceGroup as Element, cx, cy);
        expect(controlY).toBeLessThan(y - SLUR_HEAD_CLEARANCE_PX);
      }
    });

    it('keeps the slur below the heads when the grace group ascends in pitch (no change from default)', () => {
      // grace="A,B" before main note C5: pitch trends upward (A lower than
      // B) — confirms the descending-only rule doesn't affect this case.
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('grace', 'A,B');
      noteElement.setAttribute('grace-octave', '4,4');
      document.body.appendChild(noteElement);

      const d = slurPathD(noteElement);
      const points = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      expect(points[3]).toBeGreaterThan(Math.max(points[1], points[5]));
    });

    it('anchors both ends of the descending-group slur at stem tips, not noteheads', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'G' satisfies Note);
      noteElement.setAttribute('octave', '4');
      noteElement.setAttribute('grace', 'F,E');
      noteElement.setAttribute('grace-octave', '4,4');
      document.body.appendChild(noteElement);

      const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
      const firstHead = graceGroup?.querySelector('.grace-head');
      const mainHead = noteElement.shadowRoot?.querySelector('.head');
      if (firstHead === null || firstHead === undefined) {
        throw new Error('expected a first grace head');
      }
      const firstHeadCx = Number(firstHead.getAttribute('cx'));
      const firstHeadCy = Number(firstHead.getAttribute('cy'));
      const [, firstHeadY] = trueCenter(
        firstHead,
        graceGroup as Element,
        firstHeadCx,
        firstHeadCy
      );
      const mainHeadY = Number(mainHead?.getAttribute('cy')) * NOTE_SCALE;

      const d = slurPathD(noteElement);
      const [, fromY, , , , toY] = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];

      // Both endpoints sit well above (smaller Y than) their own note's
      // head center — a notehead-anchored slur would sit close to the
      // head's own Y instead.
      expect(fromY).toBeLessThan(firstHeadY - SLUR_HEAD_CLEARANCE_PX);
      expect(toY).toBeLessThan(mainHeadY - SLUR_HEAD_CLEARANCE_PX);
    });
  });

  describe('grace articulation', () => {
    it('round-trips the grace-articulation attribute between property and attribute', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      document.body.appendChild(noteElement);

      noteElement.grace = ['F#', 'G'];
      noteElement.graceArticulation = ['staccato', 'accent'];

      expect(noteElement.getAttribute('grace-articulation')).toBe(
        'staccato,accent'
      );
      expect(noteElement.graceArticulation).toEqual(['staccato', 'accent']);
    });

    it('falls back to no mark for missing or invalid grace-articulation slots, without rejecting the whole list', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('grace', 'A,B,C');
      document.body.appendChild(noteElement);

      // grace-articulation omitted entirely → getter returns null.
      expect(noteElement.graceArticulation).toBeNull();

      // Middle token invalid, trailing token missing → both fall back to
      // null for that position only, the valid first token still parses.
      noteElement.setAttribute('grace-articulation', 'staccato,not-a-mark');
      expect(noteElement.graceArticulation).toEqual(['staccato', null]);
    });

    it('renders a mark on each grace note in a group independently', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('grace', 'A,B');
      noteElement.setAttribute('grace-octave', '4,4');
      noteElement.setAttribute('grace-articulation', 'staccato,accent');
      document.body.appendChild(noteElement);

      const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
      expect(graceGroup?.querySelectorAll('.articulations')).toHaveLength(2);
      expect(graceGroup?.querySelector('.staccato')).not.toBeNull();
      expect(graceGroup?.querySelector('.accent')).not.toBeNull();
    });

    it('renders no mark for a grace note whose slot is null, while its sibling still gets one', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('grace', 'A,B');
      noteElement.setAttribute('grace-octave', '4,4');
      noteElement.setAttribute('grace-articulation', ',accent');
      document.body.appendChild(noteElement);

      const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
      expect(graceGroup?.querySelectorAll('.articulations')).toHaveLength(1);
      expect(graceGroup?.querySelector('.accent')).not.toBeNull();
    });

    it('renders a mark on a single (non-grouped) grace note', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('grace', 'B');
      noteElement.setAttribute('grace-octave', '4');
      noteElement.setAttribute('grace-articulation', 'tenuto');
      document.body.appendChild(noteElement);

      const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
      expect(graceGroup?.querySelector('.articulations')).not.toBeNull();
      expect(graceGroup?.querySelector('.tenuto')).not.toBeNull();
    });

    it('scales the articulation mark with the grace note (GRACE_SCALE transform)', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('grace', 'B');
      noteElement.setAttribute('grace-octave', '4');
      noteElement.setAttribute('grace-articulation', 'staccato');
      document.body.appendChild(noteElement);

      const marksOuterWrapper = noteElement.shadowRoot
        ?.querySelector('.grace-notes .articulations')
        ?.closest('g[transform^="translate("]');
      expect(marksOuterWrapper?.getAttribute('transform')).toContain(
        `scale(${GRACE_SCALE})`
      );
    });

    it('nests the marks in the same two scale levels (GRACE_SCALE, then NOTE_SCALE) as the grace head itself', () => {
      // Grace articulation marks need the head's inner scale(NOTE_SCALE)
      // inside the grace wrapper, or they render ~1/NOTE_SCALE too large.
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('grace', 'B');
      noteElement.setAttribute('grace-octave', '4');
      noteElement.setAttribute('grace-articulation', 'staccato');
      document.body.appendChild(noteElement);

      const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
      const headInnerScale = graceGroup
        ?.querySelector('.grace-head')
        ?.closest('g[transform^="scale("]')
        ?.getAttribute('transform');
      const marksInnerScale = graceGroup
        ?.querySelector('.articulations')
        ?.closest('g[transform^="scale("]')
        ?.getAttribute('transform');

      expect(headInnerScale).not.toBeNull();
      expect(marksInnerScale).toBe(headInnerScale);
      expect(marksInnerScale).toContain(`scale(${NOTE_SCALE}`);
    });

    it('renders no articulation marks when grace-articulation is unset', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('grace', 'A,B');
      noteElement.setAttribute('grace-octave', '4,4');
      document.body.appendChild(noteElement);

      const graceGroup = noteElement.shadowRoot?.querySelector('.grace-notes');
      expect(graceGroup?.querySelector('.articulations')).toBeNull();
    });
  });
});

describe('tie="laissez-vibrer"', () => {
  it('round-trips the value (and the lv alias) plus lv-label', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.tie = 'laissez-vibrer';
    expect(noteElement.getAttribute('tie')).toBe('laissez-vibrer');
    expect(noteElement.tie).toBe('laissez-vibrer');

    noteElement.setAttribute('tie', 'lv');
    expect(noteElement.tie).toBe('laissez-vibrer');

    noteElement.lvLabel = true;
    expect(noteElement.hasAttribute('lv-label')).toBe(true);
    noteElement.lvLabel = false;
    expect(noteElement.hasAttribute('lv-label')).toBe(false);
  });

  it('still accepts start/end and rejects junk', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    noteElement.setAttribute('tie', 'start');
    expect(noteElement.tie).toBe('start');
    noteElement.setAttribute('tie', 'sideways');
    expect(noteElement.tie).toBeNull();
  });
});

describe('arpeggio', () => {
  it('round-trips the arpeggio slot between property and attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.arpeggio = 'up-arrow';
    expect(noteElement.getAttribute('arpeggio')).toBe('up-arrow');
    expect(noteElement.arpeggio).toBe('up-arrow');
  });

  it('ignores unrecognized arpeggio values', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.setAttribute('arpeggio', 'sideways');
    expect(noteElement.arpeggio).toBeNull();
  });

  it('clears the arpeggio slot when set to null', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    noteElement.arpeggio = 'up';
    noteElement.arpeggio = null;

    expect(noteElement.arpeggio).toBeNull();
    expect(noteElement.getAttribute('arpeggio')).toBeNull();
  });

  it('centres a lone note’s sign on its head', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('arpeggio', 'non-arpeggiate');
    document.body.appendChild(noteElement);
    const sign = noteElement.shadowRoot?.querySelector('.arpeggio');
    const head = noteElement.shadowRoot?.querySelector('.head');
    const spanTop = Number(
      /translate\([^ ]+ ([^)]+)\)/.exec(
        sign?.getAttribute('transform') ?? ''
      )?.[1]
    );
    expect(spanTop + ARPEGGIO_VERTICAL_OVERSHOOT_PX).toBeCloseTo(
      Number(head?.getAttribute('cy')) * NOTE_SCALE
    );
  });

  it('renders the wave group only when set', () => {
    const plain = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(plain);
    expect(plain.shadowRoot?.querySelector('.arpeggio')).toBeNull();

    plain.arpeggio = 'up';
    const sign = plain.shadowRoot?.querySelector('.arpeggio');
    expect(sign).not.toBeNull();
    expect(sign?.classList.contains('arpeggio-up')).toBe(true);
    expect(sign?.querySelector('.arpeggio-wave')).not.toBeNull();
    expect(sign?.querySelector('.arpeggio-arrowhead')).toBeNull();
    expect(sign?.querySelector('.arpeggio-bracket')).toBeNull();
  });

  it('draws an arrowhead only for the arrow variants', () => {
    const upArrow = document.createElement(MUSIC_NOTE) as NoteElementType;
    upArrow.setAttribute('arpeggio', 'up-arrow');
    document.body.appendChild(upArrow);
    expect(
      upArrow.shadowRoot?.querySelector('.arpeggio-arrowhead')
    ).not.toBeNull();

    const down = document.createElement(MUSIC_NOTE) as NoteElementType;
    down.setAttribute('arpeggio', 'down');
    document.body.appendChild(down);
    expect(
      down.shadowRoot?.querySelector('.arpeggio-arrowhead')
    ).not.toBeNull();
  });

  it('draws a bracket (no wave, no arrow) for non-arpeggiate', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('arpeggio', 'non-arpeggiate');
    document.body.appendChild(noteElement);

    const sign = noteElement.shadowRoot?.querySelector('.arpeggio');
    expect(sign?.querySelector('.arpeggio-bracket')).not.toBeNull();
    expect(sign?.querySelector('.arpeggio-wave')).toBeNull();
  });
});

describe('arpeggio-hairpin', () => {
  function makeArpeggioNote(
    attrs: Record<string, string> = {}
  ): NoteElementType {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('arpeggio', 'up');
    for (const [key, value] of Object.entries(attrs)) {
      note.setAttribute(key, value);
    }
    document.body.appendChild(note);
    return note;
  }

  it('round-trips arpeggio-hairpin between property and attribute', () => {
    const note = makeArpeggioNote();
    note.arpeggioHairpin = 'crescendo';
    expect(note.getAttribute('arpeggio-hairpin')).toBe('crescendo');
    expect(note.arpeggioHairpin).toBe('crescendo');
  });

  it('normalizes diminuendo to decrescendo', () => {
    const note = makeArpeggioNote({ 'arpeggio-hairpin': 'diminuendo' });
    expect(note.arpeggioHairpin).toBe('decrescendo');
  });

  it('ignores an unrecognized arpeggio-hairpin value', () => {
    const note = makeArpeggioNote({ 'arpeggio-hairpin': 'swell' });
    expect(note.arpeggioHairpin).toBeNull();
  });

  it('round-trips the from/to dynamic letters', () => {
    const note = makeArpeggioNote({
      'arpeggio-hairpin': 'crescendo',
      'arpeggio-hairpin-from': 'p',
      'arpeggio-hairpin-to': 'f',
    });
    expect(note.arpeggioHairpinFrom).toBe('p');
    expect(note.arpeggioHairpinTo).toBe('f');
  });

  it('renders the wedge and both dynamic letters element-local', () => {
    const note = makeArpeggioNote({
      'arpeggio-hairpin': 'crescendo',
      'arpeggio-hairpin-from': 'p',
      'arpeggio-hairpin-to': 'f',
    });
    const wedge = note.shadowRoot?.querySelector('.arpeggio-hairpin');
    expect(wedge).not.toBeNull();
    expect(wedge?.querySelectorAll('path')).toHaveLength(2);
    expect(note.shadowRoot?.querySelectorAll('.dynamic-marking')).toHaveLength(
      2
    );
  });

  it('does not render the wedge without a rolled arpeggio', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation();
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(note);
    note.setAttribute('arpeggio-hairpin', 'crescendo');
    expect(note.shadowRoot?.querySelector('.arpeggio-hairpin')).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('does not render the wedge for non-arpeggiate', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation();
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('arpeggio', 'non-arpeggiate');
    document.body.appendChild(note);
    note.setAttribute('arpeggio-hairpin', 'crescendo');
    expect(note.shadowRoot?.querySelector('.arpeggio-hairpin')).toBeNull();
    warn.mockRestore();
  });

  it('flips the wedge point end between crescendo and diminuendo', () => {
    const cresc = makeArpeggioNote({ 'arpeggio-hairpin': 'crescendo' });
    const dim = makeArpeggioNote({ 'arpeggio-hairpin': 'diminuendo' });

    const pointY = (note: NoteElementType): number => {
      const d =
        note.shadowRoot
          ?.querySelector('.arpeggio-hairpin path')
          ?.getAttribute('d') ?? '';
      // "M <x> <pointY> L <x> <openY>"
      return Number(d.split(/\s+/)[2]);
    };
    // Upward roll: crescendo narrows at the bottom (larger Y), diminuendo at
    // the top (smaller Y).
    expect(pointY(cresc)).toBeGreaterThan(pointY(dim));
  });
});

const TREBLE_STAFF_Y: Record<string, number> = {
  C6: 10,
  B5: 15,
  A5: 20,
  G5: 25,
  F5: 30,
  E5: 35,
  D5: 40,
  C5: 45,
  B4: 50,
  A4: 55,
  G4: 60,
  F4: 65,
  E4: 70,
  D4: 75,
  C4: 80,
};

const MIDDLE_STAFF_Y = 50;
const STAFF_Y_PADDING = 8;

function expectedNoteTop(value: NoteLetterOctave): string {
  const staffY = TREBLE_STAFF_Y[value];
  const stemUp = staffY > MIDDLE_STAFF_Y;
  const yHeadOffset = stemUp
    ? NOTE_Y_HEAD_OFFSET_STEM_UP
    : NOTE_Y_HEAD_OFFSET_STEM_DOWN;
  return `${STAFF_Y_PADDING + staffY - yHeadOffset}px`;
}

function makeStaff(): Element {
  const staff = document.createElement(MUSIC_STAFF) as any;
  staff.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'C');
  staff.setAttribute(COMMON_ATTRIBUTES.MODE, 'major');
  staff.setAttribute(COMMON_ATTRIBUTES.TIME, '4/4');
  document.body.appendChild(staff);
  return staff;
}

function renderNote(
  staff: Element,
  value: Note,
  octave: Octave,
  duration: DurationType = 'quarter'
): HTMLElement {
  const note = document.createElement(MUSIC_NOTE) as NoteElementType;
  note.setAttribute('duration', duration);
  note.setAttribute('note', value);
  note.setAttribute('octave', `${octave}`);
  staff.appendChild(note);
  const slot = (staff as any).shadowRoot.querySelector('slot');
  slot.assignedElements = () => [note];
  slot.dispatchEvent(new Event('slotchange'));
  return note;
}

describe('trill', () => {
  it('round-trips trill / trill-stop as boolean presence attributes', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.trill).toBe(false);
    noteElement.trill = true;
    expect(noteElement.getAttribute('trill')).toBe('');
    expect(noteElement.trill).toBe(true);
    noteElement.trill = false;
    expect(noteElement.getAttribute('trill')).toBeNull();

    noteElement.trillStop = true;
    expect(noteElement.getAttribute('trill-stop')).toBe('');
    expect(noteElement.trillStop).toBe(true);
  });

  it('round-trips trill-line and defaults to "auto"', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.trillLine).toBe('auto');
    noteElement.trillLine = 'none';
    expect(noteElement.getAttribute('trill-line')).toBe('none');
    expect(noteElement.trillLine).toBe('none');
  });

  it('ignores an unrecognized trill-line value, falling back to "auto"', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('trill-line', 'sometimes');
    document.body.appendChild(noteElement);

    expect(noteElement.trillLine).toBe('auto');
  });

  it('round-trips trill-accidental and rejects unknown values', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.trillAccidental).toBeNull();
    noteElement.trillAccidental = 'natural';
    expect(noteElement.getAttribute('trill-accidental')).toBe('natural');
    expect(noteElement.trillAccidental).toBe('natural');

    noteElement.setAttribute('trill-accidental', 'nope');
    expect(noteElement.trillAccidental).toBeNull();

    noteElement.trillAccidental = 'sharp';
    noteElement.trillAccidental = null;
    expect(noteElement.getAttribute('trill-accidental')).toBeNull();
  });

  it('round-trips trill-note', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.trillNote).toBeNull();
    noteElement.trillNote = 'F#';
    expect(noteElement.getAttribute('trill-note')).toBe('F#');
    expect(noteElement.trillNote).toBe('F#');

    noteElement.trillNote = null;
    expect(noteElement.getAttribute('trill-note')).toBeNull();
  });

  it('warns when trill-note and trill-accidental are both set', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.trillAccidental = 'natural';
    document.body.appendChild(noteElement);

    noteElement.trillNote = 'G';
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('trill-accidental is ignored')
    );

    consoleSpy.mockClear();
    const other = document.createElement(MUSIC_NOTE) as NoteElementType;
    other.trillNote = 'G';
    document.body.appendChild(other);

    other.trillAccidental = 'natural';
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('trill-accidental is ignored')
    );

    consoleSpy.mockRestore();
  });

  it('round-trips resolvedTrillPitch as an internal (non-attribute) property', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.resolvedTrillPitch).toBeNull();
    noteElement.resolvedTrillPitch = {
      letter: 'D',
      accidental: 'sharp',
      written: false,
      octave: null,
    };
    expect(noteElement.resolvedTrillPitch).toEqual({
      letter: 'D',
      accidental: 'sharp',
      written: false,
      octave: null,
    });
    expect(noteElement.hasAttribute('resolved-trill-pitch')).toBe(false);
  });

  it('round-trips trill-finish and trill-finish-octave', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.trillFinish).toBeNull();
    noteElement.trillFinish = ['F#', 'G'];
    noteElement.trillFinishOctave = [4, 4];

    expect(noteElement.getAttribute('trill-finish')).toBe('F#,G');
    expect(noteElement.trillFinish).toEqual(['F#', 'G']);
    expect(noteElement.getAttribute('trill-finish-octave')).toBe('4,4');
    expect(noteElement.trillFinishOctave).toEqual([4, 4]);

    noteElement.trillFinish = '';
    expect(noteElement.hasAttribute('trill-finish')).toBe(false);
    expect(noteElement.trillFinish).toBeNull();
  });

  it('defaults trill-finish-slur to to-main and rejects an invalid value', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.trillFinishSlur).toBe('to-main');

    noteElement.trillFinishSlur = 'to-next';
    expect(noteElement.trillFinishSlur).toBe('to-next');

    noteElement.setAttribute('trill-finish-slur', 'not-a-real-value');
    expect(noteElement.trillFinishSlur).toBe('to-main');
  });

  it('round-trips resolvedTrillFinishAccidentals as an internal (non-attribute) property', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.resolvedTrillFinishAccidentals).toBeNull();
    noteElement.resolvedTrillFinishAccidentals = ['sharp', null];
    expect(noteElement.resolvedTrillFinishAccidentals).toEqual(['sharp', null]);
    expect(noteElement.hasAttribute('resolved-trill-finish-accidentals')).toBe(
      false
    );
  });

  // Trills are staff-only, deliberately: the wavy line needs sibling elements
  // in the same staff to span into, so a sign with no possible line is not
  // drawn either — see staffNotationBase.test.ts for in-staff sign
  // rendering coverage.
  it('renders no sign on a standalone note, even when trill is set', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.trill = true;
    document.body.appendChild(noteElement);
    expect(noteElement.shadowRoot?.querySelector('.trill-sign')).toBeNull();
  });

  describe('trill-finish (grace notes after the main note)', () => {
    it('renders a single finishing note with a to-main slur by default', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('trill-finish', 'D');
      noteElement.setAttribute('trill-finish-octave', '5');
      document.body.appendChild(noteElement);

      const group = noteElement.shadowRoot?.querySelector(
        '.trill-finish-notes'
      );
      expect(group).not.toBeNull();
      expect(group?.querySelectorAll('.trill-written-head')).toHaveLength(0);
      expect(group?.querySelectorAll('.grace-head')).toHaveLength(1);
      expect(group?.querySelector('.grace-slash')).toBeNull();
      expect(group?.querySelector('.trill-finish-slur')).not.toBeNull();
    });

    it('renders a finishing group as beamed stemless heads', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('trill-finish', 'D,C');
      document.body.appendChild(noteElement);

      const group = noteElement.shadowRoot?.querySelector(
        '.trill-finish-notes'
      );
      expect(group?.querySelectorAll('.grace-head')).toHaveLength(2);
      expect(group?.querySelectorAll('.grace-beam').length).toBeGreaterThan(0);
    });

    it('draws no slur when trill-finish-slur is none', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('trill-finish', 'D');
      noteElement.setAttribute('trill-finish-slur', 'none');
      document.body.appendChild(noteElement);

      const group = noteElement.shadowRoot?.querySelector(
        '.trill-finish-notes'
      );
      expect(group?.querySelector('.trill-finish-slur')).toBeNull();
    });

    it('draws no local slur when trill-finish-slur is to-next (the ancestor staff draws that half)', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.setAttribute('trill-finish', 'D');
      noteElement.setAttribute('trill-finish-slur', 'to-next');
      document.body.appendChild(noteElement);

      const group = noteElement.shadowRoot?.querySelector(
        '.trill-finish-notes'
      );
      expect(group?.querySelector('.trill-finish-slur')).toBeNull();
    });

    it('renders trill-finish independently of the trill attribute', () => {
      const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
      noteElement.setAttribute('note', 'C' satisfies Note);
      noteElement.setAttribute('octave', '5');
      noteElement.trill = true;
      noteElement.setAttribute('trill-finish', 'D');
      document.body.appendChild(noteElement);

      expect(
        noteElement.shadowRoot?.querySelector('.trill-finish-notes')
      ).not.toBeNull();
    });
  });
});

describe('octave shift', () => {
  it('round-trips octave-shift and rejects unknown values', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.octaveShift).toBeNull();
    noteElement.octaveShift = '8va';
    expect(noteElement.getAttribute('octave-shift')).toBe('8va');
    expect(noteElement.octaveShift).toBe('8va');

    noteElement.setAttribute('octave-shift', 'nope');
    expect(noteElement.octaveShift).toBeNull();

    noteElement.octaveShift = '15mb';
    noteElement.octaveShift = null;
    expect(noteElement.getAttribute('octave-shift')).toBeNull();
  });

  it('round-trips octave-stop as a boolean presence attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.octaveStop).toBe(false);
    noteElement.octaveStop = true;
    expect(noteElement.getAttribute('octave-stop')).toBe('');
    expect(noteElement.octaveStop).toBe(true);
    noteElement.octaveStop = false;
    expect(noteElement.getAttribute('octave-stop')).toBeNull();
  });

  it('round-trips octave-mode and rejects unknown values', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.octaveMode).toBeNull();
    noteElement.octaveMode = 'col';
    expect(noteElement.getAttribute('octave-mode')).toBe('col');
    expect(noteElement.octaveMode).toBe('col');

    noteElement.setAttribute('octave-mode', 'nope');
    expect(noteElement.octaveMode).toBeNull();

    noteElement.octaveMode = 'sign';
    noteElement.octaveMode = null;
    expect(noteElement.getAttribute('octave-mode')).toBeNull();
  });

  it('round-trips loco as a boolean presence attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.loco).toBe(false);
    noteElement.loco = true;
    expect(noteElement.getAttribute('loco')).toBe('');
    expect(noteElement.loco).toBe(true);
    noteElement.loco = false;
    expect(noteElement.getAttribute('loco')).toBeNull();
  });
});

describe('beam group', () => {
  it('round-trips beam-group as a plain string attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.beamGroup).toBeNull();
    noteElement.beamGroup = 'rh-lh-1';
    expect(noteElement.getAttribute('beam-group')).toBe('rh-lh-1');
    expect(noteElement.beamGroup).toBe('rh-lh-1');

    noteElement.beamGroup = null;
    expect(noteElement.getAttribute('beam-group')).toBeNull();
  });

  it('dispatches BEAM_GROUP_ATTRIBUTE_CHANGE without re-rendering the note locally', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    const handler = jest.fn();
    noteElement.addEventListener(
      NOTE_EVENTS.BEAM_GROUP_ATTRIBUTE_CHANGE,
      handler
    );

    noteElement.beamGroup = 'rh-lh-1';

    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe('shared stem', () => {
  it('round-trips shared-stem-for as a plain string attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.sharedStemFor).toBeNull();
    noteElement.sharedStemFor = 'bass-c3';
    expect(noteElement.getAttribute('shared-stem-for')).toBe('bass-c3');
    expect(noteElement.sharedStemFor).toBe('bass-c3');

    noteElement.sharedStemFor = null;
    expect(noteElement.getAttribute('shared-stem-for')).toBeNull();
  });

  it('dispatches SHARED_STEM_ATTRIBUTE_CHANGE without re-rendering the note locally', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    const handler = jest.fn();
    noteElement.addEventListener(
      NOTE_EVENTS.SHARED_STEM_ATTRIBUTE_CHANGE,
      handler
    );

    noteElement.sharedStemFor = 'bass-c3';

    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe('slur group', () => {
  it('round-trips slur-group as a plain string attribute', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.slurGroup).toBeNull();
    noteElement.slurGroup = 'phrase1';
    expect(noteElement.getAttribute('slur-group')).toBe('phrase1');
    expect(noteElement.slurGroup).toBe('phrase1');

    noteElement.slurGroup = null;
    expect(noteElement.getAttribute('slur-group')).toBeNull();
  });

  it('dispatches CONNECTOR_ATTRIBUTE_CHANGE without re-rendering the note locally', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    const handler = jest.fn();
    noteElement.addEventListener(
      NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE,
      handler
    );

    noteElement.slurGroup = 'phrase1';

    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe('slur-style', () => {
  it('round-trips, defaulting to solid and ignoring a value that doesn’t parse with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('slur', 'start');
    document.body.appendChild(noteElement);

    expect(noteElement.slurStyle).toBe('solid');
    noteElement.slurStyle = 'dotted';
    expect(noteElement.getAttribute('slur-style')).toBe('dotted');
    noteElement.setAttribute('slur-style', 'wavy');
    expect(noteElement.slurStyle).toBe('solid');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('slur-style="wavy"')
    );
    noteElement.slurStyle = 'solid';
    expect(noteElement.hasAttribute('slur-style')).toBe(false);
    warn.mockRestore();
  });

  it('dispatches CONNECTOR_ATTRIBUTE_CHANGE', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    const handler = jest.fn();
    noteElement.addEventListener(
      NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE,
      handler
    );

    noteElement.slurStyle = 'dotted';

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('warns once connected when a dotted style sits on a note that starts no slur', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('slur-style', 'dotted');
    expect(warn).not.toHaveBeenCalled();

    document.body.appendChild(noteElement);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('starts no slur')
    );

    warn.mockClear();
    noteElement.setAttribute('slur', 'start');
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe('bend', () => {
  it('round-trips, ignoring values that don’t parse with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.bend).toBeNull();
    expect(noteElement.bendTo).toBeNull();
    noteElement.bend = 'down';
    noteElement.bendTo = 'Bb';
    noteElement.bendToQuarterTone = 'down';
    expect(noteElement.getAttribute('bend')).toBe('down');
    expect(noteElement.getAttribute('bend-to')).toBe('Bb');
    expect(noteElement.getAttribute('bend-to-quarter-tone')).toBe('down');

    for (const [name, value] of [
      ['bend', 'sideways'],
      ['bend-to', 'H'],
      ['bend-to-quarter-tone', 'sharp'],
    ]) {
      noteElement.setAttribute(name, value);
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining(`${name}="${value}"`)
      );
    }
    expect(noteElement.bend).toBeNull();
    expect(noteElement.bendTo).toBeNull();
    expect(noteElement.bendToQuarterTone).toBeNull();

    noteElement.bend = null;
    noteElement.bendTo = null;
    noteElement.bendToQuarterTone = null;
    expect(noteElement.attributes).toHaveLength(0);
    warn.mockRestore();
  });

  it('draws a contour standalone, warning about bad pitches and a bend beside it', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'A');
    noteElement.setAttribute('bend', 'down');
    noteElement.bendContour = 'G5,H4,B4';
    expect(noteElement.getAttribute('bend-contour')).toBe('G5,H4,B4');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"H4"'));
    document.body.appendChild(noteElement);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('bend="down" is ignored beside bend-contour')
    );
    const contour = noteElement.shadowRoot!.querySelector('.bend-contour');
    expect(contour?.getAttribute('d')).toMatch(/^M [^C]+ C [^C]+ C [^C]+$/);
    warn.mockRestore();
  });

  it('warns once connected about a target that lies the other way', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('note', 'C');
    noteElement.setAttribute('bend', 'down');
    noteElement.setAttribute('bend-to', 'D');
    expect(warn).not.toHaveBeenCalled();
    document.body.appendChild(noteElement);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('disagrees'));
    warn.mockRestore();
  });

  it('draws its own line and target standalone, and no line beside a glissando', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('bend-to', 'D');
    document.body.appendChild(noteElement);
    const drawn = (selector: string) =>
      noteElement.shadowRoot!.querySelectorAll(selector).length;
    expect(drawn('.bend-line')).toBe(1);
    expect(drawn('.bend-target-note')).toBe(1);

    noteElement.setAttribute('glissando', 'start');
    noteElement.setAttribute('bend', 'up');
    expect(drawn('.bend-line')).toBe(0);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('glissando="start"')
    );
    warn.mockRestore();
  });

  it('draws nothing on a triangle', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('notehead', 'triangle-up');
    noteElement.setAttribute('bend', 'down');
    document.body.appendChild(noteElement);
    expect(noteElement.shadowRoot!.querySelector('.bend-line')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('triangle'));
    warn.mockRestore();
  });

  it('leaves the line to its staff, which it re-lays out', () => {
    const staff = document.createElement(MUSIC_STAFF);
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    staff.appendChild(noteElement);
    document.body.appendChild(staff);
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
    noteElement.bend = 'wave';
    noteElement.bendTo = 'E';
    noteElement.bendToQuarterTone = 'up';
    expect(handler).toHaveBeenCalledTimes(3);
    expect(noteElement.shadowRoot!.querySelector('.bend')).toBeNull();
  });
});

describe('glissando-label', () => {
  it('round-trips, and warns about one with no text', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    expect(noteElement.glissandoLabel).toBeNull();
    noteElement.glissandoLabel = 'bend down|¼-tone';
    expect(noteElement.getAttribute('glissando-label')).toBe(
      'bend down|¼-tone'
    );
    expect(warn).not.toHaveBeenCalled();
    noteElement.setAttribute('glissando-label', ' | ');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('glissando-label is empty')
    );
    expect(
      noteElement.shadowRoot!.querySelector('.glissando-label')
    ).toBeNull();
    noteElement.glissandoLabel = null;
    expect(noteElement.hasAttribute('glissando-label')).toBe(false);
    warn.mockRestore();
  });

  it('draws both labels standalone, its own above the tremolo label', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('tremolo', 'unmeasured');
    noteElement.setAttribute('tremolo-label', 'flz');
    noteElement.setAttribute('glissando-label', 'lip');
    document.body.appendChild(noteElement);
    const y = (selector: string) =>
      Number(
        noteElement.shadowRoot!.querySelector(selector)?.getAttribute('y')
      );
    expect(y('.glissando-label')).toBeLessThan(y('.tremolo-label'));
  });

  it('leaves the label to its staff, which it re-lays out', () => {
    const staff = document.createElement(MUSIC_STAFF);
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    staff.appendChild(noteElement);
    document.body.appendChild(staff);
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
    noteElement.glissandoLabel = 'lip';
    expect(handler).toHaveBeenCalledTimes(1);
    expect(
      noteElement.shadowRoot!.querySelector('.glissando-label')
    ).toBeNull();
  });
});

describe('breath-mark', () => {
  it('round-trips, ignoring a value that doesn’t parse with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.breathMark).toBeNull();
    noteElement.breathMark = 'tick';
    expect(noteElement.getAttribute('breath-mark')).toBe('tick');
    noteElement.setAttribute('breath-mark', 'gasp');
    expect(noteElement.breathMark).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('breath-mark="gasp"')
    );
    noteElement.breathMark = null;
    expect(noteElement.hasAttribute('breath-mark')).toBe(false);
    warn.mockRestore();
  });

  it('draws its own mark standalone, right of the head', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('breath-mark', 'comma');
    document.body.appendChild(noteElement);
    const marks = noteElement.shadowRoot!.querySelectorAll('.breath-mark');
    expect(marks).toHaveLength(1);
    expect(marks[0].classList.contains('breath-mark-comma')).toBe(true);
  });

  it('leaves the mark to its staff', () => {
    const staff = document.createElement(MUSIC_STAFF);
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('breath-mark', 'tick');
    staff.appendChild(noteElement);
    document.body.appendChild(staff);
    expect(noteElement.shadowRoot!.querySelector('.breath-mark')).toBeNull();
  });

  it('re-lays out its staff when it changes', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    const staff = document.createElement(MUSIC_STAFF);
    staff.appendChild(noteElement);
    document.body.appendChild(staff);
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);

    noteElement.breathMark = 'tick';

    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe('swell', () => {
  it('round-trips and re-lays out its staff', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    const staff = document.createElement(MUSIC_STAFF);
    staff.appendChild(noteElement);
    document.body.appendChild(staff);
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);

    expect(noteElement.swell).toBeNull();
    noteElement.swell = true;
    expect(noteElement.getAttribute('swell')).toBe('');
    expect(noteElement.swell).toBe('both');
    expect(handler).toHaveBeenCalledTimes(1);
    noteElement.swell = 'crescendo';
    expect(noteElement.swell).toBe('crescendo');
    noteElement.swell = false;
    expect(noteElement.hasAttribute('swell')).toBe(false);
  });

  it('reads an unknown shape as none, with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('swell', 'louder');
    expect(noteElement.swell).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/swell="louder"/));
    warn.mockRestore();
  });

  it('round-trips dynamic-end and re-lays out its staff', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    const staff = document.createElement(MUSIC_STAFF);
    staff.appendChild(noteElement);
    document.body.appendChild(staff);
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);

    expect(noteElement.dynamicEnd).toBeNull();
    noteElement.dynamicEnd = 'f';
    expect(noteElement.getAttribute('dynamic-end')).toBe('f');
    expect(handler).toHaveBeenCalledTimes(1);
    noteElement.dynamicEnd = null;
    expect(noteElement.hasAttribute('dynamic-end')).toBe(false);
  });
});

describe('phonemes', () => {
  it('round-trips, warns about an empty part and draws them standalone', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    noteElement.phonemes = 'oo,,ah';
    expect(noteElement.getAttribute('phonemes')).toBe('oo,,ah');
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/empty part/));
    expect(
      Array.from(
        noteElement.shadowRoot!.querySelectorAll('.phoneme'),
        (text) => text.textContent
      )
    ).toEqual(['oo', 'ah']);
    noteElement.phonemes = null;
    expect(noteElement.shadowRoot!.querySelector('.phoneme')).toBeNull();
    warn.mockRestore();
  });

  it('re-lays out its staff', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    const staff = document.createElement(MUSIC_STAFF);
    staff.appendChild(noteElement);
    document.body.appendChild(staff);
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
    noteElement.phonemes = 'i';
    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe('size', () => {
  it("takes its voice's size unless it has its own", () => {
    const voice = document.createElement(MUSIC_VOICE);
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    voice.appendChild(noteElement);
    document.body.appendChild(voice);
    expect(noteElement.size).toBe('normal');
    voice.setAttribute('size', 'cue');
    expect(noteElement.size).toBe('cue');
    noteElement.size = 'normal';
    expect(noteElement.size).toBe('normal');
  });

  it("warns on a chord's own note", () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const chord = document.createElement(MUSIC_CHORD);
    const tone = document.createElement(MUSIC_NOTE);
    tone.setAttribute('size', 'cue');
    chord.appendChild(tone);
    document.body.appendChild(chord);
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/set it on the chord/)
    );
    warn.mockRestore();
  });
});

describe('tie', () => {
  it('reads continue, the middle of a tie chain', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('tie', 'continue');
    expect(noteElement.tie).toBe('continue');
  });
});

describe('stem direction', () => {
  it('round-trips stem-direction, rejecting an invalid value', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);

    expect(noteElement.stemDirection).toBeNull();
    noteElement.stemDirection = 'up';
    expect(noteElement.getAttribute('stem-direction')).toBe('up');
    expect(noteElement.stemDirection).toBe('up');

    noteElement.setAttribute('stem-direction', 'sideways');
    expect(noteElement.stemDirection).toBeNull();

    noteElement.stemDirection = null;
    expect(noteElement.getAttribute('stem-direction')).toBeNull();
  });

  it('dispatches NOTE_Y_CHANGE (the same full-relayout event note/octave changes use)', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);

    noteElement.stemDirection = 'down';

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('overrides the pitch-driven stem direction when set on a real staff', () => {
    const staff = makeStaff();
    // C4 (staffY=80 > 50) is pitch-driven stemUp=true by default.
    const note = renderNote(staff, 'C', 4) as any;
    expect(note.stemUp).toBe(true);

    note.setAttribute('stem-direction', 'down');

    expect(note.stemUp).toBe(false);
  });
});

describe('unison part', () => {
  it('draws no head or hit zone when another voice draws the shared head, but keeps the stem', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('duration', 'quarter');
    document.body.appendChild(noteElement);
    expect(noteElement.shadowRoot?.querySelector('.head')).not.toBeNull();

    noteElement.unisonPart = { omitsHead: true };

    expect(noteElement.shadowRoot?.querySelector('.head')).toBeNull();
    expect(noteElement.shadowRoot?.querySelector('.head-hit-zone')).toBeNull();
    expect(noteElement.shadowRoot?.querySelector('.stem')).not.toBeNull();
  });

  it('draws its head again once the unison part is cleared', () => {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(noteElement);
    noteElement.unisonPart = { omitsHead: true };

    noteElement.unisonPart = null;

    expect(noteElement.shadowRoot?.querySelector('.head')).not.toBeNull();
  });
});

describe('tremolo', () => {
  function stemLengthPx(note: HTMLElement): number {
    const stem = note.shadowRoot!.querySelector('.stem')!;
    return (
      Math.abs(
        Number(stem.getAttribute('y2')) - Number(stem.getAttribute('y1'))
      ) * NOTE_SCALE
    );
  }

  function standaloneNote(duration: DurationType, tremolo?: string) {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    noteElement.setAttribute('duration', duration);
    if (tremolo !== undefined) {
      noteElement.setAttribute('tremolo', tremolo);
    }
    document.body.appendChild(noteElement);
    return noteElement;
  }

  it('round-trips stroke counts and unmeasured, ignoring anything else with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = standaloneNote('quarter');
    expect(noteElement.tremolo).toBeNull();

    noteElement.tremolo = 3;
    expect(noteElement.getAttribute('tremolo')).toBe('3');
    expect(noteElement.tremolo).toBe(3);

    noteElement.tremolo = 'unmeasured';
    expect(noteElement.tremolo).toBe('unmeasured');

    noteElement.setAttribute('tremolo', '7');
    expect(noteElement.tremolo).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('tremolo="7"'));

    noteElement.tremolo = null;
    expect(noteElement.hasAttribute('tremolo')).toBe(false);
    warn.mockRestore();
  });

  it('draws one stroke per count through the stem', () => {
    const noteElement = standaloneNote('quarter', '2');
    expect(
      noteElement.shadowRoot!.querySelectorAll('.tremolo-stroke')
    ).toHaveLength(2);
  });

  it('draws unmeasured as three beams’ worth, counting the tail', () => {
    const noteElement = standaloneNote('eighth', 'unmeasured');
    expect(
      noteElement.shadowRoot!.querySelectorAll('.tremolo-stroke')
    ).toHaveLength(2);
  });

  it('lengthens a standalone stem to carry three strokes', () => {
    const plain = standaloneNote('quarter');
    const tremolo = standaloneNote('quarter', '3');
    expect(stemLengthPx(tremolo)).toBeGreaterThan(stemLengthPx(plain));
  });

  it('puts a semibreve’s strokes beside its head, with no stem', () => {
    const noteElement = standaloneNote('whole', '3');
    expect(noteElement.shadowRoot!.querySelector('.stem')).toBeNull();
    expect(
      noteElement.shadowRoot!.querySelectorAll('.tremolo-stroke')
    ).toHaveLength(3);
  });

  it('warns when the strokes and tails pass a 128th', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    standaloneNote('sixtyfourth', '2');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('128th'));
    warn.mockRestore();
  });

  it('dispatches NOTE_Y_CHANGE so the staff re-sizes the stem', () => {
    const noteElement = standaloneNote('quarter');
    const handler = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);

    noteElement.tremolo = 2;

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('lengthens the stem on a staff and redraws the strokes when the value changes', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'G', 5) as unknown as NoteElementType;
    expect(note.stemExtension).toBe(0);

    note.setAttribute('tremolo', '3');

    expect(note.stemExtension).toBeGreaterThan(0);
    expect(note.shadowRoot!.querySelectorAll('.tremolo-stroke')).toHaveLength(
      3
    );

    note.removeAttribute('tremolo');

    expect(note.stemExtension).toBe(0);
    expect(note.shadowRoot!.querySelector('.tremolo-stroke')).toBeNull();
  });
});

describe('tremolo numeral, label and repeated articulation', () => {
  function standalone(attributes: Record<string, string>): NoteElementType {
    const noteElement = document.createElement(MUSIC_NOTE) as NoteElementType;
    for (const [name, value] of Object.entries(attributes)) {
      noteElement.setAttribute(name, value);
    }
    document.body.appendChild(noteElement);
    return noteElement;
  }

  const stemEnds = (noteElement: HTMLElement) => {
    const stem = noteElement.shadowRoot!.querySelector('.stem')!;
    return [
      Number(stem.getAttribute('y1')) * NOTE_SCALE,
      Number(stem.getAttribute('y2')) * NOTE_SCALE,
    ];
  };

  it('round-trips its attributes, ignoring values that don’t parse with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = standalone({});
    expect(noteElement.tremoloTuplet).toBeNull();
    expect(noteElement.tremoloLabel).toBeNull();
    expect(noteElement.articulationRepeat).toBe(false);
    expect(noteElement.tieStyle).toBe('solid');

    noteElement.tremoloTuplet = 6;
    noteElement.tremoloLabel = 'non-trem';
    noteElement.articulationRepeat = true;
    noteElement.tieStyle = 'dotted';
    expect(noteElement.getAttribute('tremolo-tuplet')).toBe('6');
    expect(noteElement.getAttribute('tremolo-label')).toBe('non-trem');
    expect(noteElement.hasAttribute('articulation-repeat')).toBe(true);
    expect(noteElement.getAttribute('tie-style')).toBe('dotted');

    noteElement.setAttribute('tremolo-tuplet', '1');
    expect(noteElement.tremoloTuplet).toBeNull();
    noteElement.setAttribute('tremolo-tuplet', '9'.repeat(309));
    expect(noteElement.tremoloTuplet).toBeNull();
    noteElement.setAttribute('tremolo-tuplet', '9007199254740993');
    expect(noteElement.tremoloTuplet).toBeNull();
    noteElement.setAttribute('tremolo-label', 'tremolando');
    expect(noteElement.tremoloLabel).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('tremolo-tuplet="1"')
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('tremolo-label="tremolando"')
    );

    noteElement.tieStyle = 'solid';
    expect(noteElement.hasAttribute('tie-style')).toBe(false);
    warn.mockRestore();
  });

  it('draws the numeral beyond an up-stem’s tip', () => {
    const noteElement = standalone({ tremolo: '1', 'tremolo-tuplet': '3' });
    const numeral = noteElement.shadowRoot!.querySelector('.tremolo-numeral')!;
    expect(numeral.textContent).toBe('3');
    expect(Number(numeral.getAttribute('y'))).toBeLessThan(
      Math.min(...stemEnds(noteElement))
    );
  });

  it('draws the numeral beyond a down-stem’s tip', () => {
    const noteElement = standalone({ tremolo: '1', 'tremolo-tuplet': '3' });
    noteElement.stemUp = false;
    const numeral = noteElement.shadowRoot!.querySelector('.tremolo-numeral')!;
    expect(Number(numeral.getAttribute('y'))).toBeGreaterThan(
      Math.max(...stemEnds(noteElement))
    );
  });

  it('draws no numeral without a stroke count, and says so once connected', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = standalone({ 'tremolo-tuplet': '3' });
    expect(
      noteElement.shadowRoot!.querySelector('.tremolo-numeral')
    ).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('needs a tremolo stroke count')
    );
    warn.mockRestore();
  });

  it('draws a standalone label above the note’s ink', () => {
    const noteElement = standalone({
      tremolo: '3',
      'tremolo-label': 'trem',
    });
    const label = noteElement.shadowRoot!.querySelector('.tremolo-label')!;
    expect(label.textContent).toBe('trem.');
    expect(Number(label.getAttribute('y'))).toBeLessThan(
      Math.min(...stemEnds(noteElement))
    );
  });

  it('draws every flutter-tongue and ordinary label', () => {
    const texts = {
      flz: 'flz.',
      flt: 'flt.',
      frull: 'frull.',
      ord: 'ord.',
      nat: 'nat.',
      norm: 'norm.',
    } as const;
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    for (const [label, text] of Object.entries(texts)) {
      const noteElement = standalone({ 'tremolo-label': label });
      expect(noteElement.tremoloLabel).toBe(label);
      expect(
        noteElement.shadowRoot!.querySelector('.tremolo-label')?.textContent
      ).toBe(text);
    }
    warn.mockRestore();
  });

  it('draws valve trem. upright, warning without a tremolo', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = standalone({
      tremolo: 'unmeasured',
      'tremolo-label': 'valve-trem',
    });
    const label = noteElement.shadowRoot!.querySelector('.tremolo-label')!;
    expect(label.textContent).toBe('valve trem.');
    expect(label.getAttribute('font-style')).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    standalone({ 'tremolo-label': 'valve-trem' });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('tremolo-label="valve-trem" labels a tremolo')
    );
    warn.mockRestore();
  });

  it('lists every label when one doesn’t parse', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    standalone({ 'tremolo-label': 'flutter' });
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/tremolo-label="flutter".*"flz".*"norm"/)
    );
    warn.mockRestore();
  });

  it('warns about a flutter label with no tremolo, and ord. on a tremolo', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    standalone({ 'tremolo-label': 'flz' });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('single-note tremolo')
    );
    warn.mockClear();
    standalone({ tremolo: 'unmeasured', 'tremolo-label': 'flz' });
    expect(warn).not.toHaveBeenCalled();
    standalone({ tremolo: 'unmeasured', 'tremolo-label': 'ord' });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('remove the tremolo')
    );
    warn.mockRestore();
  });

  it('repeats the articulation once per repetition', () => {
    const noteElement = standalone({
      tremolo: '2',
      articulation: 'staccato',
      'articulation-repeat': '',
    });
    expect(noteElement.shadowRoot!.querySelectorAll('.staccato')).toHaveLength(
      4
    );
  });

  it('draws the articulation once, with a warning, when the row is too long to write out', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const noteElement = standalone({
      tremolo: '1',
      'tremolo-tuplet': '1000',
      articulation: 'staccato',
      'articulation-repeat': '',
    });
    expect(noteElement.shadowRoot!.querySelectorAll('.staccato')).toHaveLength(
      1
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('1000 repetitions')
    );
    warn.mockRestore();
  });

  it('dispatches NOTE_Y_CHANGE for a numeral or label and a connector change for a tie style', () => {
    const noteElement = standalone({});
    const relayout = jest.fn();
    const connectors = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, relayout);
    noteElement.addEventListener(
      NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE,
      connectors
    );

    noteElement.tremoloTuplet = 3;
    noteElement.tremoloLabel = 'trem';
    noteElement.articulationRepeat = true;
    noteElement.tieStyle = 'dotted';

    expect(relayout).toHaveBeenCalledTimes(3);
    expect(connectors).toHaveBeenCalledTimes(1);
  });

  it('re-lays out once when marked as a dotted tie’s end across a barline', () => {
    const noteElement = standalone({});
    const relayout = jest.fn();
    noteElement.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, relayout);

    noteElement.dottedTieAcrossBarline = true;
    noteElement.dottedTieAcrossBarline = true;

    expect(noteElement.dottedTieAcrossBarline).toBe(true);
    expect(relayout).toHaveBeenCalledTimes(1);
  });
});

describe('staff integration', () => {
  it('repositions Y and preserves X when note attribute changes', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'E', 4);
    const initialLeft = note.style.left;

    note.setAttribute('note', 'G' satisfies Note);
    note.setAttribute('octave', `${4 satisfies Octave}`);

    expect(note.style.top).toBe(expectedNoteTop('G4'));
    expect(note.style.left).toBe(initialLeft);
  });

  it('repositions Y and preserves X when octave attribute changes', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'E', 4);
    const initialLeft = note.style.left;

    note.setAttribute('octave', `${5 satisfies Octave}`);

    expect(note.style.top).toBe(expectedNoteTop('E5'));
    expect(note.style.left).toBe(initialLeft);
  });

  it('flips stem direction when note moves across the middle of the staff', () => {
    const staff = makeStaff();
    // C4 (staffY=80 > 50) → stemUp=true
    const note = renderNote(staff, 'C', 4) as any;
    expect(note.stemUp).toBe(true);

    // C5 (staffY=45 ≤ 50) → stemUp=false
    note.setAttribute('note', 'C' satisfies Note);
    note.setAttribute('octave', `${5 satisfies Octave}`);

    expect(note.stemUp).toBe(false);
  });

  it('keeps noFlags=false on a single eighth note after note changes (flag is drawn)', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'E', 4, 'eighth') as any;
    expect(note.noFlags).toBe(false);

    note.setAttribute('note', 'G' satisfies Note);
    note.setAttribute('octave', `${4 satisfies Octave}`);

    expect(note.noFlags).toBe(false);
  });

  it('keeps noFlags=true on beamed eighth notes after note changes', () => {
    const staff = makeStaff();
    const note1 = document.createElement(MUSIC_NOTE) as any;
    note1.setAttribute('duration', 'eighth' satisfies DurationType);
    note1.setAttribute('note', 'E' satisfies Note);
    note1.setAttribute('octave', `${4 satisfies Octave}`);
    const note2 = document.createElement(MUSIC_NOTE) as any;
    note2.setAttribute('duration', 'eighth' satisfies DurationType);
    note2.setAttribute('note', 'G' satisfies Note);
    note2.setAttribute('octave', `${4 satisfies Octave}`);

    const slot = (staff as any).shadowRoot.querySelector('slot');
    slot.assignedElements = () => [note1, note2];
    slot.dispatchEvent(new Event('slotchange'));

    expect(note1.noFlags).toBe(true);

    note1.setAttribute('note', 'A' satisfies Note);

    expect(note1.noFlags).toBe(true);
  });

  it('repositions Y correctly for a whole note when note attribute changes', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'E', 4, 'whole');
    const initialLeft = note.style.left;

    note.setAttribute('note', 'G' satisfies Note);
    note.setAttribute('octave', `${4 satisfies Octave}`);

    expect(note.style.top).toBe(expectedNoteTop('G4'));
    expect(note.style.left).toBe(initialLeft);
  });

  it('renders a double-whole note in a 4/2 staff without overflow warning', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    const staff = document.createElement(MUSIC_STAFF) as any;
    staff.setAttribute(COMMON_ATTRIBUTES.TIME, '4/2' satisfies TimeSignature);
    document.body.appendChild(staff);

    const note = document.createElement(MUSIC_NOTE) as any;
    note.setAttribute('duration', 'double-whole' satisfies DurationType);
    note.setAttribute('note', 'C');
    note.setAttribute('octave', `${4 satisfies Octave}`);

    const slot = staff.shadowRoot.querySelector('slot');
    slot.assignedElements = () => [note];
    slot.dispatchEvent(new Event('slotchange'));

    expect(consoleSpy).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  describe('grace notes', () => {
    function renderNotes(staff: Element, notes: NoteElementType[]): void {
      for (const note of notes) {
        staff.appendChild(note);
      }
      const slot = (staff as any).shadowRoot.querySelector('slot');
      slot.assignedElements = () => notes;
      slot.dispatchEvent(new Event('slotchange'));
    }

    function makeQuarterNote(
      value: Note,
      octave: Octave,
      grace?: string,
      graceOctave?: string
    ): NoteElementType {
      const note = document.createElement(MUSIC_NOTE) as NoteElementType;
      note.setAttribute('duration', 'quarter' satisfies DurationType);
      note.setAttribute('note', value);
      note.setAttribute('octave', `${octave}`);
      if (grace !== undefined) {
        note.setAttribute('grace', grace);
      }
      if (graceOctave !== undefined) {
        note.setAttribute('grace-octave', graceOctave);
      }
      return note;
    }

    it('pushes a graced note right so the grace group clears the previous note', () => {
      const staff = makeStaff();
      const plainFirst = makeQuarterNote('E', 4);
      const gracedSecond = makeQuarterNote('G', 4, 'A,B', '4,4');
      renderNotes(staff, [plainFirst, gracedSecond]);

      const firstLeft = parseFloat(plainFirst.style.left);
      const secondLeft = parseFloat(gracedSecond.style.left);
      // The grace footprint (2 columns + gap = 25px) must fit between the
      // previous note's right edge (left + 32px note width) and this note.
      expect(secondLeft).toBeGreaterThanOrEqual(firstLeft + 32 + 25);
    });

    it('grows the staff min-width when a note gains grace notes', () => {
      const staff = makeStaff();
      const minWidths: number[] = [];
      staff.addEventListener('staff-min-width', (event) => {
        minWidths.push((event as CustomEvent).detail.minWidth);
      });

      const note = makeQuarterNote('E', 4);
      renderNotes(staff, [note]);
      const withoutGrace = minWidths[minWidths.length - 1];

      note.setAttribute('grace', 'A,B');
      const withGrace = minWidths[minWidths.length - 1];

      expect(withGrace).toBe(withoutGrace + 25);
    });

    it('grows the staff min-width when a note gains an arpeggio sign', () => {
      const staff = makeStaff();
      const minWidths: number[] = [];
      staff.addEventListener('staff-min-width', (event) => {
        minWidths.push((event as CustomEvent).detail.minWidth);
      });

      const note = makeQuarterNote('E', 4);
      renderNotes(staff, [note]);
      const withoutSign = minWidths[minWidths.length - 1];

      note.setAttribute('arpeggio', 'up');
      const withSign = minWidths[minWidths.length - 1];

      expect(withSign).toBeCloseTo(withoutSign + ARPEGGIO_FOOTPRINT_PX, 5);
    });

    it('re-runs staff spacing when arpeggio-for is toggled on a connected note', () => {
      const staff = makeStaff();
      const minWidths: number[] = [];
      staff.addEventListener('staff-min-width', (event) => {
        minWidths.push((event as CustomEvent).detail.minWidth);
      });

      const note = makeQuarterNote('E', 4);
      renderNotes(staff, [note]);
      const withoutSign = minWidths[minWidths.length - 1];

      note.setAttribute('arpeggio-for', 'top');
      const withSign = minWidths[minWidths.length - 1];
      expect(withSign).toBeCloseTo(withoutSign + ARPEGGIO_FOOTPRINT_PX, 5);

      note.removeAttribute('arpeggio-for');
      const removed = minWidths[minWidths.length - 1];
      expect(removed).toBeCloseTo(withoutSign, 5);
    });

    it('suppresses grace accidentals covered by the key signature and shows naturals', () => {
      const staff = document.createElement(MUSIC_STAFF) as any;
      staff.setAttribute(COMMON_ATTRIBUTES.KEY_SIG, 'D' satisfies Note);
      staff.setAttribute(COMMON_ATTRIBUTES.MODE, 'major');
      staff.setAttribute(COMMON_ATTRIBUTES.TIME, '4/4' satisfies TimeSignature);
      document.body.appendChild(staff);

      // In D major F# is in the key signature: no symbol on a grace F#4.
      const sharpGrace = makeQuarterNote('G', 4, 'F#', '4');
      renderNotes(staff, [sharpGrace]);
      expect(
        sharpGrace.shadowRoot?.querySelector('.grace-notes .grace-accidental')
      ).toBeNull();

      // A grace F natural against the key signature takes a natural symbol.
      const naturalGrace = makeQuarterNote('G', 4, 'F', '4');
      renderNotes(staff, [naturalGrace]);
      expect(
        naturalGrace.shadowRoot?.querySelector('.grace-notes .grace-accidental')
      ).not.toBeNull();
    });

    it('carries a grace accidental through the measure to the main notes', () => {
      const staff = makeStaff();
      const graced = makeQuarterNote('G', 4, 'F#', '4');
      const laterSharp = makeQuarterNote('F#', 4);
      renderNotes(staff, [graced, laterSharp]);

      // The grace F# earlier in the measure already displayed the sharp.
      expect(laterSharp.showAccidental).toBeNull();
    });

    it('renders ledger lines for grace pitches beyond the staff', () => {
      const staff = makeStaff();
      const highGrace = makeQuarterNote('C', 5, 'C', '6');
      renderNotes(staff, [highGrace]);
      // C6 (staffY 10) needs ledger lines at staffY 20 and 10.
      expect(
        highGrace.shadowRoot?.querySelectorAll(
          '.grace-notes .grace-ledger-line'
        )
      ).toHaveLength(2);

      const inStaffGrace = makeQuarterNote('C', 5, 'B', '4');
      renderNotes(staff, [inStaffGrace]);
      expect(
        inStaffGrace.shadowRoot?.querySelectorAll(
          '.grace-notes .grace-ledger-line'
        )
      ).toHaveLength(0);
    });

    it('re-renders grace notes on attribute change when inside a staff', () => {
      const staff = makeStaff();
      const note = makeQuarterNote('E', 4);
      renderNotes(staff, [note]);
      expect(note.shadowRoot?.querySelector('.grace-notes')).toBeNull();

      // The staff's NOTE_Y_CHANGE listener round-trips into a batchUpdate
      // that re-renders this note — the direct render() call in note.ts is
      // skipped here since a parent staff is present.
      note.setAttribute('grace', 'A,B');
      note.setAttribute('grace-octave', '4,4');

      const graceGroup = note.shadowRoot?.querySelector('.grace-notes');
      expect(graceGroup).not.toBeNull();
      expect(graceGroup?.querySelectorAll('.grace-head')).toHaveLength(2);
    });

    it('defaults the grace octave to the main note octave when grace-octave is omitted', () => {
      const staff = makeStaff();
      const highGrace = makeQuarterNote('C', 5, 'C');
      renderNotes(staff, [highGrace]);
      // Without an explicit grace-octave, "C" defaults to the main note's own
      // octave (5) — same pitch as the main note, not the C6 above the staff.
      expect(
        highGrace.shadowRoot?.querySelectorAll(
          '.grace-notes .grace-ledger-line'
        )
      ).toHaveLength(0);
    });
  });
});

describe(`${MUSIC_NOTE} notehead`, () => {
  const renderNote = (attrs: Record<string, string>): NoteElementType => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    for (const [name, value] of Object.entries(attrs)) {
      note.setAttribute(name, value);
    }
    document.body.appendChild(note);
    return note;
  };
  const head = (note: NoteElementType) =>
    note.shadowRoot?.querySelector('.head') as SVGElement | null;
  const stem = (note: NoteElementType) =>
    note.shadowRoot?.querySelector('.stem') as SVGLineElement | null;

  it('defaults to the ellipse head', () => {
    const note = renderNote({ duration: 'quarter' });
    expect(note.notehead).toBe('normal');
    expect(head(note)?.tagName).toBe('ellipse');
  });

  it('ignores an unknown notehead value', () => {
    const note = renderNote({ duration: 'quarter', notehead: 'star' });
    expect(note.notehead).toBe('normal');
    expect(head(note)?.tagName).toBe('ellipse');
  });

  it.each([
    ['x', 'quarter', 'x'],
    ['x', 'half', 'circle-x'],
    ['x', 'whole', 'circle-x'],
    ['diamond', 'quarter', 'diamond-black'],
    ['diamond', 'half', 'diamond-white'],
    ['diamond-white', 'eighth', 'diamond-white'],
    ['diamond-white', 'whole', 'diamond-white-wide'],
    ['triangle-up', 'quarter', 'triangle-up-black'],
    ['triangle-down', 'half', 'triangle-down-white'],
  ])('draws %s %s as the %s glyph', (notehead, duration, glyph) => {
    const note = renderNote({ duration, notehead });
    const drawn = head(note);
    expect(drawn?.tagName).toBe('path');
    expect(drawn?.dataset.notehead).toBe(glyph);
    expect(note.shadowRoot?.querySelector('.head-hit-zone')).not.toBeNull();
  });

  it('keeps the stem column where the ellipse head puts it', () => {
    for (const stemUp of [true, false]) {
      const normal = renderNote({ duration: 'quarter' });
      normal.stemUp = stemUp;
      for (const notehead of ['x', 'diamond', 'diamond-white']) {
        const note = renderNote({ duration: 'quarter', notehead });
        note.stemUp = stemUp;
        expect(stem(note)?.getAttribute('x1')).toBe(
          stem(normal)?.getAttribute('x1')
        );
      }
    }
  });

  it('joins a stem-up cross at its upper arm tip and a stem-down one at its lower', () => {
    const up = renderNote({ duration: 'quarter', notehead: 'x' });
    up.stemUp = true;
    const upHeadEnd = Number(stem(up)?.getAttribute('y2'));
    const normalUp = renderNote({ duration: 'quarter' });
    normalUp.stemUp = true;
    expect(upHeadEnd).toBeLessThan(Number(stem(normalUp)?.getAttribute('y2')));

    const down = renderNote({ duration: 'quarter', notehead: 'x' });
    down.stemUp = false;
    const normalDown = renderNote({ duration: 'quarter' });
    normalDown.stemUp = false;
    expect(Number(stem(down)?.getAttribute('y1'))).toBeGreaterThan(
      Number(stem(normalDown)?.getAttribute('y1'))
    );
  });

  it('shifts the accidental left of a head wider than the ellipse', () => {
    const normal = renderNote({ note: 'C#', duration: 'half' });
    const diamond = renderNote({
      note: 'C#',
      duration: 'half',
      notehead: 'diamond-white',
    });
    const accidentalX = (note: NoteElementType) =>
      Number(
        note.shadowRoot?.querySelector('svg.note > svg')?.getAttribute('x')
      );
    expect(diamond.headLeftOverhangPx).toBeGreaterThan(0);
    expect(accidentalX(diamond)).toBeCloseTo(
      accidentalX(normal) - diamond.headLeftOverhangPx
    );
  });

  it('draws ledger lines for crossed and diamond heads but never for triangles', () => {
    for (const notehead of ['x', 'diamond']) {
      const note = renderNote({ duration: 'quarter', notehead });
      note.staffY = 0;
      expect(
        note.shadowRoot?.querySelectorAll('.ledger-line').length
      ).toBeGreaterThan(0);
    }
    const triangle = renderNote({
      duration: 'quarter',
      notehead: 'triangle-up',
    });
    triangle.staffY = 0;
    expect(triangle.shadowRoot?.querySelectorAll('.ledger-line')).toHaveLength(
      0
    );
  });

  it('forces a triangle stem away from its point', () => {
    const up = renderNote({ duration: 'quarter', notehead: 'triangle-up' });
    up.stemUp = true;
    expect(up.stemUp).toBe(false);
    const down = renderNote({ duration: 'quarter', notehead: 'triangle-down' });
    down.stemUp = false;
    expect(down.stemUp).toBe(true);
  });

  it('never draws an accidental on a triangle', () => {
    const note = renderNote({
      note: 'F#',
      duration: 'quarter',
      notehead: 'triangle-up',
    });
    expect(note.shadowRoot?.querySelector('svg.note > svg')).toBeNull();
  });

  it('warns once that a whole-note triangle reads better as two tied halves', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = renderNote({ duration: 'whole', notehead: 'triangle-up' });
    note.stemUp = false;
    note.stemUp = true;
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('two tied half notes')
      )
    ).toHaveLength(1);
    warn.mockRestore();
  });

  it('draws grace noteheads aligned by index', () => {
    const note = renderNote({
      duration: 'quarter',
      grace: 'D,E',
      'grace-notehead': ',x',
    });
    expect(note.graceNotehead).toEqual([null, 'x']);
    const graceHeads = Array.from(
      note.shadowRoot?.querySelectorAll('.grace-head') ?? []
    ) as SVGElement[];
    expect(graceHeads.map((h) => h.tagName)).toEqual(['ellipse', 'path']);
    expect(graceHeads[1].dataset.notehead).toBe('x');
  });

  it('warns about a triangle grace notehead', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = renderNote({
      duration: 'quarter',
      grace: 'D',
      'grace-notehead': 'triangle-up',
    });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('not supported on a grace note')
    );
    expect(
      (note.shadowRoot?.querySelector('.grace-head') as SVGElement).tagName
    ).toBe('ellipse');
    warn.mockRestore();
  });

  it('ignores beam-group on a triangle, with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = renderNote({
      duration: 'eighth',
      notehead: 'triangle-up',
      'beam-group': 'a',
    });
    expect(note.beamGroup).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('beam-group is ignored')
    );
    warn.mockRestore();
  });

  it('rejoins its beam group and tells the measure when it stops being a triangle', () => {
    const note = renderNote({
      duration: 'eighth',
      notehead: 'x',
      'beam-group': 'a',
    });
    expect(note.beamGroup).toBe('a');
    const onChange = jest.fn();
    note.addEventListener(NOTE_EVENTS.BEAM_GROUP_ATTRIBUTE_CHANGE, onChange);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    note.setAttribute('notehead', 'triangle-up');
    warn.mockRestore();
    expect(note.beamGroup).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('moves a grace accidental clear of a head wider than the ellipse', () => {
    const accidentalX = (note: NoteElementType) =>
      Number(
        note.shadowRoot?.querySelector('.grace-accidental')?.getAttribute('x')
      );
    const plain = renderNote({ duration: 'quarter', grace: 'F#' });
    const diamond = renderNote({
      duration: 'quarter',
      grace: 'F#',
      'grace-notehead': 'diamond-white',
    });
    expect(plain.graceHeadLeftOverhangsPx).toEqual([0]);
    const [overhang] = diamond.graceHeadLeftOverhangsPx;
    expect(overhang).toBeGreaterThan(0);
    expect(accidentalX(diamond)).toBeCloseTo(accidentalX(plain) - overhang);
  });

  it('reflects the notehead property to the attribute', () => {
    const note = renderNote({ duration: 'quarter' });
    note.notehead = 'x';
    expect(note.getAttribute('notehead')).toBe('x');
    expect(head(note)?.tagName).toBe('path');
    note.notehead = null;
    expect(note.hasAttribute('notehead')).toBe(false);
    expect(head(note)?.tagName).toBe('ellipse');
  });
});

describe('stem length', () => {
  const stemLengthPx = (note: NoteElementType) => {
    const stem = note.shadowRoot?.querySelector('.stem');
    return (
      Math.abs(
        Number(stem?.getAttribute('y2')) - Number(stem?.getAttribute('y1'))
      ) * NOTE_SCALE
    );
  };
  const renderNote = (duration: DurationType, stemUp = true) => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('duration', duration);
    document.body.appendChild(note);
    note.stemUp = stemUp;
    return note;
  };

  it.each([true, false])('is 3½ spaces by default (stemUp=%s)', (stemUp) => {
    expect(stemLengthPx(renderNote('quarter', stemUp))).toBeCloseTo(
      STAFF_LINE_SPACING * 3.5
    );
  });

  it.each([true, false])(
    'shortens with a negative extension (stemUp=%s)',
    (stemUp) => {
      const note = renderNote('eighth', stemUp);
      note.stemExtension = STAFF_LINE_SPACING * -1;
      expect(stemLengthPx(note)).toBeCloseTo(STAFF_LINE_SPACING * 2.5);
    }
  );

  it.each([
    ['eighth', 0],
    ['sixteenth', 0],
    ['thirtysecond', 1],
    ['sixtyfourth', 2],
  ] as [DurationType, number][])(
    'gives %s tails room past the second',
    (duration, extraSteps) => {
      expect(stemLengthPx(renderNote(duration))).toBeCloseTo(
        STAFF_LINE_SPACING * 3.5 + extraSteps * FLAG_STEM_STEP_PX
      );
    }
  );

  describe('tails', () => {
    const tailYExtentPx = (note: NoteElementType) => {
      const path = note.shadowRoot?.querySelector('path.single-flag');
      const transform = path?.getAttribute('transform') ?? '';
      const [, translateY, scaleY] =
        /translate\(\S+ (\S+)\) scale\(\S+ (\S+)\)/.exec(transform) ?? [];
      const coordinates = (path?.getAttribute('d') ?? '')
        .replace(/[A-Z]/g, ' ')
        .trim()
        .split(/\s+/)
        .map(Number);
      const outlineYs = coordinates.filter((_, index) => index % 2 === 1);
      const toPx = (y: number) =>
        (Number(translateY) + y * Number(scaleY)) * NOTE_SCALE;
      return {
        top: toPx(Math.min(...outlineYs)),
        bottom: toPx(Math.max(...outlineYs)),
      };
    };
    const tailLengthSpaces = (note: NoteElementType) => {
      const { top, bottom } = tailYExtentPx(note);
      return (bottom - top) / STAFF_LINE_SPACING;
    };
    const stemTipYPx = (note: NoteElementType, stemUp: boolean) => {
      const stem = note.shadowRoot?.querySelector('.stem');
      return Number(stem?.getAttribute(stemUp ? 'y1' : 'y2')) * NOTE_SCALE;
    };

    it.each([true, false])(
      'draws a lone tail 3 spaces long from the stem tip (stemUp=%s)',
      (stemUp) => {
        const note = renderNote('eighth', stemUp);
        expect(tailLengthSpaces(note)).toBeCloseTo(3, 1);
        const { top, bottom } = tailYExtentPx(note);
        expect(stemUp ? top : bottom).toBeCloseTo(stemTipYPx(note, stemUp), 0);
      }
    );

    it.each([
      [-1, 2.5],
      [-0.75, 2.75],
      [-0.5, 3],
    ])(
      'fits a lone tail to a stem with extension %d spaces',
      (extensionSpaces, expectedSpaces) => {
        const note = renderNote('eighth');
        note.stemExtension = STAFF_LINE_SPACING * extensionSpaces;
        expect(tailLengthSpaces(note)).toBeCloseTo(expectedSpaces, 1);
      }
    );

    it.each([
      [-1, 2],
      [-0.75, 2.25],
      [-0.5, 2.5],
      [0, 3],
    ])(
      'stops a down-stem tail at the lower edge of the head with extension %d spaces',
      (extensionSpaces, expectedSpaces) => {
        const note = renderNote('eighth', false);
        note.stemExtension = STAFF_LINE_SPACING * extensionSpaces;
        expect(tailLengthSpaces(note)).toBeCloseTo(expectedSpaces, 1);
      }
    );

    it.each([
      ['sixteenth', 2],
      ['thirtysecond', 3],
      ['sixtyfourth', 4],
    ] as [DurationType, number][])(
      'stops a down-stem %s stack at the lower edge of the head',
      (duration, tailCount) => {
        const note = renderNote(duration, false);
        const stackSpanSpaces =
          tailLengthSpaces(note) +
          ((tailCount - 1) * FLAG_STEM_STEP_PX) / STAFF_LINE_SPACING;
        expect(stackSpanSpaces).toBeCloseTo(
          stemLengthPx(note) / STAFF_LINE_SPACING - 0.5,
          1
        );
      }
    );

    it.each(['sixteenth', 'thirtysecond', 'sixtyfourth'] as DurationType[])(
      'nests each %s tail inside the length of a lone tail',
      (duration) => {
        expect(tailLengthSpaces(renderNote(duration))).toBeCloseTo(
          (TWO_TAILS_LENGTH_PX - FLAG_STEM_STEP_PX) / STAFF_LINE_SPACING,
          1
        );
      }
    );

    it.each([true, false])(
      'spaces stacked tails toward the head (stemUp=%s)',
      (stemUp) => {
        const note = renderNote('thirtysecond', stemUp);
        const offsets = Array.from(
          note.shadowRoot?.querySelectorAll('.flag use') ?? []
        ).map((use) => Number(use.getAttribute('y')) * NOTE_SCALE);
        const direction = stemUp ? 1 : -1;
        expect(offsets).toHaveLength(2);
        expect(offsets[0]).toBeCloseTo(direction * FLAG_STEM_STEP_PX);
        expect(offsets[1]).toBeCloseTo(direction * 2 * FLAG_STEM_STEP_PX);
      }
    );
  });

  it('keeps the head at the same offset whatever the stem length', () => {
    const note = renderNote('quarter');
    const headY = note.shadowRoot?.querySelector('.head')?.getAttribute('cy');
    note.stemExtension = STAFF_LINE_SPACING * -1;
    expect(note.shadowRoot?.querySelector('.head')?.getAttribute('cy')).toBe(
      headY
    );
  });

  it('draws the stem thinner than a stave line', () => {
    const stem = renderNote('quarter').shadowRoot?.querySelector('.stem');
    const widthPx = Number(stem?.getAttribute('stroke-width')) * NOTE_SCALE;
    expect(widthPx).toBeLessThan(STAFF_LINE_THICKNESS_PX);
    expect(widthPx).toBeGreaterThan(STAFF_LINE_THICKNESS_PX / 2);
  });
});

describe('augmentation dots', () => {
  const dotCount = (note: NoteElementType): number =>
    note.shadowRoot?.querySelectorAll('[class~="augmentation-dot"]').length ??
    0;

  it.each([
    ['quarter', 0],
    ['dotted-quarter', 1],
    ['double-dotted-half', 2],
    ['triple-dotted-eighth', 3],
  ] satisfies [DurationType, number][])(
    'draws the dots of a %s standalone note',
    (duration, expected) => {
      const note = document.createElement(MUSIC_NOTE) as NoteElementType;
      note.setAttribute('duration', duration);
      document.body.appendChild(note);
      expect(dotCount(note)).toBe(expected);
      expect(note.augmentationDotsRightEdgePx === null).toBe(expected === 0);
    }
  );

  it('keeps the base value for the notehead, stem and tail', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('duration', 'dotted-half' satisfies DurationType);
    document.body.appendChild(note);
    const head = note.shadowRoot?.querySelector('[class~="head"]');
    expect(head?.getAttribute('fill')).toBe('none');
    expect(note.shadowRoot?.querySelector('[class~="stem"]')).not.toBeNull();
    expect(note.shadowRoot?.querySelector('[class~="flag"]')).toBeNull();
  });

  it('asks the staff to re-lay out when the duration changes', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'E', 4);
    const listener = jest.fn();
    note.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, listener);

    note.setAttribute('duration', 'dotted-quarter' satisfies DurationType);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(dotCount(note as NoteElementType)).toBe(1);
  });
});

describe('note reminders', () => {
  const make = () => {
    const element = document.createElement(MUSIC_NOTE) as any;
    element.setAttribute('duration', 'quarter');
    element.setAttribute('note', 'B');
    document.body.appendChild(element);
    return element;
  };

  it('reflects accidental-reminder and re-lays out the staff on a change', () => {
    const element = make();
    const handler = jest.fn();
    element.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);

    element.accidentalReminder = true;

    expect(element.hasAttribute('accidental-reminder')).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('reflects dynamic-reminder, redraws dynamics, and warns without a dynamic', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const element = make();
    const handler = jest.fn();
    element.addEventListener(NOTE_EVENTS.DYNAMIC_ATTRIBUTE_CHANGE, handler);

    element.dynamicReminder = true;
    element.dynamicReminder = false;
    element.dynamicReminder = true;

    expect(element.hasAttribute('dynamic-reminder')).toBe(true);
    expect(handler).toHaveBeenCalledTimes(3);
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('dynamic-reminder')
      )
    ).toHaveLength(2);

    element.setAttribute('dynamic', 'f');
    expect(
      warn.mock.calls.filter(([message]) =>
        String(message).includes('dynamic-reminder')
      )
    ).toHaveLength(2);
    warn.mockRestore();
  });

  it('standalone, brackets its own accidental', () => {
    const element = make();
    element.accidentalReminder = true;
    expect(
      element.shadowRoot.querySelectorAll('.accidental-reminder').length
    ).toBeGreaterThan(0);
  });
});

describe('invalid duration', () => {
  it('reads as a quarter and warns', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML =
      '<music-note note="C" octave="4" duration="quater"></music-note>';
    const note = document.querySelector(MUSIC_NOTE) as NoteElementType;
    expect(note.duration).toBe('quarter');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('duration="quater"')
    );
    warn.mockRestore();
  });
});

describe('`for` changes', () => {
  it('redraws connectors', () => {
    document.body.innerHTML =
      '<music-note note="C" octave="4" tie="end"></music-note>';
    const note = document.querySelector(MUSIC_NOTE) as NoteElementType;
    const onConnectorChange = jest.fn();
    note.addEventListener(
      NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE,
      onConnectorChange
    );
    note.setAttribute('for', 'start-note');
    expect(onConnectorChange).toHaveBeenCalledTimes(1);
  });
});

describe('standalone redraw', () => {
  it('redraws a standalone note when its spelling changes', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('note', 'F');
    note.setAttribute('octave', '4');
    document.body.appendChild(note);
    const before = note.shadowRoot!.innerHTML;
    note.note = 'F#';
    expect(note.shadowRoot!.innerHTML).not.toBe(before);
  });
});

describe('quarter-tones', () => {
  const make = (attributes: Record<string, string> = {}) => {
    const element = document.createElement(MUSIC_NOTE) as any;
    element.setAttribute('duration', 'quarter');
    element.setAttribute('note', 'C#');
    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, value);
    }
    document.body.appendChild(element);
    return element;
  };

  it.each([
    ['quarter-tone', 'quarterTone', 'up', 'up'],
    ['trill-quarter-tone', 'trillQuarterTone', 'down', 'down'],
    [
      'grace-quarter-tone',
      'graceQuarterTone',
      'up,,down',
      ['up', null, 'down'],
    ],
    [
      'trill-finish-quarter-tone',
      'trillFinishQuarterTone',
      ',up',
      [null, 'up'],
    ],
  ])(
    'reflects %s and re-lays out the staff on a change',
    (attribute, property, text, value) => {
      const element = make();
      const handler = jest.fn();
      element.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
      element[property] = value;
      expect(element.getAttribute(attribute)).toBe(text);
      expect(element[property]).toEqual(value);
      expect(handler).toHaveBeenCalledTimes(1);
      element[property] = null;
      expect(element.hasAttribute(attribute)).toBe(false);
      expect(element[property]).toBeNull();
    }
  );

  it('ignores a value that is not up or down', () => {
    const element = make({ 'quarter-tone': 'sharp' });
    expect(element.quarterTone).toBeNull();
    expect(element.shadowRoot.querySelector('.accidental-arrow')).toBeNull();
  });

  it('standalone, adds and removes the arrow', () => {
    const element = make({ 'quarter-tone': 'up' });
    const arrows = () =>
      element.shadowRoot.querySelectorAll('.accidental .accidental-arrow');
    expect(arrows()).toHaveLength(1);
    element.quarterTone = null;
    expect(arrows()).toHaveLength(0);
    expect(element.shadowRoot.querySelector('.accidental')).not.toBeNull();
  });

  it('standalone, arrows its grace and finishing notes', () => {
    const element = make({
      grace: 'D,E',
      'grace-quarter-tone': ',up',
      'trill-finish': 'B',
      'trill-finish-quarter-tone': 'down',
    });
    expect(
      element.shadowRoot.querySelectorAll('.grace-accidental .accidental-arrow')
    ).toHaveLength(2);
  });
});

describe('glissando-shape', () => {
  it('round-trips, defaulting to straight and ignoring a value that doesn’t parse with a warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const element = document.createElement(MUSIC_NOTE) as NoteElementType;
    element.setAttribute('glissando', 'start');
    document.body.appendChild(element);

    expect(element.glissandoShape).toBe('straight');
    element.glissandoShape = 'dip';
    expect(element.getAttribute('glissando-shape')).toBe('dip');
    element.setAttribute('glissando-shape', 'bump');
    expect(element.glissandoShape).toBe('straight');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[music-note] glissando-shape="bump"')
    );
    element.glissandoShape = 'straight';
    expect(element.hasAttribute('glissando-shape')).toBe(false);
    warn.mockRestore();
  });

  it('warns once connected where no glissando starts', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const element = document.createElement(MUSIC_NOTE) as NoteElementType;
    element.setAttribute('glissando-shape', 'wave');
    element.setAttribute('glissando', 'end');
    expect(warn).not.toHaveBeenCalled();
    document.body.appendChild(element);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('starts no glissando')
    );
    warn.mockRestore();
  });

  it('redraws connectors when the shape changes, and re-lays the staff out when the glissando does', () => {
    const element = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(element);
    const redraw = jest.fn();
    const relayout = jest.fn();
    element.addEventListener(NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE, redraw);
    element.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, relayout);

    element.glissando = 'start';
    expect(redraw).toHaveBeenCalledTimes(1);
    expect(relayout).toHaveBeenCalledTimes(1);
    element.glissandoShape = 'dip';
    expect(redraw).toHaveBeenCalledTimes(2);
    expect(relayout).toHaveBeenCalledTimes(1);
  });
});

describe('unpitched, stem-mark and plain reminders', () => {
  it('draws an unpitched note with no ledger line or accidental, at the top of the stave', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'F#', 6);
    expect(note.shadowRoot!.querySelectorAll('.ledger-line').length).toBe(3);
    note.setAttribute('unpitched', 'top');
    expect((note as NoteElementType).staffY).toBe(25);
    expect(note.shadowRoot!.querySelectorAll('.ledger-line').length).toBe(0);
    expect(note.shadowRoot!.querySelector('.accidental')).toBeNull();
  });

  it('round-trips the enumerated attributes', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.accidentalReminder = true;
    expect(note.getAttribute('accidental-reminder')).toBe('');
    expect(note.accidentalReminder).toBe('bracketed');
    note.accidentalReminder = 'plain';
    expect(note.accidentalReminder).toBe('plain');
    note.unpitched = true;
    expect(note.unpitched).toBe('written');
    note.notehead = 'triangle-up';
    expect(note.unpitched).toBeNull();
    note.stemMark = 'cross';
    expect(note.getAttribute('stem-mark')).toBe('cross');
  });

  it('ignores a trill, an octave sign and a bend target on an unpitched note, warning once each', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('trill', '');
    note.setAttribute('octave-shift', '8va');
    note.setAttribute('bend-to', 'D');
    document.body.appendChild(note);
    note.setAttribute('unpitched', '');
    expect(note.trill).toBe(false);
    expect(note.octaveShift).toBeNull();
    expect(note.bendTo).toBeNull();
    const ignored = warn.mock.calls.filter(([message]) =>
      String(message).includes('ignored on an unpitched note')
    );
    expect(ignored).toHaveLength(3);
    warn.mockRestore();
  });

  it('draws a cross through the stem, standalone too', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('stem-mark', 'cross');
    document.body.appendChild(note);
    expect(note.shadowRoot!.querySelectorAll('.stem-cross line')).toHaveLength(
      2
    );
    const staff = makeStaff();
    const inStaff = renderNote(staff, 'E', 4);
    inStaff.setAttribute('stem-mark', 'cross');
    expect(inStaff.shadowRoot!.querySelector('.stem-cross')).not.toBeNull();
  });
});

describe('headless notes and the multiphonic M', () => {
  it('draws only the stem of a headless note: no head, ledger line, accidental or dot', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'F#', 6, 'dotted-quarter');
    expect(note.shadowRoot!.querySelector('.head')).not.toBeNull();
    expect(note.shadowRoot!.querySelectorAll('.ledger-line').length).toBe(3);
    note.setAttribute('notehead', 'none');
    expect(note.shadowRoot!.querySelector('.head')).toBeNull();
    expect(note.shadowRoot!.querySelector('.head-hit-zone')).toBeNull();
    expect(note.shadowRoot!.querySelectorAll('.ledger-line').length).toBe(0);
    expect(note.shadowRoot!.querySelector('.accidental')).toBeNull();
    expect(note.shadowRoot!.querySelector('.augmentation-dots')).toBeNull();
    expect(note.shadowRoot!.querySelector('.stem')).not.toBeNull();
    expect((note as NoteElementType).augmentationDotsRightEdgePx).toBeNull();
  });

  it('warns about a headless semibreve and a headless grace note', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('duration', 'whole');
    note.setAttribute('notehead', 'none');
    note.setAttribute('grace', 'D');
    note.setAttribute('grace-notehead', 'none');
    document.body.appendChild(note);
    const messages = warn.mock.calls.map(([message]) => String(message));
    expect(messages.some((m) => m.includes('needs a stem'))).toBe(true);
    expect(messages.some((m) => m.includes('needs its head'))).toBe(true);
    expect(note.shadowRoot!.querySelector('.grace-head')).not.toBeNull();
    warn.mockRestore();
  });

  it('draws a plain cross at every value', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('duration', 'half');
    note.setAttribute('notehead', 'x');
    document.body.appendChild(note);
    const circled = note.shadowRoot!.querySelector('.head')!.getAttribute('d');
    note.setAttribute('notehead', 'x-plain');
    const plain = note.shadowRoot!.querySelector('.head')!.getAttribute('d');
    note.setAttribute('duration', 'quarter');
    note.setAttribute('notehead', 'x');
    expect(plain).not.toBe(circled);
    expect(note.shadowRoot!.querySelector('.head')!.getAttribute('d')).toBe(
      plain
    );
  });

  it('draws an M through the stem, standalone and in a staff', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.stemMark = 'multiphonic';
    document.body.appendChild(note);
    expect(note.getAttribute('stem-mark')).toBe('multiphonic');
    expect(note.shadowRoot!.querySelector('.stem-multiphonic')).not.toBeNull();
    expect(note.shadowRoot!.querySelector('.stem-cross')).toBeNull();
    const inStaff = renderNote(makeStaff(), 'A', 4);
    inStaff.setAttribute('stem-mark', 'multiphonic');
    expect(
      inStaff.shadowRoot!.querySelector('.stem-multiphonic')
    ).not.toBeNull();
  });
});

describe('signs', () => {
  const signGlyphs = (element: Element): string[] =>
    Array.from(element.shadowRoot!.querySelectorAll('.signs .sign')).map(
      (glyph) => glyph.getAttribute('class')!.replace('sign ', '')
    );

  it('round-trips the property, a bare list or empty clearing it', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    expect(note.sign).toBeNull();
    note.sign = ['circle', 'circle'];
    expect(note.getAttribute('sign')).toBe('circle,circle');
    expect(note.sign).toEqual(['circle', 'circle']);
    note.sign = [];
    expect(note.hasAttribute('sign')).toBe(false);
    note.setAttribute('sign', 'plus');
    note.sign = null;
    expect(note.hasAttribute('sign')).toBe(false);
  });

  it('draws its own signs standalone, stacked above its ink', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('sign', 'circle,plus');
    document.body.appendChild(note);
    expect(signGlyphs(note)).toEqual(['sign-circle', 'sign-plus']);
    const [circle, plus] = Array.from(
      note.shadowRoot!.querySelectorAll('.signs .sign')
    );
    const centerY = (glyph: Element) =>
      Number(
        glyph.querySelector('circle')?.getAttribute('cy') ??
          glyph.querySelector('line:last-child')!.getAttribute('y1')
      );
    expect(centerY(plus)).toBeLessThan(centerY(circle));
  });

  it('draws an accent over its plus and a fermata on top, standalone', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.stemUp = false;
    note.setAttribute('articulation', 'accent-fermata');
    note.setAttribute('sign', 'plus');
    document.body.appendChild(note);
    const root = note.shadowRoot!;
    const bottomOf = (selector: string) =>
      Number(
        root
          .querySelector(selector)!
          .getAttribute('transform')!
          .match(/^translate\(\S+ (\S+)\)/)![1]
      );
    const plusY = Number(
      root.querySelector('.signs .sign line:last-child')!.getAttribute('y1')
    );
    expect(root.querySelector('.articulations')).toBeNull();
    expect(root.querySelector('.articulations-outside .accent')).not.toBeNull();
    expect(bottomOf('.articulations-outside')).toBeLessThan(plusY);
    expect(bottomOf('.fermata-outside')).toBeLessThan(
      bottomOf('.articulations-outside')
    );
  });

  it('keeps its articulation under the head when its stem is up', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('articulation', 'accent');
    note.setAttribute('sign', 'plus');
    document.body.appendChild(note);
    expect(
      note.shadowRoot!.querySelector('.articulations .accent')
    ).not.toBeNull();
    expect(note.shadowRoot!.querySelector('.articulations-outside')).toBeNull();
  });

  it('warns about unknown entries and about a sign on a chord’s note', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('sign', 'bogus,cross');
    document.body.appendChild(note);
    expect(note.sign).toEqual(['cross']);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('ignoring "bogus"')
    );
    const chord = document.createElement(MUSIC_CHORD);
    const tone = document.createElement(MUSIC_NOTE);
    tone.setAttribute('note', 'C');
    tone.setAttribute('sign', 'circle');
    chord.appendChild(tone);
    document.body.appendChild(chord);
    expect(
      warn.mock.calls.some(([message]) =>
        String(message).includes("sign on a chord's note is ignored")
      )
    ).toBe(true);
    warn.mockRestore();
  });

  it('asks the staff to lay out again when it changes', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'G', 4);
    const handler = jest.fn();
    note.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
    note.setAttribute('sign', 'plus');
    expect(handler).toHaveBeenCalled();
  });

  it('stacks at the staff’s placement and moves an articulation above the head up under it', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'A', 4) as NoteElementType;
    note.setAttribute('stem-direction', 'down');
    note.setAttribute('articulation', 'tenuto');
    const before = note
      .shadowRoot!.querySelector('.articulations line')!
      .getAttribute('y1');
    note.setAttribute('sign', 'plus');
    note.markPlacement = {
      aboveBottomY: note.staffY! - 40,
      articulationLiftPx: 12,
      belowTopY: null,
      fermataBottomY: null,
    };
    const after = note
      .shadowRoot!.querySelector('.articulations line')!
      .getAttribute('y1');
    expect(Number(after)).toBeLessThan(Number(before));
    // The plus's horizontal arm is level with its centre, 40px over the head
    // less half its height.
    const arm = note.shadowRoot!.querySelector('.sign-plus line')!;
    const headY =
      Number(note.shadowRoot!.querySelector('.head')!.getAttribute('cy')) *
      NOTE_SCALE;
    expect(Number(arm.getAttribute('y1'))).toBeCloseTo(
      headY - 40 - SIGN_CROSS_SIZE_PX / 2
    );
  });
});

describe('hand-position signs', () => {
  it('round-trips sign-line, sign-arrow, sign-direction and sign-trill, with defaults', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    expect(note.signLine).toBeNull();
    expect(note.signArrow).toBe(false);
    expect(note.signDirection).toBe('vertical');
    expect(note.signTrill).toBe(false);
    note.signLine = 'start';
    note.signArrow = true;
    note.signDirection = 'horizontal';
    note.signTrill = true;
    expect(note.getAttribute('sign-line')).toBe('start');
    expect(note.hasAttribute('sign-arrow')).toBe(true);
    expect(note.getAttribute('sign-direction')).toBe('horizontal');
    expect(note.hasAttribute('sign-trill')).toBe(true);
    note.signLine = null;
    note.signArrow = false;
    note.removeAttribute('sign-direction');
    note.signTrill = false;
    expect(
      ['sign-line', 'sign-arrow', 'sign-direction', 'sign-trill'].some((name) =>
        note.hasAttribute(name)
      )
    ).toBe(false);
  });

  it('draws a half-stopped sign as a circle with a plus inside', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('sign', 'circle-plus');
    document.body.appendChild(note);
    const glyph = note.shadowRoot!.querySelector('.sign-circle-plus')!;
    expect(glyph.querySelectorAll('circle')).toHaveLength(1);
    expect(glyph.querySelectorAll('line')).toHaveLength(2);
  });

  it('draws side-by-side signs in one row, in list order', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('sign', 'circle,plus');
    note.setAttribute('sign-direction', 'horizontal');
    document.body.appendChild(note);
    const circle = note.shadowRoot!.querySelector('.sign-circle circle')!;
    const arm = note.shadowRoot!.querySelector('.sign-plus line')!;
    expect(Number(arm.getAttribute('y1'))).toBeCloseTo(
      Number(circle.getAttribute('cy'))
    );
    expect(Number(arm.getAttribute('x1'))).toBeGreaterThan(
      Number(circle.getAttribute('cx'))
    );
  });

  it('runs a line, an arrow or a sign trill out of its signs standalone', () => {
    const make = (attributes: Record<string, string>) => {
      const note = document.createElement(MUSIC_NOTE) as NoteElementType;
      note.setAttribute('sign', 'plus');
      for (const [name, value] of Object.entries(attributes)) {
        note.setAttribute(name, value);
      }
      document.body.appendChild(note);
      return note.shadowRoot!;
    };
    const line = make({ 'sign-line': 'start' }).querySelector('.sign-line')!;
    expect(line.getAttribute('d')).not.toContain('V');
    expect(
      make({ 'sign-arrow': '' }).querySelector('.sign-arrow path')
    ).not.toBeNull();
    expect(
      make({ 'sign-trill': '' }).querySelector('.sign-trill')
    ).not.toBeNull();
    const ended = make({ 'sign-line': 'end' });
    expect(ended.querySelector('.sign-line')).toBeNull();
  });

  it('warns about values, a sign trill it can’t draw and these on a chord’s note', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const messages = () => warn.mock.calls.map(([message]) => String(message));
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('sign-line', 'begin');
    note.setAttribute('sign-direction', 'diagonal');
    note.setAttribute('sign-trill', '');
    document.body.appendChild(note);
    expect(messages()).toEqual(
      expect.arrayContaining([
        expect.stringContaining('sign-line="begin"'),
        expect.stringContaining('sign-direction="diagonal"'),
        expect.stringContaining('sign-trill needs a sign'),
      ])
    );
    note.setAttribute('sign', 'plus');
    note.setAttribute('trill', '');
    expect(messages()).toContainEqual(
      expect.stringContaining('drawing only the trill')
    );
    expect(note.shadowRoot!.querySelector('.sign-trill')).toBeNull();
    const chord = document.createElement(MUSIC_CHORD);
    const tone = document.createElement(MUSIC_NOTE);
    tone.setAttribute('note', 'C');
    tone.setAttribute('sign-arrow', '');
    chord.appendChild(tone);
    document.body.appendChild(chord);
    expect(messages()).toContainEqual(
      expect.stringContaining("sign-arrow on a chord's note is ignored")
    );
    warn.mockRestore();
  });

  it.each(['sign-line', 'sign-arrow', 'sign-direction', 'sign-trill'])(
    'asks the staff to lay out again when %s changes',
    (name) => {
      const staff = makeStaff();
      const note = renderNote(staff, 'G', 4);
      const handler = jest.fn();
      note.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
      note.setAttribute(name, name === 'sign-line' ? 'start' : 'horizontal');
      expect(handler).toHaveBeenCalled();
    }
  );
});

describe('fingering', () => {
  it('round-trips its attributes, with defaults', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    expect(note.fingering).toBeNull();
    expect(note.fingeringDirection).toBe('vertical');
    expect(note.fingeringPlacement).toBe('above');
    expect(note.fingeringRef).toBeNull();
    expect(note.marks).toBeNull();
    note.fingering = 'x,o|h';
    note.fingeringDirection = 'horizontal';
    note.fingeringPlacement = 'below';
    note.fingeringRef = '3';
    expect(note.getAttribute('fingering')).toBe('x,o|h');
    expect(note.getAttribute('fingering-direction')).toBe('horizontal');
    expect(note.getAttribute('fingering-placement')).toBe('below');
    expect(note.getAttribute('fingering-ref')).toBe('3');
    expect(note.marks?.fingeringBelow).toBe(true);
    note.removeAttribute('fingering-direction');
    expect(note.hasAttribute('fingering-direction')).toBe(false);
  });

  it('draws its diagram and reference standalone', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('fingering', 'x,x,o|x,h,o');
    note.setAttribute('fingering-ref', '12');
    document.body.appendChild(note);
    const root = note.shadowRoot!;
    expect(root.querySelectorAll('.fingering circle')).toHaveLength(6);
    expect(root.querySelectorAll('.fingering path')).toHaveLength(1);
    expect(root.querySelectorAll('.fingering .fingering-rule')).toHaveLength(1);
    expect(root.querySelector('.fingering-ref text')?.textContent).toBe('12');
    const diagramTop = Math.min(
      ...Array.from(root.querySelectorAll('.fingering circle')).map((c) =>
        Number(c.getAttribute('cy'))
      )
    );
    expect(
      Number(root.querySelector('.fingering-ref ellipse')!.getAttribute('cy'))
    ).toBeLessThan(diagramTop);
  });

  it('warns about unknown keys, directions and placements', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('fingering', 'x,q');
    note.setAttribute('fingering-direction', 'diagonal');
    note.setAttribute('fingering-placement', 'beside');
    const messages = warn.mock.calls.map(([message]) => String(message));
    expect(messages.some((m) => m.includes('"q"'))).toBe(true);
    expect(
      messages.some((m) => m.includes('fingering-direction="diagonal"'))
    ).toBe(true);
    expect(
      messages.some((m) => m.includes('fingering-placement="beside"'))
    ).toBe(true);
    expect(note.fingeringDirection).toBe('vertical');
    warn.mockRestore();
  });

  it('asks the staff to lay out again when it changes', () => {
    const note = renderNote(makeStaff(), 'G', 4);
    const handler = jest.fn();
    note.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
    for (const name of [
      'fingering',
      'fingering-direction',
      'fingering-placement',
      'fingering-ref',
    ]) {
      handler.mockClear();
      note.setAttribute(
        name,
        name === 'fingering-placement' ? 'below' : 'horizontal'
      );
      expect(handler).toHaveBeenCalled();
    }
  });
});

describe('technique-text and dynamic-text', () => {
  const textOf = (note: Element): Element | null =>
    note.shadowRoot!.querySelector('.technique-text');

  it('reads above and upright by default; parses placement and style', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    expect(note.techniqueText).toBeNull();
    expect(note.techniqueTextPlacement).toBe('above');
    expect(note.techniqueTextStyle).toBe('normal');
    note.techniqueText = 'hum';
    note.techniqueTextPlacement = 'below';
    note.techniqueTextStyle = 'italic';
    expect(note.getAttribute('technique-text')).toBe('hum');
    expect(note.techniqueTextPlacement).toBe('below');
    expect(note.techniqueTextStyle).toBe('italic');
    note.setAttribute('dynamic-text', '  ');
    expect(note.dynamicText).toBeNull();
    note.dynamicText = ', ma distinto';
    expect(note.dynamicText).toBe(', ma distinto');
  });

  it('warns about an unknown placement or style and draws the default', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('technique-text-placement', 'left');
    note.setAttribute('technique-text-style', 'bold');
    note.setAttribute('technique-text', ' | ');
    expect(note.techniqueTextPlacement).toBe('above');
    expect(note.techniqueTextStyle).toBe('normal');
    expect(warn.mock.calls.map(([message]) => String(message))).toEqual([
      expect.stringContaining('above or below'),
      expect.stringContaining('normal or italic'),
      expect.stringContaining('technique-text is empty'),
    ]);
    warn.mockRestore();
  });

  it('draws its text standalone, above or below its own ink', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('note', 'F');
    note.setAttribute('octave', '5');
    note.setAttribute('technique-text', 'key slaps|(without air)');
    document.body.appendChild(note);
    const above = textOf(note)!;
    expect(
      Array.from(above.querySelectorAll('tspan'), (span) => span.textContent)
    ).toEqual(['key slaps', '(without air)']);
    const [first, second] = Array.from(above.querySelectorAll('tspan'));
    expect(Number(second.getAttribute('x'))).toBeLessThan(
      Number(first.getAttribute('x'))
    );
    const aboveY = Number(above.getAttribute('y'));
    note.setAttribute('technique-text-placement', 'below');
    note.setAttribute('technique-text-style', 'italic');
    const below = textOf(note)!;
    expect(Number(below.getAttribute('y'))).toBeGreaterThan(aboveY);
    expect(below.getAttribute('font-style')).toBe('italic');
  });

  it('leaves its text to the staff', () => {
    const staff = makeStaff();
    const note = renderNote(staff, 'C', 5);
    note.setAttribute('technique-text', 'hum');
    expect(textOf(note)).toBeNull();
    expect(
      staff.shadowRoot!.querySelector(
        '.technique-labels-container .technique-text'
      )?.textContent
    ).toBe('hum');
  });

  it('warns once when dynamic-text has no dynamic to follow', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    document.body.appendChild(note);
    note.setAttribute('dynamic-text', 'sub.');
    note.setAttribute('duration', 'half');
    const missing = () =>
      warn.mock.calls.filter(([message]) =>
        String(message).includes('dynamic-text needs a dynamic')
      ).length;
    expect(missing()).toBe(1);
    note.setAttribute('dynamic', 'p');
    note.removeAttribute('dynamic');
    expect(missing()).toBe(2);
    warn.mockRestore();
  });
});

describe('music-note properties as a framework writes them', () => {
  it('removes the attribute for undefined, and takes `sign` as a string', () => {
    const note = document.createElement('music-note');
    Object.assign(note, { sign: 'plus,circle', size: 'cue' });
    expect(note.getAttribute('sign')).toBe('plus,circle');
    Object.assign(note, { sign: undefined, size: undefined });
    expect(note.getAttributeNames()).toEqual([]);
  });
});

describe('harmonic series', () => {
  it('round-trips harmonic-series and harmonic-series-stop', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    expect(note.harmonicSeries).toBeNull();
    expect(note.harmonicSeriesStop).toBe(false);
    note.harmonicSeries = 'Eb';
    note.harmonicSeriesStop = true;
    expect(note.getAttribute('harmonic-series')).toBe('Eb');
    expect(note.hasAttribute('harmonic-series-stop')).toBe(true);
    note.setAttribute('harmonic-series', 'IV');
    expect(note.harmonicSeries).toBe('IV');
    note.harmonicSeries = null;
    note.harmonicSeriesStop = false;
    expect(note.hasAttribute('harmonic-series')).toBe(false);
    expect(note.hasAttribute('harmonic-series-stop')).toBe(false);
  });

  it('draws the label alone above a standalone note, with no line', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('harmonic-series', 'Eb');
    note.setAttribute('harmonic-series-stop', '');
    document.body.appendChild(note);
    const label = note.shadowRoot!.querySelector('.harmonic-series-label')!;
    expect(label.textContent).toBe('E');
    expect(label.querySelector('.harmonic-series-accidental')).not.toBeNull();
    expect(note.shadowRoot!.querySelector('.harmonic-series-line')).toBeNull();
  });

  it('warns about a value that isn’t a root, and on a chord’s note', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const messages = () => warn.mock.calls.map(([message]) => String(message));
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('harmonic-series', 'VIII');
    expect(note.harmonicSeries).toBeNull();
    expect(messages()).toContainEqual(
      expect.stringContaining('harmonic-series="VIII" isn\'t a pitch letter')
    );
    const chord = document.createElement(MUSIC_CHORD);
    const tone = document.createElement(MUSIC_NOTE);
    tone.setAttribute('note', 'C');
    tone.setAttribute('harmonic-series', 'F');
    chord.appendChild(tone);
    document.body.appendChild(chord);
    expect(messages()).toContainEqual(
      expect.stringContaining("harmonic-series on a chord's note is ignored")
    );
    warn.mockRestore();
  });

  it.each(['harmonic-series', 'harmonic-series-stop'])(
    'asks its staff to re-lay out when %s changes',
    (name) => {
      const staff = document.createElement(MUSIC_STAFF);
      const note = document.createElement(MUSIC_NOTE);
      staff.appendChild(note);
      document.body.appendChild(staff);
      const handler = jest.fn();
      note.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
      note.setAttribute(name, name === 'harmonic-series' ? 'F' : '');
      expect(handler).toHaveBeenCalledTimes(1);
    }
  );
});

describe('jazz slides', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('round-trips slide-in, slide-out and their styles, curved by default', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    expect([note.slideIn, note.slideOut]).toEqual([null, null]);
    expect([note.slideInStyle, note.slideOutStyle]).toEqual([
      'curved',
      'curved',
    ]);
    note.slideIn = 'up';
    note.slideOut = 'down';
    note.slideInStyle = 'wavy';
    note.slideOutStyle = 'wavy';
    expect(note.getAttribute('slide-in')).toBe('up');
    expect(note.getAttribute('slide-out-style')).toBe('wavy');
    expect(note.drawnSlides).toEqual([
      { side: 'in', direction: 'up', style: 'wavy' },
      { side: 'out', direction: 'down', style: 'wavy' },
    ]);
    note.slideIn = null;
    note.removeAttribute('slide-out-style');
    expect(note.hasAttribute('slide-in')).toBe(false);
    expect(note.slideOutStyle).toBe('curved');
  });

  it('draws standalone slides and grows its box for them', () => {
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('slide-in', 'up');
    note.setAttribute('slide-in-style', 'wavy');
    note.setAttribute('slide-out', 'down');
    document.body.appendChild(note);
    const svg = note.shadowRoot!.querySelector('svg')!;
    expect(svg.querySelectorAll('.slide')).toHaveLength(2);
    expect(parseFloat(svg.style.marginLeft)).toBeGreaterThan(0);
    expect(parseFloat(svg.style.marginRight)).toBeGreaterThan(0);
    note.removeAttribute('slide-in');
    note.removeAttribute('slide-out');
    const redrawn = note.shadowRoot!.querySelector('svg')!;
    expect(redrawn.querySelector('.slide')).toBeNull();
    expect(redrawn.style.marginLeft).toBe('');
  });

  it('reserves room for the whole slide in, past an accidental before the head', () => {
    const marginLeft = (accidental: boolean) => {
      const note = document.createElement(MUSIC_NOTE) as NoteElementType;
      note.setAttribute('note', accidental ? 'F#' : 'F');
      note.setAttribute('slide-in', 'up');
      document.body.appendChild(note);
      const svg = note.shadowRoot!.querySelector('svg')!;
      const [startX] = svg
        .querySelector('.slide')!
        .getAttribute('d')!
        .match(/-?[\d.]+/g)!
        .map(Number);
      const margin = parseFloat(svg.style.marginLeft);
      document.body.innerHTML = '';
      return { margin, startX };
    };
    const plain = marginLeft(false);
    const sharp = marginLeft(true);
    expect(sharp.margin).toBeGreaterThan(plain.margin);
    expect(sharp.margin).toBeGreaterThanOrEqual(-sharp.startX - 1e-6);
  });

  it.each([
    [{ 'slide-out': 'down', bend: 'up' }, 'one line leaves a note'],
    [{ 'slide-out': 'down', glissando: 'start' }, 'one line leaves a note'],
    [{ 'slide-in': 'up', tie: 'end' }, 'tied into'],
    [{ 'slide-out': 'down', tie: 'start' }, "tie chain's last note"],
    [{ 'slide-in': 'up', glissando: 'end' }, 'glissando="end"'],
    [{ 'slide-in': 'up', notehead: 'none' }, 'no head'],
  ])('drops %j with a warning', (attributes, message) => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    for (const [name, value] of Object.entries(attributes)) {
      note.setAttribute(name, value);
    }
    document.body.appendChild(note);
    expect(note.drawnSlides).toEqual([]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(message));
    warn.mockRestore();
  });

  it('drops slides on a <music-tremolo> member', () => {
    const tremolo = document.createElement('music-tremolo');
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('slide-in', 'up');
    tremolo.appendChild(note);
    expect(note.drawnSlides).toEqual([]);
  });

  it('warns about values that don’t parse', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const note = document.createElement(MUSIC_NOTE) as NoteElementType;
    note.setAttribute('slide-in', 'sideways');
    note.setAttribute('slide-out-style', 'zigzag');
    expect(note.slideIn).toBeNull();
    expect(note.slideOutStyle).toBe('curved');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('slide-in="sideways"')
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('slide-out-style="zigzag"')
    );
    warn.mockRestore();
  });

  it.each(['slide-in', 'slide-out', 'slide-in-style', 'slide-out-style'])(
    'asks its staff to re-lay out when %s changes',
    (name) => {
      const staff = document.createElement(MUSIC_STAFF);
      const note = document.createElement(MUSIC_NOTE);
      staff.appendChild(note);
      document.body.appendChild(staff);
      const handler = jest.fn();
      note.addEventListener(NOTE_EVENTS.NOTE_Y_CHANGE, handler);
      note.setAttribute(name, name.endsWith('style') ? 'wavy' : 'up');
      expect(handler).toHaveBeenCalledTimes(1);
    }
  );
});
