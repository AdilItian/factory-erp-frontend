import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { insightKeys } from '@/lib/query-keys';
import activityService from './service';

export function useActivityQuery(filters) {
  return useQuery({
    queryKey: insightKeys.activity(filters),
    placeholderData: keepPreviousData,
    queryFn: () => activityService.getActivity(filters)
  });
}
