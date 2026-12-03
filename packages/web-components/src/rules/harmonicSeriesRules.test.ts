import { parseHarmonicSeriesRoot } from '../utils/parsers';
import {
  harmonicSeriesLabelParts,
  harmonicSeriesSpans,
  harmonicSeriesValueWarning,
  type HarmonicSeriesEntry,
} from './harmonicSeriesRules';

const plain: HarmonicSeriesEntry = { root: null, stop: false };
const label = (root: HarmonicSeriesEntry['root']): HarmonicSeriesEntry => ({
  root,
  stop: false,
});
const stop: HarmonicSeriesEntry = { root: null, stop: true };

describe('parseHarmonicSeriesRoot', () => {
  it('reads pitch letters with accidentals and slide positions', () => {
    for (const value of ['Eb', 'F', 'F#', 'Bbb', 'C##', 'I', 'IV', 'VII']) {
      expect(parseHarmonicSeriesRoot(value)).toBe(value);
    }
    expect(parseHarmonicSeriesRoot(' II ')).toBe('II');
  });

  it('reads nothing else', () => {
    for (const value of [null, '', 'H', 'eb', 'VIII', 'iv', '3']) {
      expect(parseHarmonicSeriesRoot(value)).toBeNull();
    }
    expect(harmonicSeriesValueWarning('harmonic-series', 'VIII')).toMatch(
      /harmonic-series="VIII" isn't a pitch letter/
    );
    expect(harmonicSeriesValueWarning('harmonic-series', 'Eb')).toBeNull();
  });
});

describe('harmonicSeriesSpans', () => {
  it('draws a line from a label to its stop (HF)', () => {
    const { spans, warnings } = harmonicSeriesSpans([
      label('Eb'),
      plain,
      stop,
      label('F'),
      plain,
      stop,
    ]);
    expect(spans).toEqual([
      { start: 0, end: 2 },
      { start: 3, end: 5 },
    ]);
    expect(warnings).toEqual([]);
  });

  it('closes a stop on the label itself', () => {
    expect(harmonicSeriesSpans([{ root: 'I', stop: true }]).spans).toEqual([
      { start: 0, end: 0 },
    ]);
  });

  it('draws no line for a label the next one ends (T1)', () => {
    expect(harmonicSeriesSpans([label('I'), plain, label('II')])).toEqual({
      spans: [],
      warnings: [],
    });
    expect(harmonicSeriesSpans([label('Eb'), label('F'), stop]).spans).toEqual([
      { start: 1, end: 2 },
    ]);
  });

  it('warns about a stop with nothing open', () => {
    expect(harmonicSeriesSpans([plain, stop]).warnings).toEqual([
      {
        index: 1,
        message:
          'harmonic-series-stop closes no harmonic-series; drawing no line',
      },
    ]);
  });

  it('draws nothing for an unclosed label, unless it runs on', () => {
    expect(harmonicSeriesSpans([label('F'), plain]).spans).toEqual([]);
    expect(
      harmonicSeriesSpans([label('F'), plain], { openEnd: true }).spans
    ).toEqual([{ start: 0, end: null }]);
    expect(harmonicSeriesSpans([plain, stop], { openStart: true })).toEqual({
      spans: [{ start: null, end: 1 }],
      warnings: [],
    });
  });
});

describe('harmonicSeriesLabelParts', () => {
  it('draws a letter with its accidental as a glyph', () => {
    expect(harmonicSeriesLabelParts('Eb')).toEqual({
      before: 'E',
      accidental: 'flat',
      after: '',
    });
    expect(harmonicSeriesLabelParts('F')).toEqual({
      before: 'F',
      accidental: null,
      after: '',
    });
    expect(harmonicSeriesLabelParts('C##').accidental).toBe('double-sharp');
  });

  it('brackets a restated label', () => {
    expect(harmonicSeriesLabelParts('Eb', true)).toEqual({
      before: '(E',
      accidental: 'flat',
      after: ')',
    });
    expect(harmonicSeriesLabelParts('II', true)).toEqual({
      before: '(II)',
      accidental: null,
      after: '',
    });
    expect(harmonicSeriesLabelParts('F', true)).toEqual({
      before: '(F)',
      accidental: null,
      after: '',
    });
  });
});
