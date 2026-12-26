import Link from 'next/link';
import { Icons } from '@/components/icons';

export function BackLink({ href, children }) {
  return (
    <Link
      href={href}
      className='text-muted-foreground hover:text-foreground mb-2 inline-flex items-center gap-1 text-sm md:hidden print:hidden'
    >
      <Icons.chevronLeft className='size-4' />
      {children}
    </Link>
  );
}
