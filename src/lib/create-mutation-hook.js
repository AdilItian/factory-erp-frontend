import { useMutation } from '@tanstack/react-query';

/**
 * Turns a service call into a mutation hook. Refreshing the screens afterwards is
 * handled once for the whole app in lib/query-client.ts.
 */
export function createMutationHook(mutationFn) {
  return (options) => useMutation({ mutationFn, ...options });
}
