import BatchDetailPage from '@/features/inventory/components/batch-detail-page';

export const metadata = {
  title: 'Batch'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <BatchDetailPage id={id} />;
}
