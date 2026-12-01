import type { TextStyle } from '../types/theory';

/** A stretch of one line of text drawn in one style. */
export type TextRun = { text: string; italic: boolean };

const ESCAPED_UNDERSCORE = '\\_';

/**
 * One line of text as runs: `_` switches to italics against `base` (so in an
 * italic text `_…_` is upright) and `\_` is a literal underscore. An unclosed
 * `_` runs to the end of the line. Empty runs are dropped and neighbouring
 * runs of one style joined.
 */
export function parseInlineStyles(line: string, base: TextStyle): TextRun[] {
  const runs: TextRun[] = [];
  let italic = base === 'italic';
  let text = '';
  const close = () => {
    const last = runs[runs.length - 1];
    if (text.length === 0) {
      return;
    }
    if (last?.italic === italic) {
      last.text += text;
    } else {
      runs.push({ text, italic });
    }
    text = '';
  };
  for (let i = 0; i < line.length; i++) {
    if (line.startsWith(ESCAPED_UNDERSCORE, i)) {
      text += '_';
      i++;
    } else if (line[i] === '_') {
      close();
      italic = !italic;
    } else {
      text += line[i];
    }
  }
  close();
  return runs;
}

/** A line's runs as plain text. */
export function runsText(runs: readonly TextRun[]): string {
  return runs.map(({ text }) => text).join('');
}

/** Whether a line leaves a `_` open. */
export function hasUnclosedItalic(line: string): boolean {
  const underscores = line.replaceAll(ESCAPED_UNDERSCORE, '').split('_');
  return underscores.length % 2 === 0;
}

/**
 * A line's runs as words, broken at its spaces; a word may change style
 * part-way through.
 */
export function runWords(runs: readonly TextRun[]): TextRun[][] {
  const words: TextRun[][] = [[]];
  for (const { text, italic } of runs) {
    text.split(/(\s+)/).forEach((piece) => {
      if (/^\s+$/.test(piece)) {
        words.push([]);
      } else if (piece.length > 0) {
        words[words.length - 1].push({ text: piece, italic });
      }
    });
  }
  return words.filter((word) => word.length > 0);
}

/**
 * Words joined into one line with a space between each, in the style of the
 * word before it.
 */
export function joinRunWords(
  words: readonly (readonly TextRun[])[]
): TextRun[] {
  const runs: TextRun[] = [];
  const push = (run: TextRun) => {
    const last = runs[runs.length - 1];
    if (last?.italic === run.italic) {
      last.text += run.text;
    } else {
      runs.push({ ...run });
    }
  };
  words.forEach((word, i) => {
    if (i > 0) {
      push({ text: ' ', italic: runs[runs.length - 1].italic });
    }
    word.forEach(push);
  });
  return runs;
}
