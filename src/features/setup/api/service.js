import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, patch, post, remove } from '@/lib/api-request';

const { SETUP } = API_ENDPOINTS;

const setupService = {
  getRows: (list, params) => getList(SETUP.LIST(list), params),
  createRow: ({ list, payload }) => post(SETUP.LIST(list), payload),
  updateRow: ({ list, id, payload }) => patch(SETUP.ROW(list, id), payload),
  deleteRow: ({ list, id }) => remove(SETUP.ROW(list, id)),
  getOptions: (tables) => getOne(SETUP.OPTIONS, { tables: tables.join(',') }),
  getCounts: (tables) => getOne(SETUP.COUNTS, { tables: tables.join(',') }),
  getSerialRuns: (params) => getList(SETUP.SERIAL_RUNS, params),
  createSerialRun: (payload) => post(SETUP.SERIAL_RUNS, payload)
};

export default setupService;
