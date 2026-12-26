import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { planningKeys } from '@/lib/query-keys';
import planningService from './service';

export function useMaterialPlanQuery() {
  return useQuery({
    queryKey: planningKeys.materials(),
    queryFn: () => planningService.getMaterials()
  });
}

export function useBuildCheckQuery({ itemId, quantity, workOrderId }) {
  return useQuery({
    queryKey: planningKeys.buildCheck({ itemId, quantity, workOrderId }),
    queryFn: () => planningService.checkBuild({ itemId, quantity, workOrderId }),
    enabled: Boolean(itemId) && Number(quantity) > 0,
    placeholderData: keepPreviousData
  });
}
