import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, post } from '@/lib/api-request';

const { MATERIAL_REQUESTS } = API_ENDPOINTS;

const materialRequestsService = {
  getRequests: (params) => getList(MATERIAL_REQUESTS.ALL, params),
  getRequest: (id) => getOne(MATERIAL_REQUESTS.BY_ID(id)),
  create: (payload) => post(MATERIAL_REQUESTS.ALL, payload),
  issue: (id, payload) => post(MATERIAL_REQUESTS.ISSUE(id), payload),
  askToBuy: (id) => post(MATERIAL_REQUESTS.ASK_TO_BUY(id)),
  buy: (id) => post(MATERIAL_REQUESTS.PURCHASE_ORDERS(id)),
  confirm: (id) => post(MATERIAL_REQUESTS.CONFIRM(id)),
  stop: (id, payload) => post(MATERIAL_REQUESTS.STOP(id), payload)
};

export default materialRequestsService;
