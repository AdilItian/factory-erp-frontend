import { useInvoicesListQuery } from '@/features/finance/api/queries';
import { useMaterialRequestQuery } from '@/features/material-requests/api/queries';
import { useOrderTrackingQuery, useSalesOrderDetailQuery } from '@/features/sales/api/queries';
import { STEPS } from '../constants/steps';
import { useWalkthrough } from './use-walkthrough';

/** Reads how far the followed order has got, and which step comes next. */
export function useStory() {
  const { orderId, hasSeenResult } = useWalkthrough();
  const orderQuery = useSalesOrderDetailQuery(orderId);
  const trackingQuery = useOrderTrackingQuery(orderId);
  const job = trackingQuery.data?.workOrders?.[0];
  const requestQuery = useMaterialRequestQuery(job?.request?.id);
  const invoicesQuery = useInvoicesListQuery({ salesOrderId: orderId ?? 'none' });

  const order = orderId ? orderQuery.data : undefined;
  const story = {
    order,
    job,
    request: requestQuery.data,
    purchases: requestQuery.data?.purchaseOrders ?? [],
    // The list keeps the last order's rows while it loads.
    invoice: invoicesQuery.data?.items?.find((row) => row.salesOrderId === orderId),
    hasSeenResult
  };
  const isLoading =
    Boolean(orderId) && [orderQuery, trackingQuery, invoicesQuery].some((query) => query.isLoading);
  const isWaitingForRequest = Boolean(job?.request) && requestQuery.isLoading;

  const steps = STEPS.map((step) => {
    const isNeeded = !order || !step.isNeeded || step.isNeeded(story);
    return { ...step, isNeeded, isDone: order ? isNeeded && Boolean(step.isDone(story)) : false };
  });
  const index = steps.findIndex((step) => step.isNeeded && !step.isDone);
  return {
    story,
    steps,
    index,
    current: steps[index] ?? null,
    previous: steps.slice(0, Math.max(index, 0)).findLast((step) => step.isDone) ?? null,
    isLost: Boolean(orderId) && orderQuery.isError,
    isLoading: isLoading || isWaitingForRequest
  };
}
