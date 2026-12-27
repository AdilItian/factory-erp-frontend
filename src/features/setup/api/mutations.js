import { createMutationHook } from '@/lib/create-mutation-hook';
import setupService from './service';

export const useCreateSetupRowMutation = createMutationHook(setupService.createRow);
export const useUpdateSetupRowMutation = createMutationHook(setupService.updateRow);
export const useDeleteSetupRowMutation = createMutationHook(setupService.deleteRow);
export const useCreateSerialRunMutation = createMutationHook(setupService.createSerialRun);
