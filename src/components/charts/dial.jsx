import { cn } from '@/lib/utils';

const RADIUS = 20;
const LENGTH = Math.PI * 2 * RADIUS;

/**
 * One share drawn as an arc. `half` is a gauge that fills left to right, otherwise a full ring.
 * The number beside it says the same, so it is hidden from screen readers.
 */
export function Dial({ percent, half = false, className }) {
  const size = half ? LENGTH / 2 : LENGTH;
  const filled = (Math.min(100, Math.max(0, percent)) / 100) * size;
  const arc = {
    cx: 25,
    cy: 25,
    r: RADIUS,
    fill: 'none',
    strokeWidth: 6,
    transform: `rotate(${half ? 180 : -90} 25 25)`
  };

  return (
    <svg
      viewBox={half ? '0 0 50 29' : '0 0 50 50'}
      className={cn('shrink-0', half ? 'h-10' : 'h-12', className)}
      aria-hidden
    >
      <circle {...arc} strokeDasharray={`${size} ${LENGTH}`} className='stroke-input/35' />
      <circle {...arc} strokeDasharray={`${filled} ${LENGTH}`} className='stroke-current' />
    </svg>
  );
}
