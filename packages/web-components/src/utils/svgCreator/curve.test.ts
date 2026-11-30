/**
 * @jest-environment jsdom
 */
import {
  CONNECTOR_LABEL_CHAR_WIDTH_PX,
  TIE_DASH_GAP_PX,
  TIE_DASH_PX,
} from '../notationDimensions';
import { BULGE_STEP_PX, createCurveSvg, setCurveDotted } from './curve';

describe('createCurveSvg', () => {
  it('renders a quadratic bezier path for smooth curves', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
    });
    const path = group.querySelector('path');
    expect(path).not.toBeNull();
    const d = path!.getAttribute('d') ?? '';
    expect(d).toMatch(/^M 0 100 Q .+ 100 100$/);
  });

  it('bulges above (negative y offset) when bulge is "above"', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
    });
    const d = group.querySelector('path')!.getAttribute('d') ?? '';
    // Control point y should be less than endpoint y (above on screen = smaller y).
    const match = d.match(/Q (\S+) (\S+)/);
    expect(match).not.toBeNull();
    const cy = Number(match![2]);
    expect(cy).toBeLessThan(100);
  });

  it('bulges below when bulge is "below"', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'below',
    });
    const d = group.querySelector('path')!.getAttribute('d') ?? '';
    const match = d.match(/Q (\S+) (\S+)/);
    const cy = Number(match![2]);
    expect(cy).toBeGreaterThan(100);
  });

  it('renders a straight line when style is "straight"', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
      style: 'straight',
    });
    const d = group.querySelector('path')!.getAttribute('d') ?? '';
    expect(d).toBe('M 0 100 L 100 100');
  });

  it('includes a text label when provided', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
      label: 'H',
    });
    const text = group.querySelector('text');
    expect(text).not.toBeNull();
    expect(text!.textContent).toBe('H');
  });

  it('uses full from/to span for open-left split', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 500, y: 100 },
      bulge: 'above',
    });
    const d = group.querySelector('path')!.getAttribute('d') ?? '';
    expect(d.startsWith('M 0 100')).toBe(true);
    expect(d).toMatch(/500 100$/);
  });

  it('uses full from/to span for open-right split', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 500, y: 100 },
      bulge: 'above',
    });
    const d = group.querySelector('path')!.getAttribute('d') ?? '';
    expect(d.startsWith('M 0 100')).toBe(true);
    expect(d).toMatch(/500 100$/);
  });

  it("clears a steep straight-style line across the label's full width, not just its midpoint", () => {
    const label = 'black-note gliss.';
    const from = { x: 0, y: 300 };
    const to = { x: 200, y: 0 };
    const group = createCurveSvg({
      from,
      to,
      bulge: 'above',
      style: 'straight',
      label,
    });
    const text = group.querySelector('text')!;
    const labelY = Number(text.getAttribute('y'));

    const slope = (to.y - from.y) / (to.x - from.x);
    const trueMidY = (from.y + to.y) / 2;
    const halfWidth = (label.length * CONNECTOR_LABEL_CHAR_WIDTH_PX) / 2;
    // The line's y at the label's rightmost edge — the steep edge closest to
    // "above" on this ascending line — is what a slope-naive fixed offset
    // from the midpoint alone would fail to clear.
    const yAtRightEdge = trueMidY + slope * halfWidth;

    expect(labelY).toBeLessThan(yAtRightEdge);
  });

  it('keeps the label of a line shorter than it just above the line', () => {
    const label = 'black-note gliss.';
    const labelY = (dx: number): number =>
      Number(
        createCurveSvg({
          from: { x: 0, y: 300 },
          to: { x: dx, y: 0 },
          bulge: 'above',
          style: 'straight',
          label,
        })
          .querySelector('text')!
          .getAttribute('y')
      );
    // Never past the line's own top end, however steep the line.
    expect(labelY(10)).toBeLessThan(0);
    expect(labelY(10)).toBeCloseTo(labelY(40));
  });

  it('pushes the control point further out per nestingLevel', () => {
    const baseGroup = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
    });
    const nestedGroup = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
      nestingLevel: 2,
    });
    const baseCy = Number(
      baseGroup
        .querySelector('path')!
        .getAttribute('d')!
        .match(/Q (\S+) (\S+)/)![2]
    );
    const nestedCy = Number(
      nestedGroup
        .querySelector('path')!
        .getAttribute('d')!
        .match(/Q (\S+) (\S+)/)![2]
    );
    // 'above' → control point y < endpoint y; nestedCy should be further above (smaller).
    expect(baseCy - nestedCy).toBeCloseTo(2 * BULGE_STEP_PX, 5);
  });
});

describe('tapered curves', () => {
  it('draws a smooth curve as a filled shape round an undrawn line', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
    });
    const [spine, ink] = Array.from(group.querySelectorAll('path'));
    expect(spine.classList.contains('connector-spine')).toBe(true);
    expect(spine.getAttribute('stroke')).toBe('none');
    expect(ink.classList.contains('connector-ink')).toBe(true);
    expect(ink.getAttribute('fill')).toBe('currentColor');
    expect(ink.getAttribute('d')).toMatch(
      /^M 0 100 C .+ 100 100 C .+ 0 100 Z$/
    );
  });

  it('tapers a cubic curve too', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 60 },
      bulge: 'above',
      controlHeights: [20, 10],
    });
    expect(group.querySelectorAll('.connector-ink')).toHaveLength(1);
  });

  it('draws a straight line of even weight', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
      style: 'straight',
    });
    expect(group.querySelectorAll('path')).toHaveLength(1);
    expect(group.querySelector('path')?.getAttribute('stroke')).toBe(
      'currentColor'
    );
  });

  it('draws a dotted curve as an even line, without the tapered shape', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'below',
      dotted: true,
    });
    expect(group.querySelector('.connector-ink')).toBeNull();
    expect(group.querySelector('path')?.getAttribute('stroke')).toBe(
      'currentColor'
    );
  });
});

describe('dotted curves', () => {
  const dash = `${TIE_DASH_PX} ${TIE_DASH_GAP_PX}`;

  it('draws a dotted curve with a dashed stroke', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'below',
      dotted: true,
    });
    expect(group.querySelector('path')?.getAttribute('stroke-dasharray')).toBe(
      dash
    );
  });

  it('leaves a curve solid by default', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'below',
    });
    expect(group.querySelector('path')?.hasAttribute('stroke-dasharray')).toBe(
      false
    );
  });

  it('dots an already built curve', () => {
    const group = createCurveSvg({
      from: { x: 0, y: 100 },
      to: { x: 100, y: 100 },
      bulge: 'above',
    });
    setCurveDotted(group);
    expect(group.querySelector('path')?.getAttribute('stroke-dasharray')).toBe(
      dash
    );
  });
});
