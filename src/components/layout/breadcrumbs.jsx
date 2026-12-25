'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { pageForPath, sectionForPage } from '@/lib/access';

const HOME = '/dashboard/overview';

/** Where you are: home, the menu section, the page. On a record, the page links back to its list. */
export function Breadcrumbs() {
  const pathname = usePathname();
  const page = pageForPath(pathname);
  const section = sectionForPage(page);
  const isRecord = page && pathname !== page.url;

  return (
    <Breadcrumb className='hidden shrink-0 md:block'>
      <BreadcrumbList className='flex-nowrap text-sm'>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href={HOME} aria-label='Dashboard' />}>
            <Icons.dashboard className='size-4' />
          </BreadcrumbLink>
        </BreadcrumbItem>
        {section?.title ? (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>{section.title}</BreadcrumbItem>
          </>
        ) : null}
        {page ? (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {isRecord ? (
                <BreadcrumbLink render={<Link href={page.url} />}>{page.title}</BreadcrumbLink>
              ) : (
                <BreadcrumbPage className='font-medium'>{page.title}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </>
        ) : null}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
