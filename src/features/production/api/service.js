import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getList, getOne, patch, post, remove } from '@/lib/api-request';

const { BOM_TEMPLATES, BOMS, GATE_PASSES, PRODUCTION, WORK_CENTERS, WORK_ORDERS } = API_ENDPOINTS;

const WORK_ORDER_STEPS = {
  RELEASED: WORK_ORDERS.RELEASE,
  IN_PROGRESS: WORK_ORDERS.START,
  COMPLETED: WORK_ORDERS.COMPLETE,
  CANCELLED: WORK_ORDERS.CANCEL
};

const productionService = {
  getWorkCenters: (params) => getList(WORK_CENTERS.ALL, params),
  createWorkCenter: (payload) => post(WORK_CENTERS.ALL, payload),
  updateWorkCenter: (id, payload) => patch(WORK_CENTERS.BY_ID(id), payload),
  deleteWorkCenter: (id) => remove(WORK_CENTERS.BY_ID(id)),

  getBomTemplates: (params) => getList(BOM_TEMPLATES.ALL, params),
  getBomTemplate: (id) => getOne(BOM_TEMPLATES.BY_ID(id)),
  createBomTemplate: (payload) => post(BOM_TEMPLATES.ALL, payload),
  updateBomTemplate: (id, payload) => patch(BOM_TEMPLATES.BY_ID(id), payload),
  deleteBomTemplate: (id) => remove(BOM_TEMPLATES.BY_ID(id)),

  getBoms: (params) => getList(BOMS.ALL, params),
  getBom: (id) => getOne(BOMS.BY_ID(id)),
  createBom: (payload) => post(BOMS.ALL, payload),
  updateBom: (id, payload) => patch(BOMS.BY_ID(id), payload),
  deleteBom: (id) => remove(BOMS.BY_ID(id)),
  addBomLine: (id, payload) => post(BOMS.LINES(id), payload),
  removeBomLine: (id, lineId) => remove(BOMS.LINE(id, lineId)),

  getWorkOrders: (params) => getList(WORK_ORDERS.ALL, params),
  getWorkOrder: (id) => getOne(WORK_ORDERS.BY_ID(id)),
  createWorkOrder: (payload) => post(WORK_ORDERS.ALL, payload),
  updateWorkOrder: (id, payload) => patch(WORK_ORDERS.BY_ID(id), payload),
  deleteWorkOrder: (id) => remove(WORK_ORDERS.BY_ID(id)),
  setWorkOrderStatus: (id, status) => post(WORK_ORDER_STEPS[status](id)),
  getWorkOrderLogs: (id) => getList(WORK_ORDERS.LOGS(id)),
  recordOutput: (id, payload) => post(WORK_ORDERS.LOGS(id), payload),
  getBoard: () => getOne(PRODUCTION.BOARD),

  getGatePasses: (params) => getList(GATE_PASSES.ALL, params),
  getGatePass: (id) => getOne(GATE_PASSES.BY_ID(id)),
  createGatePass: (payload) => post(GATE_PASSES.ALL, payload),
  updateGatePass: (id, payload) => patch(GATE_PASSES.BY_ID(id), payload),
  deleteGatePass: (id) => remove(GATE_PASSES.BY_ID(id)),
  addGatePassLine: (id, payload) => post(GATE_PASSES.LINES(id), payload),
  removeGatePassLine: (id, lineId) => remove(GATE_PASSES.LINE(id, lineId)),
  setGatePassStatus: (id, status) =>
    post(status === 'ISSUED' ? GATE_PASSES.ISSUE(id) : GATE_PASSES.CLOSE(id))
};

export default productionService;
