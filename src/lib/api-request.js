import apiClient from '@/lib/axios/api-client';
import { normalizePagedList, pageLimit, unwrapPayload } from '@/lib/normalize-list';

function withoutEmpty(params) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );
}

/** Shared request helpers, so services only say which endpoint they use. */
export async function getList(url, { page = 1, limit = 20, ...filters } = {}) {
  const params = { ...withoutEmpty(filters), page, limit: pageLimit(limit) };
  const res = await apiClient.get(url, { params });
  return normalizePagedList(res.data, params);
}

export async function getOne(url, params) {
  const res = await apiClient.get(url, { params: params ? withoutEmpty(params) : undefined });
  return unwrapPayload(res.data);
}

export async function post(url, payload = {}) {
  const res = await apiClient.post(url, payload);
  return unwrapPayload(res.data);
}

export async function patch(url, payload) {
  const res = await apiClient.patch(url, payload);
  return unwrapPayload(res.data);
}

export async function remove(url) {
  const res = await apiClient.delete(url);
  return unwrapPayload(res.data);
}
