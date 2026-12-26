'use client';

import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useStory } from '../utils/use-story';
import { useWalkthrough } from '../utils/use-walkthrough';
import { CurrentStep } from './current-step';
import { StepList } from './step-list';
import { StoryResult } from './story-result';

function Frame({ children }) {
  return (
    <aside
      aria-label='Guided demo'
      className='bg-popover fixed right-3 bottom-3 left-3 z-40 rounded-xl border shadow-xl sm:left-auto sm:w-84 print:hidden'
    >
      {children}
    </aside>
  );
}

function Panel() {
  const [showAll, setShowAll] = useState(false);
  const { isSmall, toggleSize, close, restart } = useWalkthrough();
  const { story, steps, index, current, previous, isLoading, isLost } = useStory();
  const needed = steps.filter((step) => step.isNeeded);
  const done = needed.filter((step) => step.isDone).length;

  return (
    <Frame>
      <div className='flex items-center gap-1 py-2.5 pr-2 pl-5'>
        <h2 className='flex-1 text-sm font-semibold tabular-nums'>
          {current ? `Step ${index + 1} of ${steps.length}` : 'Guided demo'}
        </h2>
        <Button variant='ghost' size='sm' onClick={() => setShowAll((shown) => !shown)}>
          {showAll ? 'Hide steps' : 'All steps'}
        </Button>
        <Button
          variant='ghost'
          size='icon'
          className='size-8'
          aria-label={isSmall ? 'Make the demo panel larger' : 'Make the demo panel smaller'}
          aria-expanded={!isSmall}
          onClick={toggleSize}
        >
          {isSmall ? <Icons.chevronUp /> : <Icons.chevronDown />}
        </Button>
        <Button
          variant='ghost'
          size='icon'
          className='size-8'
          aria-label='Close the guided demo'
          onClick={close}
        >
          <Icons.close />
        </Button>
      </div>
      <div className='bg-muted mx-5 mb-4 h-1.5 overflow-hidden rounded-full'>
        <div
          className='bg-primary h-full rounded-full transition-[width] duration-500'
          style={{ width: `${(done / needed.length) * 100}%` }}
        />
      </div>
      {showAll ? <StepList steps={steps} currentId={current?.id} /> : null}
      {isSmall || showAll ? null : (
        <div className='max-h-[70vh] overflow-y-auto'>
          {previous && current ? (
            <p className='text-success mx-5 mb-4 flex items-center gap-2 text-sm font-medium'>
              <Icons.circleCheck className='size-4.5 shrink-0' />
              {previous.title}
            </p>
          ) : null}
          {isLost ? (
            <div className='space-y-4 px-5 pb-5'>
              <p className='text-sm'>
                The order this demo followed is gone, probably because the sample data was reset.
              </p>
              <Button onClick={restart}>Start a new order</Button>
            </div>
          ) : null}
          {isLoading ? <div className='bg-muted mx-5 mb-5 h-40 animate-pulse rounded-lg' /> : null}
          {!isLost && !isLoading && current ? (
            <CurrentStep key={current.id} step={current} story={story} />
          ) : null}
          {!isLost && !isLoading && !current ? <StoryResult story={story} steps={steps} /> : null}
        </div>
      )}
    </Frame>
  );
}

/** The guided demo: one order, passed from person to person. Follows the real records. */
export function WalkthroughPanel() {
  const isOpen = useWalkthrough((state) => state.isOpen);
  return isOpen ? <Panel /> : null;
}
