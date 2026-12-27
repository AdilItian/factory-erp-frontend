'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Panel } from '@/components/erp/panel';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { canOpenPath } from '@/lib/access';
import { formatNumber } from '@/lib/format-values';
import { useSetupCountsQuery } from '../api/queries';
import { SETUP_ENTRIES, SETUP_GROUPS } from '../constants/setup-menu';

const COUNTED = SETUP_ENTRIES.map((entry) => entry.countKey).filter(Boolean);

const matches = (needle) => (entry) =>
  `${entry.title} ${entry.was} ${entry.description}`.toLowerCase().includes(needle);

function Entry({ entry, count }) {
  return (
    <li>
      <Link
        href={entry.href}
        className='hover:bg-accent flex h-full items-start gap-3 rounded-md px-3 py-2.5 transition-colors'
      >
        <span className='min-w-0 flex-1'>
          <span className='block text-sm font-medium'>{entry.title}</span>
          <span className='text-muted-foreground block text-sm'>{entry.description}</span>
        </span>
        {count === undefined ? null : (
          <span className='text-muted-foreground text-sm tabular-nums'>{formatNumber(count)}</span>
        )}
      </Link>
    </li>
  );
}

export default function SetupIndexPage() {
  const { role } = useDemoRole();
  const { data: counts = {} } = useSetupCountsQuery(COUNTED);
  const [search, setSearch] = useState('');
  const isMatch = matches(search.trim().toLowerCase());
  const groups = SETUP_GROUPS.map((group) => ({
    ...group,
    entries: group.entries.filter((entry) => canOpenPath(role.id, entry.href) && isMatch(entry))
  })).filter((group) => group.entries.length > 0);

  return (
    <PageContainer
      pageTitle='All setup'
      pageDescription='The lists your factory works with. Fill them in once and use them everywhere.'
    >
      <div className='relative mb-5 max-w-md'>
        <Icons.search className='text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2' />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Find a list, such as brand or tax'
          aria-label='Find a setup list'
          className='bg-card h-10 pl-9'
        />
      </div>
      {groups.length ? (
        <div className='space-y-5'>
          {groups.map((group) => (
            <Panel key={group.title} title={group.title}>
              <ul className='grid gap-1 px-2 pb-2 sm:grid-cols-2 xl:grid-cols-3'>
                {group.entries.map((entry) => (
                  <Entry key={entry.href} entry={entry} count={counts[entry.countKey]} />
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      ) : (
        <div className='flex flex-col items-start gap-3 py-8'>
          <p className='text-muted-foreground text-sm'>No list matches “{search}”.</p>
          <Button variant='outline' onClick={() => setSearch('')}>
            Show all
          </Button>
        </div>
      )}
    </PageContainer>
  );
}
