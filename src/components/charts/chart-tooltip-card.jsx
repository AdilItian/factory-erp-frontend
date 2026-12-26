import { Swatch } from './swatch';

/** Tooltip shared by every chart. Recharts passes `active`, `payload` and `label`. */
export function ChartTooltipCard({ active, payload, label, formatLabel, formatValue }) {
  if (!active || !payload?.length) return null;
  return (
    <div className='bg-popover text-popover-foreground min-w-36 rounded-md border px-3 py-2 text-sm shadow-md'>
      {formatLabel ? <p className='mb-1 font-semibold'>{formatLabel(label)}</p> : null}
      <ul className='space-y-1'>
        {payload.map((entry) => (
          <li key={entry.dataKey ?? entry.name} className='flex items-center gap-2'>
            <Swatch color={entry.payload?.fill ?? entry.color} />
            <span className='text-muted-foreground flex-1'>{entry.name}</span>
            <span className='font-medium tabular-nums'>{formatValue(entry.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
