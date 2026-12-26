import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { financeKeys } from '@/lib/query-keys';
import financeService from './service';

export function useInvoicesListQuery(filters) {
  return useQuery({
    queryKey: financeKeys.invoices(filters),
    placeholderData: keepPreviousData,
    queryFn: () => financeService.getInvoices(filters)
  });
}

export function useInvoiceQuery(id) {
  return useQuery({
    queryKey: financeKeys.invoice(id),
    queryFn: () => financeService.getInvoice(id)
  });
}

export function usePaymentsListQuery(filters) {
  return useQuery({
    queryKey: financeKeys.payments(filters),
    placeholderData: keepPreviousData,
    queryFn: () => financeService.getPayments(filters)
  });
}
