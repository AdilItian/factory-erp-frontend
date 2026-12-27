'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { StatusBadge } from '@/components/erp/status-badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { SETUP_ENTRIES } from '@/features/setup/constants/setup-menu';
import { useDebounce } from '@/hooks/use-debounce';
import { canOpenPath, sectionsForRole } from '@/lib/access';
import { recordHref } from '@/lib/record-links';
import { useSearchQuery } from '../api/queries';

function groupRows(rows, roleId) {
  const groups = new Map();
  for (const row of rows) {
    const href = recordHref(row.entity, row.id);
    if (!href || !canOpenPath(roleId, href)) continue;
    groups.set(row.group, [...(groups.get(row.group) ?? []), { ...row, href }]);
  }
  return [...groups];
}

function SearchResults({ text, onOpen }) {
  const { role } = useDemoRole();
  const query = useDebounce(text.trim(), 150);
  const { data = [], isFetching } = useSearchQuery(query);
  const isSearching = query.length > 1;

  const groups = useMemo(
    () => (isSearching ? groupRows(data, role.id) : []),
    [data, isSearching, role.id]
  );
  const pages = useMemo(() => {
    const all = sectionsForRole(role.id).flatMap((section) =>
      section.items.map((item) => ({ ...item, section: section.title }))
    );
    const needle = text.trim().toLowerCase();
    if (!needle) return all.slice(0, 6);
    const setup = SETUP_ENTRIES.filter(
      ({ href }) => href.startsWith('/dashboard/setup/') && canOpenPath(role.id, href)
    ).map(({ title, href, was }) => ({ title, url: href, section: 'Setup', was }));
    return [...all, ...setup].filter((item) =>
      `${item.title} ${item.section ?? ''} ${item.was ?? ''}`.toLowerCase().includes(needle)
    );
  }, [role.id, text]);

  return (
    <CommandList className='max-h-[60vh]'>
      <CommandEmpty>
        {isFetching ? 'Searching…' : 'No match. Try an order number, item, customer or supplier.'}
      </CommandEmpty>
      {groups.map(([group, rows]) => (
        <CommandGroup key={group} heading={group}>
          {rows.map((row) => (
            <CommandItem key={row.id} value={row.id} onSelect={() => onOpen(row.href)}>
              <span className='min-w-0 flex-1'>
                <span className='block truncate font-medium'>{row.title}</span>
                <span className='text-muted-foreground block truncate text-xs'>{row.subtitle}</span>
              </span>
              {row.status ? <StatusBadge status={row.status} /> : null}
            </CommandItem>
          ))}
        </CommandGroup>
      ))}
      {pages.length ? (
        <CommandGroup heading='Pages'>
          {pages.map((page) => (
            <CommandItem key={page.url} value={page.url} onSelect={() => onOpen(page.url)}>
              <span className='flex-1'>{page.title}</span>
              <span className='text-muted-foreground text-xs'>{page.section}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      ) : null}
    </CommandList>
  );
}

export function GlobalSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((value) => !value);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function changeOpen(next) {
    setOpen(next);
    if (!next) setText('');
  }

  return (
    <>
      <Button
        variant='outline'
        className='text-muted-foreground w-full justify-start gap-2 font-normal'
        onClick={() => setOpen(true)}
      >
        <Icons.search className='size-4' />
        <span className='flex-1 truncate text-left'>Search orders, items, customers…</span>
        <kbd className='bg-muted hidden rounded border px-1.5 text-xs sm:block'>⌘K</kbd>
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent className='top-[15%] translate-y-0 overflow-hidden p-0 sm:max-w-xl'>
          <DialogTitle className='sr-only'>Search everything</DialogTitle>
          <DialogDescription className='sr-only'>
            Find any order, item, batch, customer, supplier, invoice or page.
          </DialogDescription>
          <Command shouldFilter={false}>
            <CommandInput
              value={text}
              onValueChange={setText}
              placeholder='Order number, item, customer, supplier…'
            />
            <SearchResults
              text={text}
              onOpen={(href) => {
                changeOpen(false);
                router.push(href);
              }}
            />
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
