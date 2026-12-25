import { listRows } from '@/lib/list-rows';

/** Search, filters and paging for a short list the server sends in one piece. */
export function useLocalList(query, list) {
  return { ...query, data: query.data ? listRows(query.data, list.filters) : undefined };
}
