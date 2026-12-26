'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { isDemoMode } from '@/lib/variables';
import { useWalkthrough } from '../utils/use-walkthrough';

export function WalkthroughButton() {
  const { isOpen, open } = useWalkthrough();
  const { setOpenMobile } = useSidebar();
  if (!isDemoMode || isOpen) return null;
  return (
    <Button
      variant='outline'
      className='h-10 w-full justify-start gap-3 px-3'
      onClick={() => {
        setOpenMobile(false);
        open();
      }}
    >
      <Icons.sparkles className='text-primary size-4.5' />
      Guided demo
    </Button>
  );
}
