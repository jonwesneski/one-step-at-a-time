/**
 * @jest-environment jsdom
 */
import { CUE_SCALE } from '../utils/notationDimensions';
import {
  ADJACENT_NOTE_X_DISPLACEMENT_PX,
  NOTEHEAD_WIDTH_PX,
} from '../utils/svgCreator/note';
import { adjacentHeadOffset, computeAdjacentDisplacements } from './chordRules';

const DISPLACEMENT = ADJACENT_NOTE_X_DISPLACEMENT_PX; // 8px

describe('computeAdjacentDisplacements', () => {
  it('returns [] for a single note', () => {
    expect(computeAdjacentDisplacements([70], true)).toEqual([]);
  });

  it('returns [] for an empty array', () => {
    expect(computeAdjacentDisplacements([], true)).toEqual([]);
  });

  it('returns [] when no notes are adjacent (10px apart)', () => {
    // E4=70, G4=60, B4=50 — non-adjacent major triad
    expect(computeAdjacentDisplacements([70, 60, 50], true)).toEqual([]);
  });

  describe('two adjacent notes', () => {
    it('displaces the upper note right (+8px) for stem-up: E4(70)+F4(65)', () => {
      // stem-up: scan descending [70, 65]; stem note=70(E4); 65(F4) adjacent → displaced
      const result = computeAdjacentDisplacements([70, 65], true);
      expect(result).toHaveLength(1);
      expect(result[0].noteIndex).toBe(1); // index of F4=65 in original array
      expect(result[0].xOffset).toBeCloseTo(DISPLACEMENT);
    });

    it('displaces the lower note left (-8px) for stem-down: E4(70)+F4(65)', () => {
      // stem-down: scan ascending [65, 70]; stem note=65(F4); 70(E4) adjacent → displaced
      const result = computeAdjacentDisplacements([70, 65], false);
      expect(result).toHaveLength(1);
      expect(result[0].noteIndex).toBe(0); // index of E4=70 in original array
      expect(result[0].xOffset).toBeCloseTo(-DISPLACEMENT);
    });

    it('displaces index 1 for C4(80)+D4(75) stem-up', () => {
      // stem note = C4=80 (largest Y); D4=75 adjacent → displaced
      const result = computeAdjacentDisplacements([80, 75], true);
      expect(result).toHaveLength(1);
      expect(result[0].noteIndex).toBe(1);
      expect(result[0].xOffset).toBeCloseTo(DISPLACEMENT);
    });
  });

  describe('three adjacent notes (alternating pattern)', () => {
    it('C4(80)-D4(75)-E4(70) stem-up: only D4 displaced', () => {
      // Scan descending: [80, 75, 70]
      // 80→75: adj, prev not displaced → displace 75 (index 1)
      // 75→70: adj, prev WAS displaced → no displacement
      const result = computeAdjacentDisplacements([80, 75, 70], true);
      expect(result).toHaveLength(1);
      expect(result[0].noteIndex).toBe(1); // D4=75
      expect(result[0].xOffset).toBeCloseTo(DISPLACEMENT);
    });

    it('E4(70)-F4(65)-G4(60) stem-up: only F4 displaced', () => {
      // Scan descending: [70, 65, 60]
      // 70→65: adj → displace 65 (index 1); 65→60: adj, prev displaced → skip
      const result = computeAdjacentDisplacements([70, 65, 60], true);
      expect(result).toHaveLength(1);
      expect(result[0].noteIndex).toBe(1); // F4=65
    });
  });

  describe('four adjacent notes (C-D-E-F)', () => {
    it('C4(80)-D4(75)-E4(70)-F4(65) stem-up: D4 and F4 displaced', () => {
      // Scan descending: [80, 75, 70, 65]
      // 80→75: adj → displace 75 (index 1)
      // 75→70: adj, prev displaced → skip 70 (index 2)
      // 70→65: adj, prev NOT displaced → displace 65 (index 3)
      const result = computeAdjacentDisplacements([80, 75, 70, 65], true);
      expect(result).toHaveLength(2);
      const indices = result.map((d) => d.noteIndex).sort((a, b) => a - b);
      expect(indices).toEqual([1, 3]); // D4 and F4
      result.forEach((d) => expect(d.xOffset).toBeCloseTo(DISPLACEMENT));
    });
  });

  describe('non-adjacent gaps break the alternation', () => {
    it('C4(80)-D4(75) adjacent + G4(60)-A4(55) adjacent: two independent pairs stem-up', () => {
      // Scan descending: [80, 75, 60, 55]
      // 80→75: adj → displace 75 (index 1)
      // 75→60: diff=15, NOT adj → prevDisplaced=false
      // 60→55: adj, prev NOT displaced → displace 55 (index 3)
      const result = computeAdjacentDisplacements([80, 75, 60, 55], true);
      expect(result).toHaveLength(2);
      const indices = result.map((d) => d.noteIndex).sort((a, b) => a - b);
      expect(indices).toEqual([1, 3]); // D4 and A4
    });
  });

  describe('with the heads’ widths', () => {
    const oval = { left: 11, right: 20 };
    const wide = { left: 11, right: 28 };

    it('starts a stem-up displaced head where a wide head ends', () => {
      const [displaced] = computeAdjacentDisplacements([70, 65], true, [
        wide,
        oval,
      ]);
      expect(displaced.xOffset).toBeCloseTo(adjacentHeadOffset(wide, oval));
      expect(oval.left + displaced.xOffset).toBeGreaterThan(wide.right - 1);
    });

    it('ends a wide stem-down displaced head where the other starts', () => {
      const [displaced] = computeAdjacentDisplacements([70, 65], false, [
        wide,
        oval,
      ]);
      expect(displaced.noteIndex).toBe(0);
      expect(wide.right + displaced.xOffset).toBeLessThan(oval.left + 1);
    });

    it('moves a cue head a cue-sized step, with or without its widths', () => {
      const cue = { left: 11, right: 11 + CUE_SCALE * NOTEHEAD_WIDTH_PX };
      const [withWidths] = computeAdjacentDisplacements(
        [70, 65],
        true,
        [cue, cue],
        CUE_SCALE
      );
      const [withoutWidths] = computeAdjacentDisplacements(
        [70, 65],
        true,
        [],
        CUE_SCALE
      );
      expect(withWidths.xOffset).toBeCloseTo(CUE_SCALE * DISPLACEMENT);
      expect(withoutWidths.xOffset).toBeCloseTo(CUE_SCALE * DISPLACEMENT);
    });

    it('clears both heads a step from it', () => {
      const displaced = computeAdjacentDisplacements([70, 65, 60], true, [
        oval,
        oval,
        wide,
      ]);
      expect(displaced).toHaveLength(1);
      expect(displaced[0].xOffset).toBeCloseTo(adjacentHeadOffset(wide, oval));
    });
  });
});
