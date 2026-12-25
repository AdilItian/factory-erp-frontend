import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, patch, post, remove } from '@/lib/api-request';

const { POS } = API_ENDPOINTS;

const posService = {
  getOutlets: () => getOne(POS.OUTLETS),
  getSellableItems: (locationId) => getOne(POS.CATALOG, { locationId }),

  getSales: (params) => getList(POS.SALES, params),
  getSale: (id) => getOne(POS.SALE(id)),
  createSale: (payload) => post(POS.SALES, payload),
  voidSale: (id) => post(POS.VOID(id)),
  async findSaleByCode(code) {
    const wanted = String(code ?? '')
      .trim()
      .toUpperCase();
    if (!wanted) return null;
    const { items } = await getList(POS.SALES, { code: wanted, status: 'COMPLETED', limit: 1 });
    return items[0] ?? null;
  },

  getReturns: (params) => getList(POS.RETURNS, params),
  getReturn: (id) => getOne(POS.RETURN(id)),
  createReturn: (payload) => post(POS.RETURNS, payload),
  updateReturn: (id, payload) => patch(POS.RETURN(id), payload),
  deleteReturn: (id) => remove(POS.RETURN(id)),
  addReturnLine: (id, payload) => post(POS.RETURN_LINES(id), payload),
  removeReturnLine: (id, lineId) => remove(POS.RETURN_LINE(id, lineId)),
  completeReturn: (id) => post(POS.RETURN_REFUND(id))
};

export default posService;
