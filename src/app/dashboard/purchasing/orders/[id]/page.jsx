import PurchaseOrderDetailPage from '@/features/purchasing/components/purchase-order-detail-page';

export const metadata = {
  title: 'Purchase order'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <PurchaseOrderDetailPage id={id} />;
}
