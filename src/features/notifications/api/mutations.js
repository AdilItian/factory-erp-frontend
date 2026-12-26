import { createMutationHook } from '@/lib/create-mutation-hook';
import notificationsService from './service';

export const useMarkReadMutation = createMutationHook(notificationsService.markRead);
export const useMarkAllReadMutation = createMutationHook(() => notificationsService.markAllRead());
