import { Barcode } from './barcode';

function Label({ label, size }) {
  return (
    <div
      className='flex break-inside-avoid flex-col items-center justify-center overflow-hidden border border-neutral-300 bg-white text-center text-black print:border-transparent'
      style={{ width: `${size.width}mm`, height: `${size.height}mm`, padding: '1.5mm' }}
    >
      <p className='w-full truncate text-[8pt] leading-tight font-semibold'>{label.name}</p>
      <Barcode value={label.code} className='my-[1mm] min-h-0 w-full flex-1' />
      <p className='text-[7pt] leading-tight tabular-nums'>{label.code}</p>
      {label.price ? <p className='text-[9pt] leading-tight font-bold'>{label.price}</p> : null}
    </div>
  );
}

/** Labels at their real size. `labels`: `{ id, name, code, price }`. */
export function LabelSheet({ labels, size }) {
  return (
    <div className='flex flex-wrap gap-[2mm]'>
      {labels.map((label) => (
        <Label key={label.id} label={label} size={size} />
      ))}
    </div>
  );
}
