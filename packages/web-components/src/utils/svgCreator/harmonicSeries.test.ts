/**
 * @jest-environment jsdom
 */
import { harmonicSeriesLabelParts } from '../../rules/harmonicSeriesRules';
import {
  HARMONIC_SERIES_DASH_PX,
  HARMONIC_SERIES_GAP_PX,
  HARMONIC_SERIES_HOOK_PX,
} from '../notationDimensions';
import {
  createHarmonicSeriesLabel,
  createHarmonicSeriesLineSvg,
  fitDashGap,
  harmonicSeriesLabelWidthPx,
} from './harmonicSeries';

describe('harmonicSeriesLabelWidthPx', () => {
  it('counts the accidental and the brackets', () => {
    const plain = harmonicSeriesLabelWidthPx(harmonicSeriesLabelParts('E'));
    const flat = harmonicSeriesLabelWidthPx(harmonicSeriesLabelParts('Eb'));
    const bracketed = harmonicSeriesLabelWidthPx(
      harmonicSeriesLabelParts('Eb', true)
    );
    expect(flat).toBeGreaterThan(plain);
    expect(bracketed).toBeGreaterThan(flat);
  });
});

describe('createHarmonicSeriesLabel', () => {
  it('puts the bracket after the accidental, which stands on the baseline', () => {
    const label = createHarmonicSeriesLabel(
      10,
      40,
      harmonicSeriesLabelParts('Eb', true)
    );
    const [before, after] = Array.from(label.querySelectorAll('text'));
    const glyph = label.querySelector('.harmonic-series-accidental')!;
    expect([before.textContent, after.textContent]).toEqual(['(E', ')']);
    expect(Number(glyph.getAttribute('x'))).toBeGreaterThan(10);
    expect(Number(after.getAttribute('x'))).toBeGreaterThan(
      Number(glyph.getAttribute('x'))
    );
    expect(
      Number(glyph.getAttribute('y')) + Number(glyph.getAttribute('height'))
    ).toBeCloseTo(40);
  });

  it('closes the bracket against the accidental', () => {
    const parts = harmonicSeriesLabelParts('Eb', true);
    const label = createHarmonicSeriesLabel(10, 40, parts);
    const glyph = label.querySelector('.harmonic-series-accidental')!;
    const after = label.querySelectorAll('text')[1];
    expect(Number(after.getAttribute('x'))).toBeCloseTo(
      Number(glyph.getAttribute('x')) + Number(glyph.getAttribute('width'))
    );
    expect(harmonicSeriesLabelWidthPx(parts)).toBeCloseTo(
      Number(after.getAttribute('x')) -
        10 +
        harmonicSeriesLabelWidthPx({ before: ')', accidental: null, after: '' })
    );
  });
});

describe('fitDashGap', () => {
  it('stretches the gaps a little to fit whole dashes', () => {
    const period = HARMONIC_SERIES_DASH_PX + HARMONIC_SERIES_GAP_PX;
    const fit = fitDashGap(period * 4 + 3, 2)!;
    expect(fit.dashes).toBe(4);
    expect(
      fit.dashes * HARMONIC_SERIES_DASH_PX + fit.dashes * fit.gap
    ).toBeCloseTo(period * 4 + 3);
  });

  it('draws no dash with no room for half a gap', () => {
    expect(fitDashGap(HARMONIC_SERIES_DASH_PX + 1, 2)).toBeNull();
  });
});

describe('createHarmonicSeriesLineSvg', () => {
  it('turns the last dash down solid into the hook', () => {
    const line = createHarmonicSeriesLineSvg(0, 100, 20, true);
    const [dashed, hook] = Array.from(line.querySelectorAll('path'));
    expect(dashed.getAttribute('stroke-dasharray')).not.toBeNull();
    expect(hook.getAttribute('stroke-dasharray')).toBeNull();
    expect(hook.getAttribute('d')).toBe(
      `M ${100 - HARMONIC_SERIES_DASH_PX} 20 H 100 V ${
        20 + HARMONIC_SERIES_HOOK_PX
      }`
    );
  });

  it('starts half a gap in when it runs in over a barline', () => {
    const [dashed] = Array.from(
      createHarmonicSeriesLineSvg(0, 100, 20, false, true).querySelectorAll(
        'path'
      )
    );
    expect(Number(dashed.getAttribute('stroke-dashoffset'))).toBeGreaterThan(
      HARMONIC_SERIES_DASH_PX
    );
    expect(dashed.getAttribute('d')).toBe('M 0 20 H 100');
  });
});
