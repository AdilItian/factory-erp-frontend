'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { AlertModal } from '@/components/modal/alert-modal';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { getAuthUser } from '@/features/auth/utils/get-auth-user';
import { clearAuthData } from '@/lib/auth-storage';
import { PATHS } from '@/lib/pages-path';
import { isDemoMode } from '@/lib/variables';
import { DEMO_ROLES } from '../utils/demo-roles';
import { useDemoRole } from '../utils/use-demo-role';
import { ResetDemoDialog } from './reset-demo-dialog';

const initials = (name = '') =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export function AccountMenu() {
  const router = useRouter();
  const [resetOpen, setResetOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const { role, setRole } = useDemoRole();
  const name = isDemoMode ? role.user.fullName : getAuthUser().name;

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
          <Avatar className='size-9'>
            <AvatarFallback className='bg-accent text-primary text-sm font-semibold'>
              {initials(name)}
            </AvatarFallback>
          </Avatar>
          <span className='min-w-0 flex-1 text-left leading-tight'>
            <span className='block truncate text-sm font-semibold'>{name}</span>
            {isDemoMode ? (
              <span className='text-muted-foreground block text-xs font-normal'>{role.label}</span>
            ) : null}
          </span>
          <Icons.chevronsUpDown className='text-muted-foreground size-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent side='top' align='start' className='w-72'>
          {isDemoMode ? (
            <>
              <DropdownMenuRadioGroup value={role.id} onValueChange={setRole}>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>See the system as</DropdownMenuLabel>
                </DropdownMenuGroup>
                {DEMO_ROLES.map((option) => (
                  <DropdownMenuRadioItem key={option.id} value={option.id} closeOnClick>
                    <span>
                      <span className='block font-medium'>{option.label}</span>
                      <span className='text-muted-foreground block text-xs'>
                        {option.description}
                      </span>
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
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
