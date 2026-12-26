import apiClient from '@/lib/axios/api-client';
import { getList } from '@/lib/api-request';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { unwrapPayload } from '@/lib/normalize-list';

class StoresService {
  getStores(params) {
    return getList(API_ENDPOINTS.STORES.ALL, params);
  }

  async getStore(id) {
    const res = await apiClient.get(API_ENDPOINTS.STORES.BY_ID(id));
    return unwrapPayload(res.data);
  }

  async createStore(payload) {
    const res = await apiClient.post(API_ENDPOINTS.STORES.ALL, payload);
    return res.data;
  }

  async updateStore(id, payload) {
    const res = await apiClient.patch(API_ENDPOINTS.STORES.BY_ID(id), payload);
    return res.data;
  }

  async deleteStore(id) {
    const res = await apiClient.delete(API_ENDPOINTS.STORES.BY_ID(id));
    return res.data;
  }

  async provisionStores(locationId) {
    const res = await apiClient.post(API_ENDPOINTS.STORES.PROVISION(locationId));
    return res.data;
  }
}

const storesService = new StoresService();
export default storesService;
