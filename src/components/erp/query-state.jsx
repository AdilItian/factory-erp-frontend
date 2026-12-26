'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getApiErrorMessage } from '@/lib/get-api-error-message';

function PageSkeleton() {
  return (
    <div className='space-y-4'>
      <Skeleton className='h-24 w-full' />
      <Skeleton className='h-64 w-full' />
    </div>
  );
}

/** Loading, error and empty states for anything drawn from one query. */
export function QueryState({
  query,
  isEmpty = false,
  emptyMessage = 'Nothing here yet.',
  skeleton = <PageSkeleton />,
  children
}) {
  if (query.isPending) return skeleton;
  if (query.isError) {
    return (
      <div className='flex flex-col items-start gap-3 py-8'>
        <p className='text-sm'>{getApiErrorMessage(query.error, 'This could not be loaded.')}</p>
        <Button variant='outline' size='sm' onClick={() => query.refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (isEmpty) return <p className='text-muted-foreground py-8 text-sm'>{emptyMessage}</p>;
  return typeof children === 'function' ? children(query.data) : children;
}
