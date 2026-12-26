import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { materialRequestKeys } from '@/lib/query-keys';
import materialRequestsService from './service';

export function useMaterialRequestsQuery(filters) {
  return useQuery({
    queryKey: materialRequestKeys.list(filters),
    queryFn: () => materialRequestsService.getRequests(filters),
    placeholderData: keepPreviousData
  });
}

export function useMaterialRequestQuery(id) {
  return useQuery({
    queryKey: materialRequestKeys.detail(id),
    queryFn: () => materialRequestsService.getRequest(id),
    enabled: Boolean(id)
  });
}
