import SupplierDetailPage from '@/features/purchasing/components/supplier-detail-page';

export const metadata = {
  title: 'Supplier'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <SupplierDetailPage id={id} />;
}
