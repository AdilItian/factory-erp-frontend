import { formatTime } from '@/lib/format-values';
import { useActivityQuery } from '../api/queries';

const SHOWN = 6;

/** What was done to one record, newest first. */
export function RecordHistory({ entity, id }) {
  const { data, isPending } = useActivityQuery({ entity, entityId: id, limit: SHOWN });
  const rows = data?.items ?? [];

  if (isPending) return <div className='bg-muted h-16 animate-pulse rounded-md' />;
  if (!rows.length) {
    return <p className='text-muted-foreground text-sm'>No changes recorded yet.</p>;
  }
  return (
    <ol className='relative space-y-4 before:absolute before:inset-y-2 before:left-1.25 before:border-l'>
      {rows.map((row) => (
        <li key={row.id} className='relative pl-6'>
          <span
            aria-hidden
            className='bg-card border-muted-foreground absolute top-1.5 left-0 size-2.75 rounded-full border-2'
          />
          <p className='text-sm'>{row.message}</p>
          <p className='text-muted-foreground text-xs'>
            {row.actor}, {formatTime(row.at)}
          </p>
        </li>
      ))}
    </ol>
  );
}
