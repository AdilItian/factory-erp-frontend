import { createMutationHook } from '@/lib/create-mutation-hook';
import planningService from './service';

export const useDraftPurchasesMutation = createMutationHook(planningService.draftPurchases);
