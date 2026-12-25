import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, post } from '@/lib/api-request';

const { INVOICES, PAYMENTS } = API_ENDPOINTS;

const financeService = {
  getInvoices: (params) => getList(INVOICES.ALL, params),
  getInvoice: (id) => getOne(INVOICES.BY_ID(id)),
  payInvoice: (id, payload) => post(INVOICES.PAYMENTS(id), payload),
  getPayments: (params) => getList(PAYMENTS.ALL, params)
};

export default financeService;
