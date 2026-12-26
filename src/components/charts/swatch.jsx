/** The coloured key beside a label. Text itself never takes the series colour. */
export function Swatch({ color }) {
  return (
    <svg viewBox='0 0 10 10' className='size-2.5 shrink-0' aria-hidden>
      <rect width='10' height='10' rx='2' fill={color} />
    </svg>
  );
}
