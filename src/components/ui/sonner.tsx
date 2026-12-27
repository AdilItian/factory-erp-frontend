'use client';

import type { ReactNode } from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

const STAYS_FOR = 3500;

function Mark({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'text-toast flex size-5.5 items-center justify-center rounded-full [&>svg]:size-3.5 [&>svg]:stroke-3',
        className
      )}
    >
      {children}
    </span>
  );
}

const ICONS: ToasterProps['icons'] = {
  success: (
    <Mark className='bg-toast-success'>
      <Icons.check />
    </Mark>
  ),
  error: (
    <Mark className='bg-toast-error'>
      <Icons.close />
    </Mark>
  ),
  warning: (
    <Mark className='bg-toast-warning'>
      <Icons.warning />
    </Mark>
  ),
  info: (
    <Mark className='bg-toast-info'>
      <Icons.notification />
    </Mark>
  ),
  loading: <Icons.spinner className='size-5 animate-spin' />
};

/**
 * Short messages, drawn like a phone's own: a compact bar at the top that is as wide as its text,
 * in the opposite colour of the page. Swipe it away, or point at it to keep it open.
 */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className='max-sm:inset-x-3! max-sm:w-auto!'
      position='top-center'
      offset={16}
      mobileOffset={12}
      gap={10}
      duration={STAYS_FOR}
      swipeDirections={['top', 'left', 'right']}
      icons={ICONS}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: cn(
            'bg-toast text-toast-foreground inset-x-0 mx-auto flex w-fit! max-w-full items-center gap-3 rounded-lg px-4 py-3',
            'font-sans text-sm shadow-xl shadow-black/25 select-none',
            // Messages waiting behind the newest one show only their edge.
            'data-[expanded=false]:data-[front=false]:*:opacity-0'
          ),
          icon: 'flex shrink-0 items-center justify-center',
          content: 'min-w-0 flex-1',
          title: 'leading-snug font-medium',
          description: 'text-toast-foreground/75 mt-0.5 leading-snug',
          actionButton:
            'bg-toast-foreground/15 hover:bg-toast-foreground/25 ml-1 h-8 shrink-0 cursor-pointer rounded-md px-3 text-sm font-semibold transition-colors'
        }
      }}
      {...props}
    />
  );
}

export { Toaster };
