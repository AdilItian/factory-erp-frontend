import { formatShortDay, plural } from '@/lib/format-values';

const range = ({ start, end }) =>
  start === end ? formatShortDay(start) : `${formatShortDay(start)} to ${formatShortDay(end)}`;

/** When a step happened, or when it should. */
export function stepDates(step) {
  if (step.state === 'DONE') return range(step);
  if (step.state === 'ACTIVE') {
    return `Started ${formatShortDay(step.start)}, ready ${formatShortDay(step.end)}`;
  }
  return `Expected ${range(step)}`;
}

export function stepProgress(step) {
  if (step.state === 'DONE') return 'Done';
  return step.state === 'ACTIVE' ? `${step.percent}% done` : 'Not started';
}

/** The furthest step that has work in it now, and what follows. */
export function whereIsIt(steps) {
  const now = steps.findLast((step) => step.state === 'ACTIVE');
  const upcoming = steps.find(
    (step, index) => step.state === 'PLANNED' && (!now || index > steps.indexOf(now))
  );
  if (now) return { now: now.label, next: upcoming?.label };
  if (upcoming) return { now: `Waiting for ${upcoming.label.toLowerCase()}`, next: null };
  return { now: 'Delivered', next: null };
}

export function spareText({ outlook, spareDays }) {
  if (spareDays === null) return null;
  if (spareDays === 0) return 'On the due date';
  const days = plural(Math.abs(spareDays), 'day');
  if (spareDays > 0) return `${days} early`;
  return outlook === 'DELIVERED' ? `${days} late` : `${days} after due date`;
}
