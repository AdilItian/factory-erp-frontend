import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getOne } from '@/lib/api-request';

const searchService = {
  search: (q) => getOne(API_ENDPOINTS.SEARCH, { q })
};

export default searchService;
