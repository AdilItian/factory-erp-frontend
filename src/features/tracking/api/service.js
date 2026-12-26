import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getOne } from '@/lib/api-request';

const trackingService = {
  getSchedule: () => getOne(API_ENDPOINTS.PLANNING.ORDER_SCHEDULE)
};

export default trackingService;
