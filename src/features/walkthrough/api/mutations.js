import { createMutationHook } from '@/lib/create-mutation-hook';
import walkthroughService from './service';

export const useRunStepMutation = createMutationHook(walkthroughService.runStep);
