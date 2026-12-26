'use client';

import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { canOpenPath } from '@/lib/access';
import { can } from '@/lib/permissions';
import { NEW_RECORDS } from '../constants/new-records';

/** Start any common record from anywhere, without going to its page first. */
export function QuickCreate() {
  const { role } = useDemoRole();
  const [current, setCurrent] = useState(null);
  const records = NEW_RECORDS.filter(
    ({ page, action }) => canOpenPath(role.id, page) && (!action || can(role.id, action))
  );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button className='h-10 w-full justify-between px-3' />}>
          Add new
          <Icons.add className='size-4.5' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='w-60'>
          {records.map((record) => {
            const Icon = Icons[record.icon];
            return (
              <DropdownMenuItem
                key={record.label}
                className='h-10'
                onClick={() => setCurrent(record)}
              >
                <Icon />
                {record.label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {current ? <current.Sheet open onOpenChange={() => setCurrent(null)} /> : null}
    </>
  );
}
