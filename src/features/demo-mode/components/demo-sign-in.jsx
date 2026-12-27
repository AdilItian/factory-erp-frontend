'use client';

import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useWalkthrough } from '@/features/walkthrough/utils/use-walkthrough';
import { startPath } from '@/hooks/use-module-focus';
import { PEOPLE_BY_ROLE, personById } from '../utils/demo-people';
import { useDemoRole } from '../utils/use-demo-role';
import { PersonAvatar } from './person-avatar';

export function DemoSignIn() {
  const router = useRouter();
  const { setPerson } = useDemoRole();
  const { open: openWalkthrough } = useWalkthrough();

  function openAs(personId) {
    setPerson(personId);
    router.push(startPath(personById(personId).roleId));
  }

  return (
    <div className='w-full max-w-3xl p-6'>
      <h1 className='text-3xl font-bold tracking-tight'>Factory ERP</h1>
      <p className='text-muted-foreground mt-2 max-w-prose'>
        Choose who you are. Everyone sees their own work, and is told when a colleague needs them.
        You can switch at any time from the name at the bottom of the menu.
      </p>
      <Button
        className='mt-5 h-11 px-5'
        onClick={() => {
          openWalkthrough();
          openAs('user-7');
        }}
      >
        <Icons.sparkles className='size-4.5' />
        Start the guided demo
      </Button>
      <div className='mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-3'>
        {PEOPLE_BY_ROLE.map(({ role, people }) => (
          <section key={role.id}>
            <h2 className='text-sm font-semibold'>{role.label}</h2>
            <p className='text-muted-foreground text-sm'>{role.description}</p>
            <ul className='mt-2 space-y-1.5'>
              {people.map((person) => (
                <li key={person.id}>
                  <button
                    type='button'
                    onClick={() => openAs(person.id)}
                    className='bg-card hover:bg-accent focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-left outline-none focus-visible:ring-2'
                  >
                    <PersonAvatar name={person.name} />
                    <span className='min-w-0'>
                      <span className='block truncate text-sm font-semibold'>{person.name}</span>
                      <span className='text-muted-foreground block truncate text-sm'>
                        {person.job}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
