import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** A link that looks like a button. Use it whenever the click opens another page. */
export function LinkButton({ variant, size, className, children, ...props }) {
  return (
    <Link className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </Link>
  );
}
