import { Switch } from '@/components/ui/switch';

/** Hides every other menu while one module is being worked on. */
export function ModuleSwitch({ title, checked, onChange }) {
  return (
    <label className='hover:bg-sidebar-accent flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2'>
      <span className='text-sm font-medium'>Show {title} only</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}
