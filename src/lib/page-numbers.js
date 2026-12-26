const NEIGHBOURS = 1;

/** Page buttons to draw: the first, the last and those around the current one. 1 … 4 5 6 … 20 */
export function pageNumbers(page, pageCount) {
  const shown = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === pageCount || Math.abs(number - page) <= NEIGHBOURS
  );
  return shown.flatMap((number, index) => {
    const previous = shown[index - 1] ?? 0;
    if (number - previous <= 1) return [number];
    // A gap of a single page is shorter to print than to skip.
    if (number - previous === 2) return [number - 1, number];
    return [`gap-${number}`, number];
  });
}
