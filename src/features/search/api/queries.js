import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { insightKeys } from '@/lib/query-keys';
import searchService from './service';

export function useSearchQuery(text) {
  return useQuery({
    queryKey: insightKeys.search(text),
    queryFn: () => searchService.search(text),
    enabled: text.length > 1,
    placeholderData: keepPreviousData
  });
}
