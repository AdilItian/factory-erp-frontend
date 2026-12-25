import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, post } from '@/lib/api-request';

const { INVENTORY } = API_ENDPOINTS;

const inventoryService = {
  getOnHand: (params) => getList(INVENTORY.ON_HAND, params),
  getLedger: (params) => getList(INVENTORY.LEDGER, params),
  getBatches: (params) => getList(INVENTORY.BATCHES, params),
  getBatchTrace: (id) => getOne(INVENTORY.BATCH_TRACE(id)),
  recordOpening: (payload) => post(INVENTORY.OPENING, payload),
  adjustStock: (payload) => post(INVENTORY.ADJUSTMENTS, payload)
};

export default inventoryService;
