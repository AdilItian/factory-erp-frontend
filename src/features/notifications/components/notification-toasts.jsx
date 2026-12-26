'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { useOtherWindows } from '@/features/demo-mode/utils/use-other-windows';
import { recordHref } from '@/lib/record-links';
import { useMarkReadMutation } from '../api/mutations';
import { useMyNotificationsQuery } from '../api/queries';

const STAYS_FOR = 9000;

/** Shows a message on screen the moment it arrives, and the newest one after switching person. */
export function NotificationToasts() {
  const router = useRouter();
  const { person } = useDemoRole();
  const { data } = useMyNotificationsQuery();
  const { mutate: markRead } = useMarkReadMutation();
  const seen = useRef(null);
  useOtherWindows();

  useEffect(() => {
    if (!data) return;
    const { items } = data;
    const before = seen.current;
    seen.current = { personId: person.id, ids: new Set(items.map((row) => row.id)) };
    if (!before) return;

    const unread = items.filter((row) => !row.readAt);
    const isSamePerson = before.personId === person.id;
    if (!isSamePerson) toast.dismiss();
    const fresh = isSamePerson ? unread.filter((row) => !before.ids.has(row.id)) : unread;
    for (const row of fresh.slice(0, isSamePerson ? 3 : 1)) {
      toast.info(row.title, {
        id: row.id,
        description: row.message,
        duration: STAYS_FOR,
        action: {
          label: 'Open',
          onClick: () => {
            markRead(row.id);
            router.push(recordHref(row.entity, row.entityId));
          }
        }
      });
    }
  }, [data, person.id, markRead, router]);

  return null;
}
