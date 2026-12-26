import axios, { AxiosError } from 'axios';
import variables from '@/lib/variables';
import { currentPerson } from '@/features/demo-mode/utils/use-demo-role';

const LATENCY = 60;

export function usesMockData(url = '') {
  if (variables.DATA_SOURCE === 'live') return false;
  const [root] = url.replace(/^\//, '').split(/[/?]/);
  return !variables.LIVE_MODULES.includes(root);
}

async function answerFromMock(config) {
  const { handleMockRequest } = await import('@/mocks/browser');
  await new Promise((resolve) => setTimeout(resolve, LATENCY));

  const { status, data } = handleMockRequest({
    method: config.method,
    path: config.url,
    query: config.params,
    body: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
    actor: currentPerson().name
  });
  const response = { data, status, statusText: '', headers: {}, config, request: null };
  if (status < 400) return response;
  throw new AxiosError(data.message, AxiosError.ERR_BAD_REQUEST, config, null, response);
}

/** Axios adapter: the only place that decides between sample data and the backend. */
export function dataSourceAdapter(config) {
  if (usesMockData(config.url)) return answerFromMock(config);
  return axios.getAdapter(axios.defaults.adapter)(config);
}
