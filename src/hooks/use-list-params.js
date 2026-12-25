import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { fieldParams } from '@/lib/filter-fields';

const NO_FIELDS = [];
const PER_PAGE = 20;

function scopedKeys(keys, scope) {
  if (!scope) return undefined;
  return Object.fromEntries(keys.map((key) => [key, `${scope}.${key}`]));
}

/**
 * Search, filters and page of one list, kept in the URL so a view can be shared or reloaded.
 * `fields` come from `@/lib/filter-fields`. Give each list a `scope` when a page has several.
 */
export function useListParams({ fields = NO_FIELDS, perPage = PER_PAGE, scope } = {}) {
  const filterKeys = fields.flatMap(fieldParams);
  const parsers = {
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(perPage),
    q: parseAsString,
    ...Object.fromEntries(filterKeys.map((key) => [key, parseAsString]))
  };
  const [params, setParams] = useQueryStates(parsers, {
    urlKeys: scopedKeys(Object.keys(parsers), scope)
  });

  const search = params.q ?? '';
  const values = Object.fromEntries(
    filterKeys.filter((key) => params[key]).map((key) => [key, params[key]])
  );
  const noFilters = Object.fromEntries(filterKeys.map((key) => [key, null]));

  return {
    fields,
    page: params.page,
    perPage: params.perPage,
    search,
    values,
    setPage: (page) => void setParams({ page }),
    setPerPage: (next) => void setParams({ perPage: next, page: 1 }),
    setSearch: (value) => void setParams({ q: value || null, page: 1 }),
    /** Replaces every filter with the ones given. */
    setValues: (next) => void setParams({ ...noFilters, ...next, page: 1 }),
    clearAll: () => void setParams({ ...noFilters, q: null, page: 1 }),
    filters: {
      page: params.page,
      limit: params.perPage,
      ...values,
      ...(search.trim() ? { search: search.trim() } : {})
    }
  };
}
