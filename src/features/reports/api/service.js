import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getOne } from '@/lib/api-request';

const reportsService = {
  getReport: (key, range) => getOne(API_ENDPOINTS.REPORTS.BY_KEY(key), range)
};

export default reportsService;
