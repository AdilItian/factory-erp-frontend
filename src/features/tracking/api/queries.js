import { useQuery } from '@tanstack/react-query';
import { planningKeys } from '@/lib/query-keys';
import trackingService from './service';

export function useOrderScheduleQuery() {
  return useQuery({
    queryKey: planningKeys.orderSchedule(),
    queryFn: () => trackingService.getSchedule()
  });
}
