import { useQuery } from '@tanstack/react-query';
import { insightKeys } from '@/lib/query-keys';
import overviewService from './service';

export function useOverviewQuery() {
  return useQuery({
    queryKey: insightKeys.overview(),
    queryFn: () => overviewService.getOverview()
  });
}
