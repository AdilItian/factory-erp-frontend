import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { PaymentSheet } from '@/components/erp/payment-sheet';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { toastResult } from '@/lib/toast-result';
import { usePayInvoiceMutation } from '../api/mutations';

function PayInvoiceSheet({ invoice, ...sheet }) {
  const { mutate, isPending } = usePayInvoiceMutation(
    toastResult({
      success: 'Payment recorded',
      error: 'The payment could not be recorded',
      onDone: () => sheet.onOpenChange(false)
    })
  );
  return (
    <PaymentSheet
      {...sheet}
      title={`Payment for ${invoice.code}`}
      due={invoice.due}
      isPending={isPending}
      onSubmit={(payload) => mutate({ id: invoice.id, payload })}
    />
  );
}

export function InvoiceActions({ invoice }) {
  const can = useCan();
  if (invoice.due <= 0 || !can('money.record')) return null;
  return (
    <FormSheetTrigger label='Record payment' icon='billing'>
      {(sheet) => <PayInvoiceSheet invoice={invoice} {...sheet} />}
    </FormSheetTrigger>
  );
}
