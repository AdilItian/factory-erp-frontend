import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, patch, post, remove } from '@/lib/api-request';

const ENDPOINTS = {
  MRN: API_ENDPOINTS.MRNS,
  MIN: API_ENDPOINTS.MINS,
  MTN: API_ENDPOINTS.MATERIAL_TRANSFERS,
  MRR: API_ENDPOINTS.MATERIAL_RETURNS
};

const warehouseService = {
  list: (type, params) => getList(ENDPOINTS[type].ALL, params),
  get: (type, id) => getOne(ENDPOINTS[type].BY_ID(id)),
  create: (type, payload) => post(ENDPOINTS[type].ALL, payload),
  update: (type, id, payload) => patch(ENDPOINTS[type].BY_ID(id), payload),
  remove: (type, id) => remove(ENDPOINTS[type].BY_ID(id)),
  addLine: (type, id, payload) => post(ENDPOINTS[type].LINES(id), payload),
  removeLine: (type, id, lineId) => remove(ENDPOINTS[type].LINE(id, lineId)),
  setStatus: (type, id, status) => patch(ENDPOINTS[type].BY_ID(id), { status })
};

export default warehouseService;
