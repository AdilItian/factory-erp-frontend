import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { setupKeys } from '@/lib/query-keys';
import setupService from './service';

export const useSetupRowsQuery = (list, filters) =>
  useQuery({
    queryKey: setupKeys.list(list, filters),
    queryFn: () => setupService.getRows(list, filters),
    // Rows of another list have other columns, so only this list's own rows stay on screen.
    placeholderData: (previous, query) =>
      query?.queryKey[2] === list ? keepPreviousData(previous) : undefined
  });

/** What drop-downs offer, by table: `{ brands: [{ id, code, name, hint }] }`. */
export const useSetupOptionsQuery = (tables) =>
  useQuery({
    queryKey: setupKeys.options(tables),
    queryFn: () => setupService.getOptions(tables),
    enabled: tables.length > 0
  });

export const useSetupCountsQuery = (tables) =>
  useQuery({
    queryKey: setupKeys.counts(tables),
    queryFn: () => setupService.getCounts(tables)
  });

export const useSerialRunsQuery = (filters) =>
  useQuery({
    queryKey: setupKeys.serialRuns(filters),
    queryFn: () => setupService.getSerialRuns(filters),
    placeholderData: keepPreviousData
  });
