import CustomerDetailPage from '@/features/sales/components/customer-detail-page';

export const metadata = {
  title: 'Customer'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <CustomerDetailPage id={id} />;
}
