import {
  hasUnclosedItalic,
  joinRunWords,
  parseInlineStyles,
  runsText,
  runWords,
} from './inlineTextRules';

const upright = (text: string) => ({ text, italic: false });
const italic = (text: string) => ({ text, italic: true });

describe('parseInlineStyles', () => {
  it('keeps plain text in the base style', () => {
    expect(parseInlineStyles('move slide', 'normal')).toEqual([
      upright('move slide'),
    ]);
    expect(parseInlineStyles('legato', 'italic')).toEqual([italic('legato')]);
  });

  it('sets _…_ in italics', () => {
    expect(parseInlineStyles('II-V-VII-V-II _e sim._', 'normal')).toEqual([
      upright('II-V-VII-V-II '),
      italic('e sim.'),
    ]);
  });

  it('sets _…_ upright in italic text', () => {
    expect(parseInlineStyles('dolce _sul tasto_ sempre', 'italic')).toEqual([
      italic('dolce '),
      upright('sul tasto'),
      italic(' sempre'),
    ]);
  });

  it('reads \\_ as an underscore', () => {
    expect(parseInlineStyles('a\\_b _c\\_d_', 'normal')).toEqual([
      upright('a_b '),
      italic('c_d'),
    ]);
  });

  it('runs an unclosed _ to the end of the line', () => {
    expect(parseInlineStyles('open _e sim.', 'normal')).toEqual([
      upright('open '),
      italic('e sim.'),
    ]);
  });

  it('drops empty runs, joining what they part', () => {
    expect(parseInlineStyles('a__b', 'normal')).toEqual([upright('ab')]);
    expect(parseInlineStyles('_x_', 'normal')).toEqual([italic('x')]);
    expect(parseInlineStyles('__', 'normal')).toEqual([]);
  });
});

describe('hasUnclosedItalic', () => {
  it('counts underscores, not escaped ones', () => {
    expect(hasUnclosedItalic('a _b_')).toBe(false);
    expect(hasUnclosedItalic('a _b')).toBe(true);
    expect(hasUnclosedItalic('a\\_b')).toBe(false);
    expect(hasUnclosedItalic('a\\_b _c')).toBe(true);
  });
});

describe('runWords / joinRunWords', () => {
  it('breaks at spaces, a word keeping each part its style', () => {
    const runs = parseInlineStyles('II-V _e sim._ x_y_', 'normal');
    const words = runWords(runs);
    expect(words).toEqual([
      [upright('II-V')],
      [italic('e')],
      [italic('sim.')],
      [upright('x'), italic('y')],
    ]);
    expect(runsText(joinRunWords(words))).toBe('II-V e sim. xy');
    expect(joinRunWords(words.slice(1, 3))).toEqual([italic('e sim.')]);
  });
});
