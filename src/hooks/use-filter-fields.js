'use client';

import { useLocationsOptionsQuery } from '@/features/locations/api/queries';
import { useItemsOptionsQuery } from '@/features/items/api/queries';
import { useSuppliersOptionsQuery } from '@/features/purchasing/api/queries';
import { useCustomersOptionsQuery } from '@/features/sales/api/queries';
import { useStoresOptionsQuery } from '@/features/stores/api/queries';
import { getEntityName, mapToOptions } from '@/lib/entity';
import { choiceField } from '@/lib/filter-fields';
import { isProduct } from '@/lib/item-types';

const NONE = [];
const byName = (rows) => mapToOptions(rows, getEntityName);

/** Filter fields whose choices are records, such as "Customer". */
export function useCustomerField() {
  const { data = NONE } = useCustomersOptionsQuery();
  return choiceField('customerId', 'Customer', byName(data));
}

export function useSupplierField() {
  const { data = NONE } = useSuppliersOptionsQuery();
  return choiceField('supplierId', 'Supplier', byName(data));
}

export function useStoreField(key = 'storeId', label = 'Store') {
  const { data = NONE } = useStoresOptionsQuery();
  return choiceField(key, label, byName(data));
}

export function useLocationField(label = 'Location') {
  const { data = NONE } = useLocationsOptionsQuery();
  return choiceField('locationId', label, byName(data));
}

export function useItemField() {
  const { data = NONE } = useItemsOptionsQuery();
  return choiceField('itemId', 'Item', byName(data));
}

export function useProductField() {
  const { data = NONE } = useItemsOptionsQuery();
  return choiceField('itemId', 'Product', byName(data.filter(isProduct)));
}
