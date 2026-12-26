import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, post } from '@/lib/api-request';

const { NOTIFICATIONS } = API_ENDPOINTS;

const notificationsService = {
  getMine: (params) => getList(NOTIFICATIONS.ALL, params),
  getUnreadByPerson: () => getOne(NOTIFICATIONS.UNREAD),
  markRead: (id) => post(NOTIFICATIONS.READ(id)),
  markAllRead: () => post(NOTIFICATIONS.READ_ALL)
};

export default notificationsService;
