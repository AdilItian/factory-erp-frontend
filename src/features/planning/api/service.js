import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { getOne, post } from '@/lib/api-request';

const { PLANNING } = API_ENDPOINTS;

const planningService = {
  getMaterials: () => getOne(PLANNING.MATERIALS),
  checkBuild: (input) => getOne(PLANNING.BUILD_CHECK, input),
  draftPurchases: (lines) => post(PLANNING.PURCHASE_DRAFTS, { lines })
};

export default planningService;
