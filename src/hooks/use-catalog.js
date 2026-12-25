'use client';

import { useMemo } from 'react';
import { useItemsOptionsQuery } from '@/features/items/api/queries';
import { useLocationsOptionsQuery } from '@/features/locations/api/queries';
import { useSuppliersOptionsQuery } from '@/features/purchasing/api/queries';
import { useStoresOptionsQuery } from '@/features/stores/api/queries';
import { isMaterial, isProduct } from '@/lib/item-types';

const NONE = [];

/** Master data that forms choose from. Cached, so every form shares one copy. */
export function useCatalog() {
  const { data: items = NONE } = useItemsOptionsQuery();
  const { data: locations = NONE } = useLocationsOptionsQuery();
  const { data: stores = NONE } = useStoresOptionsQuery();
  const { data: suppliers = NONE } = useSuppliersOptionsQuery();

  return useMemo(
    () => ({
      items,
      products: items.filter(isProduct),
      materials: items.filter(isMaterial),
      locations,
      stores,
      suppliers
    }),
    [items, locations, stores, suppliers]
  );
}
