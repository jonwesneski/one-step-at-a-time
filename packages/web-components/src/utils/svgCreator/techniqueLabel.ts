import {
  resolveGlissandoLabel,
  type LabelAnchor,
} from '../../rules/glissandoLabelRules';
import {
  harmonicSeriesLabelParts,
  type HarmonicSeriesLabelParts,
} from '../../rules/harmonicSeriesRules';
import {
  joinRunWords,
  runsText,
  runWords,
  type TextRun,
} from '../../rules/inlineTextRules';
import {
  estimateTextWidthPx,
  hangOf,
  parseTechniqueText,
} from '../../rules/techniqueTextRules';
import type {
  HarmonicSeriesRoot,
  TextStyle,
  TremoloLabel,
} from '../../types/theory';
import { SVG_NS } from '../consts';
import {
  TECHNIQUE_LABEL_CHAR_WIDTH_PX,
  TECHNIQUE_LABEL_FONT_SIZE_PX,
  TECHNIQUE_LABEL_GAP_PX,
  TECHNIQUE_LABEL_LINE_HEIGHT_PX,
  TECHNIQUE_TEXT_BELOW_GAP_PX,
} from '../notationDimensions';
import {
  createHarmonicSeriesLabel,
  harmonicSeriesLabelWidthPx,
} from './harmonicSeries';

// ─── Technique labels ───────────────────────────────────────────────────────
//
// Text over (or under) one entry: a tremolo label, a glissando label, a
// technique text, a harmonic-series root.

/**
 * `italic` is the label's own style; each run of a line carries its own. A
 * harmonic-series label is drawn from its `series` parts.
 */
export type TechniqueLabel = {
  kind: 'tremolo' | 'glissando' | 'text' | 'series';
  lines: readonly (readonly TextRun[])[];
  italic: boolean;
  anchor: LabelAnchor;
  series?: HarmonicSeriesLabelParts;
};

const TREMOLO_LABEL_TEXT: Record<TremoloLabel, string> = {
  trem: 'trem.',
  'non-trem': 'non trem.',
  'valve-trem': 'valve trem.',
  flz: 'flz.',
  flt: 'flt.',
  frull: 'frull.',
  ord: 'ord.',
  nat: 'nat.',
  norm: 'norm.',
};

/**
 * A `technique-text` as a label: it starts at the first grace head, or the
 * head. Null with no text.
 */
export function techniqueTextLabel(
  value: string | null,
  style: TextStyle
): TechniqueLabel | null {
  const lines = parseTechniqueText(value, style);
  return lines === null
    ? null
    : {
        kind: 'text',
        lines: lines.map(({ runs }) => runs),
        italic: style === 'italic',
        anchor: 'grace',
      };
}

/**
 * A `harmonic-series` root as a label from the entry's leftmost ink,
 * bracketed where it is restated.
 */
export function harmonicSeriesLabel(
  root: HarmonicSeriesRoot,
  bracketed = false
): TechniqueLabel {
  const series = harmonicSeriesLabelParts(root, bracketed);
  return {
    kind: 'series',
    lines: [[{ text: `${series.before}${series.after}`, italic: false }]],
    italic: false,
    anchor: 'ink',
    series,
  };
}

/** An entry's labels above the stave, the one nearest the note first. */
export function techniqueLabels(
  tremoloLabel: TremoloLabel | null,
  glissandoLabel: string | null,
  text: TechniqueLabel | null = null,
  harmonicSeries: HarmonicSeriesRoot | null = null
): TechniqueLabel[] {
  const labels: TechniqueLabel[] = [];
  if (tremoloLabel !== null) {
    labels.push({
      kind: 'tremolo',
      lines: [[{ text: TREMOLO_LABEL_TEXT[tremoloLabel], italic: false }]],
      italic: false,
      anchor: 'head',
    });
  }
  const glissando = resolveGlissandoLabel(glissandoLabel);
  if (glissando !== null) {
    labels.push({ kind: 'glissando', ...glissando });
  }
  if (text !== null) {
    labels.push(text);
  }
  if (harmonicSeries !== null) {
    labels.push(harmonicSeriesLabel(harmonicSeries));
  }
  return labels;
}

export function textWidthPx(line: string): number {
  return estimateTextWidthPx(line, TECHNIQUE_LABEL_FONT_SIZE_PX);
}

/** Estimated width (px) of a line of runs: the sum of its runs. */
export function runsWidthPx(runs: readonly TextRun[]): number {
  return runs.reduce((sum, { text }) => sum + textWidthPx(text), 0);
}

// How far (px) a line's opening quote or bracket hangs left of the margin.
function hangWidthPx(
  kind: TechniqueLabel['kind'],
  runs: readonly TextRun[],
  count: number
) {
  return kind === 'text' ? textWidthPx(hangOf(runsText(runs), count)) : 0;
}

/**
 * Estimated drawn width (px) of a label's longest line from its margin. A
 * glissando label or technique text may be a whole instruction, so it is
 * judged by its characters.
 */
