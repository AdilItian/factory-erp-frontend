import {
  MutationCache,
  QueryClient,
  defaultShouldDehydrateQuery,
  isServer
} from '@tanstack/react-query';

function makeQueryClient() {
  const client: QueryClient = new QueryClient({
    // Records are linked: receiving goods changes stock, orders, alerts and reports.
    // Refreshing whatever is on screen after any change keeps every page in step.
    mutationCache: new MutationCache({
      onSuccess: () => {
        void client.invalidateQueries();
      }
    }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000
      },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) || query.state.status === 'pending'
      }
    }
  });
  return client;
}

let browserQueryClient: QueryClient | undefined = undefined;

export function getQueryClient() {
  if (isServer) {
    return makeQueryClient();
  } else {
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}
