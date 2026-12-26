import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getOne } from '@/lib/api-request';

const overviewService = {
  getOverview: () => getOne(API_ENDPOINTS.ANALYTICS.OVERVIEW)
};

export default overviewService;
