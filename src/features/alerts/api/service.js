import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getOne } from '@/lib/api-request';

const alertsService = {
  getAlerts: () => getOne(API_ENDPOINTS.ALERTS)
};

export default alertsService;
