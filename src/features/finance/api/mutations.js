import { createMutationHook } from '@/lib/create-mutation-hook';
import financeService from './service';

export const usePayInvoiceMutation = createMutationHook(({ id, payload }) =>
  financeService.payInvoice(id, payload)
);
