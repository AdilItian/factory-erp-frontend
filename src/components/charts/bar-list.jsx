import { Progress } from '@/components/ui/progress';

/** Ranked amounts, longest first. `rows`: `{ key, label, value, hint }`; `label` may be a link. */
export function BarList({ rows, formatValue, emptyMessage = 'Nothing to show yet.' }) {
  const longest = Math.max(...rows.map((row) => row.value), 1);

  if (!rows.length) return <p className='text-muted-foreground text-sm'>{emptyMessage}</p>;
  return (
    <ul className='space-y-4'>
      {rows.map((row) => (
        <li key={row.key} className='space-y-1.5'>
          <div className='flex items-baseline justify-between gap-3 text-sm'>
            <span className='min-w-0 truncate'>{row.label}</span>
            <span className='shrink-0 tabular-nums'>
              <span className='font-medium'>{formatValue(row.value)}</span>
              {row.hint ? <span className='text-muted-foreground ml-2'>{row.hint}</span> : null}
            </span>
          </div>
          <Progress
            value={(Math.max(0, row.value) / longest) * 100}
            aria-label={`${formatValue(row.value)}`}
            className='text-foreground/65 h-2'
          />
        </li>
      ))}
    </ul>
  );
}
