import SalesOrderDetailPage from '@/features/sales/components/sales-order-detail-page';

export const metadata = {
  title: 'Sales order'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <SalesOrderDetailPage id={id} />;
}