export function techniqueLabelWidthPx({
  kind,
  lines,
  series,
}: TechniqueLabel): number {
  if (series !== undefined) {
    return harmonicSeriesLabelWidthPx(series);
  }
  return Math.max(
    ...lines.map((line) =>
      kind === 'tremolo'
        ? runsText(line).length * TECHNIQUE_LABEL_CHAR_WIDTH_PX
        : runsWidthPx(line) - hangWidthPx(kind, line, lines.length)
    )
  );
}

/** How far (px) a label's hanging punctuation reaches left of its margin. */
export function techniqueLabelHangPx({ kind, lines }: TechniqueLabel): number {
  return Math.max(
    0,
    ...lines.map((line) => hangWidthPx(kind, line, lines.length))
  );
}

/**
 * A glissando label or technique text with every line wider than `maxWidth`
 * broken at its spaces, each run keeping its style. A single word wider than
 * that stays whole.
 */
export function wrapTechniqueLabel(
  label: TechniqueLabel,
  maxWidth: number
): TechniqueLabel {
  if (
    label.kind === 'tremolo' ||
    label.kind === 'series' ||
    maxWidth <= 0 ||
    techniqueLabelWidthPx(label) <= maxWidth
  ) {
    return label;
  }
  const lines = label.lines.flatMap((line) => {
    const wrapped: TextRun[][][] = [];
    for (const word of runWords(line)) {
      const last = wrapped[wrapped.length - 1];
      if (
        last !== undefined &&
        runsWidthPx(joinRunWords([...last, word])) <= maxWidth
      ) {
        last.push(word);
      } else {
        wrapped.push([word]);
      }
    }
    return wrapped.map(joinRunWords);
  });
  return { ...label, lines };
}

export function techniqueLabelHeightPx({ lines }: TechniqueLabel): number {
  return (
    TECHNIQUE_LABEL_FONT_SIZE_PX +
    (lines.length - 1) * TECHNIQUE_LABEL_LINE_HEIGHT_PX
  );
}

/**
 * A label whose margin is leftX, its last line on baselineY. A technique
 * text's opening quotes and brackets hang left of the margin. Each run is a
 * `<tspan>`, styled where it differs from the label.
 */
export function createTechniqueLabel(
  leftX: number,
  baselineY: number,
  { kind, lines, italic, series }: TechniqueLabel
): SVGElement {
  if (series !== undefined) {
    return createHarmonicSeriesLabel(leftX, baselineY, series);
  }
  const text = document.createElementNS(SVG_NS, 'text');
  text.classList.add(kind === 'text' ? 'technique-text' : `${kind}-label`);
  const lineX = (line: readonly TextRun[]): number =>
    leftX - hangWidthPx(kind, line, lines.length);
  text.setAttribute('x', `${lineX(lines[0])}`);
  text.setAttribute(
    'y',
    `${baselineY - (lines.length - 1) * TECHNIQUE_LABEL_LINE_HEIGHT_PX}`
  );
  text.setAttribute('text-anchor', 'start');
  text.setAttribute('font-family', 'serif');
  text.setAttribute('font-size', `${TECHNIQUE_LABEL_FONT_SIZE_PX}`);
  if (italic) {
    text.setAttribute('font-style', 'italic');
  }
  text.setAttribute('fill', 'currentColor');
  const plain = (line: readonly TextRun[]) =>
    line.length === 1 && line[0].italic === italic;
  if (lines.length === 1 && plain(lines[0])) {
    text.textContent = lines[0][0].text;
    return text;
  }
  lines.forEach((line, i) => {
    line.forEach((run, r) => {
      const span = document.createElementNS(SVG_NS, 'tspan');
      if (r === 0 && lines.length > 1) {
        span.setAttribute('x', `${lineX(line)}`);
        span.setAttribute(
          'dy',
          `${i === 0 ? 0 : TECHNIQUE_LABEL_LINE_HEIGHT_PX}`
        );
      }
      if (run.italic !== italic) {
        span.setAttribute('font-style', run.italic ? 'italic' : 'normal');
      }
      span.textContent = run.text;
      text.appendChild(span);
    });
  });
  return text;
}

/** A standalone entry's text below its lowest ink. */
export function appendTechniqueTextBelow(
  svg: SVGElement,
  leftX: number,
  inkBottomY: number,
  label: TechniqueLabel
): number {
  const baselineY =
    inkBottomY + TECHNIQUE_TEXT_BELOW_GAP_PX + techniqueLabelHeightPx(label);
  svg.setAttribute('overflow', 'visible');
  svg.appendChild(createTechniqueLabel(leftX, baselineY, label));
  return baselineY;
}

/** A standalone entry's labels, stacked above its topmost ink. */
export function appendTechniqueLabels(
  svg: SVGElement,
  leftX: number,
  inkTopY: number,
  labels: readonly TechniqueLabel[]
): void {
  let baselineY = inkTopY - TECHNIQUE_LABEL_GAP_PX;
  for (const label of labels) {
    svg.setAttribute('overflow', 'visible');
    svg.appendChild(createTechniqueLabel(leftX, baselineY, label));
    baselineY -= techniqueLabelHeightPx(label) + TECHNIQUE_LABEL_GAP_PX;
  }
}
