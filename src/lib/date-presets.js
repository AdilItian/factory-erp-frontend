import { addDays, endOfMonth, format, startOfMonth, subDays, subMonths } from 'date-fns';

const day = (date) => format(date, 'yyyy-MM-dd');

/** Ready-made date ranges, worked out from today. */
export function datePresets(today = new Date()) {
  const thisMonth = startOfMonth(today);
  return [
    { value: 'month', label: 'This month', from: day(thisMonth), to: day(today) },
    {
      value: 'last-month',
      label: 'Last month',
      from: day(subMonths(thisMonth, 1)),
      to: day(subDays(thisMonth, 1))
    },
    { value: '30-days', label: 'Last 30 days', from: day(subDays(today, 29)), to: day(today) },
    { value: '90-days', label: 'Last 90 days', from: day(subDays(today, 89)), to: day(today) }
  ];
}

/** The same for dates still to come, such as due dates. */
export function upcomingPresets(today = new Date()) {
  return [
    { value: 'week', label: 'Next 7 days', from: day(today), to: day(addDays(today, 7)) },
    { value: '30-days', label: 'Next 30 days', from: day(today), to: day(addDays(today, 30)) },
    {
      value: 'month',
      label: 'This month',
      from: day(startOfMonth(today)),
      to: day(endOfMonth(today))
    },
    { value: 'past', label: 'Before today', from: '', to: day(subDays(today, 1)) }
  ];
}
