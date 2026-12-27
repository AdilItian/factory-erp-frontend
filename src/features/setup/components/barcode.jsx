import { code128 } from '../utils/code-128';

/** Empty space scanners need on both sides, in narrow units. */
const QUIET = 10;

export function Barcode({ value, className }) {
  const code = code128(value);
  if (!code) return null;
  return (
    <svg
      viewBox={`0 0 ${code.width + QUIET * 2} 10`}
      preserveAspectRatio='none'
      shapeRendering='crispEdges'
      role='img'
      aria-label={`Barcode ${value}`}
      className={className}
    >
      {code.bars.map((bar) => (
        <rect key={bar.x} x={bar.x + QUIET} width={bar.width} height='10' fill='currentColor' />
      ))}
    </svg>
  );
}
