import { cn } from '@/lib/utils';

const HEIGHT = 36;
const STEP = 12;

/** The shape of recent months beside a figure, latest one highlighted. The figure itself says the amount. */
export function MiniColumns({ values, className }) {
  const highest = Math.max(...values, 1);

  return (
    <svg
      viewBox={`0 0 ${values.length * STEP - 4} ${HEIGHT}`}
      className={cn('h-9 shrink-0', className)}
      aria-hidden
    >
      {values.map((value, index) => {
        const height = Math.max(3, (Math.max(0, value) / highest) * HEIGHT);
        return (
          <rect
            key={index}
            x={index * STEP}
            y={HEIGHT - height}
            width={8}
            height={height}
            rx={2}
            className={index === values.length - 1 ? 'fill-chart-1' : 'fill-input/45'}
          />
        );
      })}
    </svg>
  );
}
