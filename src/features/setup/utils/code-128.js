/** Bar and space widths of the Code 128 symbols 0 to 106, narrow units, bar first. */
const WIDTHS = `
212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132
122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212
322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311
112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321
331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214
112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212
124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113
411311 113141 114131 311141 411131 211412 211214 211232 2331112`
  .trim()
  .split(/\s+/);

const START_B = 104;
const START_C = 105;
const SWITCH_TO_B = 100;
const STOP = 106;
const FIRST = 32;
const LAST = 126;

const letters = (text) => [...text].map((letter) => letter.charCodeAt(0) - FIRST);
const pairs = (digits) => (digits.match(/\d\d/g) ?? []).map(Number);

/** Digits go two to a symbol, which keeps a number short. Anything else goes letter by letter. */
function symbolsFor(text) {
  if (!/^\d{4,}$/.test(text)) return [START_B, ...letters(text)];
  const isOdd = text.length % 2 === 1;
  return [
    START_C,
    ...pairs(isOdd ? text.slice(0, -1) : text),
    ...(isOdd ? [SWITCH_TO_B, ...letters(text.at(-1))] : [])
  ];
}

/**
 * The bars of a Code 128 barcode as `{ x, width }` in narrow units, and the total width.
 * Null when the text cannot be written in this code.
 */
export function code128(text) {
  const value = String(text ?? '');
  const isWritable = [...value].every((letter) => {
    const code = letter.charCodeAt(0);
    return code >= FIRST && code <= LAST;
  });
  if (!value || !isWritable) return null;

  const symbols = symbolsFor(value);
  const check = symbols.reduce((sum, symbol, index) => sum + symbol * Math.max(index, 1), 0) % 103;
  const bars = [];
  let x = 0;
  for (const symbol of [...symbols, check, STOP]) {
    [...WIDTHS[symbol]].forEach((digit, index) => {
      const width = Number(digit);
      if (index % 2 === 0) bars.push({ x, width });
      x += width;
    });
  }
  return { bars, width: x };
}
