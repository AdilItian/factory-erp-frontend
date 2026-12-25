import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { insightKeys } from '@/lib/query-keys';
import reportsService from './service';

/** `range`: `{ from, to }`, both optional. */
export function useReportQuery(key, range) {
  return useQuery({
    queryKey: insightKeys.report(key, range),
    queryFn: () => reportsService.getReport(key, range),
    placeholderData: keepPreviousData
  });
}
