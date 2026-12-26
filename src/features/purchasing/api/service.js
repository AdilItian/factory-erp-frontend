import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, patch, post, remove } from '@/lib/api-request';

const { PURCHASE_ORDERS, SUPPLIERS } = API_ENDPOINTS;

const purchasingService = {
  getSuppliers: (params) => getList(SUPPLIERS.ALL, params),
  getSupplier: (id) => getOne(SUPPLIERS.BY_ID(id)),
  createSupplier: (payload) => post(SUPPLIERS.ALL, payload),
  updateSupplier: (id, payload) => patch(SUPPLIERS.BY_ID(id), payload),
  deleteSupplier: (id) => remove(SUPPLIERS.BY_ID(id)),

  getPurchaseOrders: (params) => getList(PURCHASE_ORDERS.ALL, params),
  getPurchaseOrder: (id) => getOne(PURCHASE_ORDERS.BY_ID(id)),
  createPurchaseOrder: (payload) => post(PURCHASE_ORDERS.ALL, payload),
  updatePurchaseOrder: (id, payload) => patch(PURCHASE_ORDERS.BY_ID(id), payload),
  deletePurchaseOrder: (id) => remove(PURCHASE_ORDERS.BY_ID(id)),
  addPurchaseOrderLine: (id, payload) => post(PURCHASE_ORDERS.LINES(id), payload),
  removePurchaseOrderLine: (id, lineId) => remove(PURCHASE_ORDERS.LINE(id, lineId)),
  setPurchaseOrderStatus: (id, status) => patch(PURCHASE_ORDERS.BY_ID(id), { status }),

  receive: (id, payload) => post(PURCHASE_ORDERS.RECEIVE(id), payload),
  pay: (id, payload) => post(PURCHASE_ORDERS.PAYMENTS(id), payload)
};

export default purchasingService;
