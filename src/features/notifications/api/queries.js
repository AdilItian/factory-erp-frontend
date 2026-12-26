import { useQuery } from '@tanstack/react-query';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { notificationKeys } from '@/lib/query-keys';
import notificationsService from './service';

const EVERYTHING = { limit: 100 };

/** Messages for the signed-in person, newest first. `isToDo` is true until someone handled it. */
export function useMyNotificationsQuery() {
  const { person } = useDemoRole();
  return useQuery({
    queryKey: notificationKeys.list(person.id, EVERYTHING),
    queryFn: () => notificationsService.getMine(EVERYTHING)
  });
}

/** `{ personId: count }`, for the menu that switches between people. */
export function useUnreadByPersonQuery() {
  return useQuery({
    queryKey: notificationKeys.unread(),
    queryFn: notificationsService.getUnreadByPerson
  });
}
