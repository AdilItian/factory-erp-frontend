import { useQuery } from '@tanstack/react-query';
import { insightKeys } from '@/lib/query-keys';
import alertsService from './service';

export function useAlertsQuery() {
  return useQuery({ queryKey: insightKeys.alerts(), queryFn: alertsService.getAlerts });
}
