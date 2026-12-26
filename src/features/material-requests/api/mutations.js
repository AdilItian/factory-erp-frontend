import { createMutationHook } from '@/lib/create-mutation-hook';
import materialRequestsService from './service';

export const useCreateRequestMutation = createMutationHook(materialRequestsService.create);
export const useIssueRequestMutation = createMutationHook(({ id, lines }) =>
  materialRequestsService.issue(id, { lines })
);
export const useAskToBuyMutation = createMutationHook(materialRequestsService.askToBuy);
export const useBuyForRequestMutation = createMutationHook(materialRequestsService.buy);
export const useConfirmRequestMutation = createMutationHook(materialRequestsService.confirm);
export const useStopRequestMutation = createMutationHook(({ id, status, reason }) =>
  materialRequestsService.stop(id, { status, reason })
);
