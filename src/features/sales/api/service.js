import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, patch, post, remove } from '@/lib/api-request';

const { CUSTOMERS, DELIVERIES, SALES_ORDERS } = API_ENDPOINTS;

const salesService = {
  getCustomers: (params) => getList(CUSTOMERS.ALL, params),
  getCustomer: (id) => getOne(CUSTOMERS.BY_ID(id)),
  createCustomer: (payload) => post(CUSTOMERS.ALL, payload),
  updateCustomer: (id, payload) => patch(CUSTOMERS.BY_ID(id), payload),
  deleteCustomer: (id) => remove(CUSTOMERS.BY_ID(id)),

  getSalesOrders: (params) => getList(SALES_ORDERS.ALL, params),
  getSalesOrder: (id) => getOne(SALES_ORDERS.BY_ID(id)),
  createSalesOrder: (payload) => post(SALES_ORDERS.ALL, payload),
  updateSalesOrder: (id, payload) => patch(SALES_ORDERS.BY_ID(id), payload),
  deleteSalesOrder: (id) => remove(SALES_ORDERS.BY_ID(id)),
  addSalesOrderLine: (id, payload) => post(SALES_ORDERS.LINES(id), payload),
  removeSalesOrderLine: (id, lineId) => remove(SALES_ORDERS.LINE(id, lineId)),
  setSalesOrderStatus: (id, status) => patch(SALES_ORDERS.BY_ID(id), { status }),

  getTracking: (id) => getOne(SALES_ORDERS.TRACKING(id)),
  getDeliveries: (params) => getList(DELIVERIES.ALL, params),
  planProduction: (id) => post(SALES_ORDERS.PLAN(id)),
  deliver: (id, payload) => post(SALES_ORDERS.DELIVERIES(id), payload)
};

export default salesService;
