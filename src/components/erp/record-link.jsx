'use client';

import Link from 'next/link';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { canOpenPath } from '@/lib/access';
import { recordHref } from '@/lib/record-links';
import { cn } from '@/lib/utils';

/** Links to a record's page, or shows plain text when this role cannot open it. */
export function RecordLink({ entity, id, children, className }) {
  const { role } = useDemoRole();
  const href = recordHref(entity, id);

  if (!href || !canOpenPath(role.id, href)) {
    return <span className={className}>{children}</span>;
  }
  return (
    <Link
      href={href}
      className={cn('text-primary font-medium underline-offset-4 hover:underline', className)}
    >
      {children}
    </Link>
  );
}
