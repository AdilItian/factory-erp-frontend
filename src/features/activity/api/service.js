import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList } from '@/lib/api-request';

const activityService = {
  getActivity: (params) => getList(API_ENDPOINTS.ACTIVITY, params)
};

export default activityService;
