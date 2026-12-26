'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { getAuthUser } from '@/features/auth/utils/get-auth-user';
import { clearAuthData } from '@/lib/auth-storage';
import { PATHS } from '@/lib/pages-path';
import { isDemoMode } from '@/lib/variables';
import { useDemoRole } from '../utils/use-demo-role';
import { PersonAvatar } from './person-avatar';
import { PersonMenu } from './person-menu';
import { ResetDemoDialog } from './reset-demo-dialog';

export function AccountMenu() {
  const router = useRouter();
  const [resetOpen, setResetOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const { person } = useDemoRole();
  const name = isDemoMode ? person.name : getAuthUser().name;

  function signOut() {
    clearAuthData();
    router.push(PATHS.REDIRECT_AFTER_LOGOUT);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant='ghost' className='h-13 w-full justify-start gap-3 px-2' />}
        >
          <PersonAvatar name={name} />
          <span className='min-w-0 flex-1 text-left leading-tight'>
            <span className='block truncate text-sm font-semibold'>{name}</span>
            {isDemoMode ? (
              <span className='text-muted-foreground block text-xs font-normal'>{person.job}</span>
            ) : null}
          </span>
          <Icons.chevronsUpDown className='text-muted-foreground size-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent side='top' align='start' className='w-72'>
          {isDemoMode ? (
            <>
              <div className='max-h-[min(26rem,60vh)] overflow-y-auto'>
                <PersonMenu />
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setResetOpen(true)}>
                <Icons.refund />
                Reset demo data
              </DropdownMenuItem>
            </>
          ) : null}
          <DropdownMenuItem onClick={() => setSignOutOpen(true)}>
            <Icons.logout />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ResetDemoDialog open={resetOpen} onClose={() => setResetOpen(false)} />
      <AlertModal
        isOpen={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={signOut}
        loading={false}
        title='Sign out?'
        description='You will go back to the sign-in page. Your saved work stays as it is.'
        confirmLabel='Sign out'
      />
    </>
  );
}
