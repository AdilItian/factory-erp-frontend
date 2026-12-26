const DAY = 86_400_000;
const MARGIN_DAYS = 1;
const LONG_RANGE_DAYS = 77;

const noon = (day) => new Date(`${day}T12:00:00`);
const between = (from, to) => Math.round((noon(to) - noon(from)) / DAY);

function shift(day, count) {
  const date = noon(day);
  date.setDate(date.getDate() + count);
  const two = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** One shared calendar for every row, so bars line up from order to order. */
export function createTimelineScale(rows, today) {
  const days = rows
    .flatMap((row) => [
      row.startedOn,
      row.dueDate,
      ...row.steps.flatMap((step) => [step.start, step.end])
    ])
    .concat(today)
    .filter(Boolean)
    .toSorted();
  const from = shift(days[0], -MARGIN_DAYS);
  const total = between(from, days.at(-1)) + 1 + MARGIN_DAYS;
  const percent = (count) => (count / total) * 100;

  const gap = total > LONG_RANGE_DAYS ? 14 : 7;
  const untilMonday = (8 - noon(from).getDay()) % 7;
  const weeks = [];
  for (let offset = untilMonday; offset < total - 2; offset += gap) {
    weeks.push({ day: shift(from, offset), x: percent(offset) });
  }

  return {
    weeks,
    /** Middle of a day, for lines and markers. */
    at: (day) => percent(between(from, day) + 0.5),
    /** A bar covers its first and last day in full. */
    span: (start, end) => ({
      x: percent(between(from, start)),
      width: percent(between(start, end) + 1)
    })
  };
}
