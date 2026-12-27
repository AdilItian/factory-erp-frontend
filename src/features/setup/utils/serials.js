const DIGITS = 5;

export const serialText = ({ prefix }, number) =>
  `${prefix}-${String(number).padStart(DIGITS, '0')}`;

/** One label for each number of a run. */
export const serialLabels = (run) =>
  Array.from({ length: run.to - run.from + 1 }, (_, index) => {
    const code = serialText(run, run.from + index);
    return { id: code, code, name: run.item?.name ?? run.prefix, price: null };
  });
