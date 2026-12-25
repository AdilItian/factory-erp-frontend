'use client';

import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { PATHS } from '@/lib/pages-path';
import { DEMO_ROLES } from '../utils/demo-roles';
import { useDemoRole } from '../utils/use-demo-role';

export function DemoSignIn() {
  const router = useRouter();
  const { setRole } = useDemoRole();

  function openAs(roleId) {
    setRole(roleId);
    router.push(PATHS.REDIRECT_AFTER_LOGIN);
  }

  return (
    <div className='w-full max-w-md p-6'>
      <h1 className='text-3xl font-bold tracking-tight'>Factory ERP</h1>
      <p className='text-muted-foreground mt-2'>
        Choose whose view to open. You can switch at any time from your name at the bottom of the
        menu.
      </p>
      <ul className='bg-card mt-6 space-y-1 rounded-lg border p-2'>
        {DEMO_ROLES.map((role) => (
          <li key={role.id}>
            <button
              type='button'
              onClick={() => openAs(role.id)}
              className='hover:bg-accent focus-visible:bg-accent flex w-full items-center gap-4 rounded-md px-3 py-3 text-left outline-none'
            >
              <span className='flex-1'>
                <span className='block font-semibold'>{role.label}</span>
                <span className='text-muted-foreground block text-sm'>{role.description}</span>
              </span>
              <Icons.chevronRight className='text-muted-foreground size-4' />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
