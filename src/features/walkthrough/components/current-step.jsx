'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import LoadingButton from '@/components/ui/loading-button';
import { PersonAvatar } from '@/features/demo-mode/components/person-avatar';
import { personById } from '@/features/demo-mode/utils/demo-people';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { useSwitchPerson } from '@/features/demo-mode/utils/use-switch-person';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { recordHref } from '@/lib/record-links';
import { useRunStepMutation } from '../api/mutations';
import { useWalkthrough } from '../utils/use-walkthrough';

function Detail({ icon, label, children }) {
  const Icon = Icons[icon];
  return (
    <p className='flex gap-2.5 text-sm'>
      <Icon className='text-primary mt-0.5 size-4 shrink-0' />
      <span>
        <span className='font-semibold'>{label}</span> {children}
      </span>
    </p>
  );
}

function hintFor({ step, isTheirTurn, firstName }) {
  if (!isTheirTurn) return `Continue as ${firstName} to see their screen.`;
  if (!step.press) return null;
  return `Press “${step.press}” on the page, or let the demo do it.`;
}

/** Who acts now, what they do and why, with a way to do it from here. */
export function CurrentStep({ step, story }) {
  const [isAsking, setIsAsking] = useState(false);
  const pathname = usePathname();
  const { person } = useDemoRole();
  const switchTo = useSwitchPerson();
  const { follow, finish } = useWalkthrough();
  const router = useRouter();
  const { mutate, isPending } = useRunStepMutation({
    onSuccess: (data) => {
      if (step.id !== 'order') return;
      follow(data.id);
      router.push(recordHref('salesOrders', data.id));
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'This step could not be done'));
    }
  });

  const actor = personById(step.personId);
  const firstName = actor.name.split(' ')[0];
  const page = step.page(story);
  const isTheirTurn = person.id === actor.id;
  const isThere = isTheirTurn && (!page || pathname === page);
  const hint = hintFor({ step, isTheirTurn, firstName });

  function run() {
    setIsAsking(false);
    if (!isThere) switchTo(actor.id, page);
    mutate({ stepId: step.id, story });
  }

  return (
    <div className='space-y-4 px-5 pb-5'>
      <div className='flex items-center gap-3'>
        <PersonAvatar name={actor.name} className='size-10' />
        <div className='min-w-0'>
          <p className='truncate text-sm font-semibold'>{actor.name}</p>
          <p className='text-muted-foreground text-sm'>{actor.job}</p>
        </div>
      </div>
      <div>
        <h3 className='text-base font-bold'>{step.title}</h3>
        <p className='mt-1 text-sm'>{step.text}</p>
      </div>
      <div className='bg-muted/60 space-y-2 rounded-lg p-3'>
        {step.tells ? (
          <Detail icon='notification' label='Gets a message:'>
            {step.tells}
          </Detail>
        ) : null}
        <Detail icon='trendingUp' label='Why it helps:'>
          {step.value}
        </Detail>
      </div>
      {hint ? <p className='text-muted-foreground text-sm'>{hint}</p> : null}
      <div className='flex gap-2'>
        {isThere ? null : (
          <Button className='flex-1' disabled={isPending} onClick={() => switchTo(actor.id, page)}>
            {isTheirTurn ? 'Open the page' : `Continue as ${firstName}`}
          </Button>
        )}
        {step.id === 'result' ? (
          isThere ? (
            <Button className='flex-1' onClick={finish}>
              Finish
            </Button>
          ) : null
        ) : (
          <LoadingButton
            type='button'
            className='flex-1'
            variant={isThere ? 'default' : 'outline'}
            isLoading={isPending}
            onClick={() => (step.confirm ? setIsAsking(true) : run())}
          >
            Do it for me
          </LoadingButton>
        )}
      </div>
      <AlertModal
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
        onConfirm={run}
        loading={isPending}
        confirmVariant='default'
        {...step.confirm}
      />
    </div>
  );
}
