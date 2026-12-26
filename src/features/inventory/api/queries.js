import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import { inventoryKeys } from '@/lib/query-keys';
import inventoryService from './service';

export const onHandQueryOptions = (filters = { page: 1, limit: 20 }) =>
  queryOptions({
    queryKey: inventoryKeys.onHand(filters),
    placeholderData: keepPreviousData,
    queryFn: () => inventoryService.getOnHand(filters)
  });

export const ledgerQueryOptions = (filters = { page: 1, limit: 50 }) =>
  queryOptions({
    queryKey: inventoryKeys.ledger(filters),
    placeholderData: keepPreviousData,
    queryFn: () => inventoryService.getLedger(filters)
  });

export function useOnHandQuery(filters, options) {
  return useQuery({
    ...onHandQueryOptions(filters),
    ...options
  });
}

export function useLedgerQuery(filters, options) {
  return useQuery({
    ...ledgerQueryOptions(filters),
    ...options
  });
}

export function useBatchesQuery(filters) {
  return useQuery({
    queryKey: inventoryKeys.batches(filters),
    placeholderData: keepPreviousData,
    queryFn: () => inventoryService.getBatches(filters)
  });
}

export function useBatchTraceQuery(id) {
  return useQuery({
    queryKey: inventoryKeys.trace(id),
    queryFn: () => inventoryService.getBatchTrace(id)
  });
}
