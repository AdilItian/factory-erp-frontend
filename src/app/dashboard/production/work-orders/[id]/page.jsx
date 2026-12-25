import WorkOrderDetailPage from '@/features/production/components/work-order-detail-page';

export const metadata = {
  title: 'Work order'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <WorkOrderDetailPage id={id} />;
}
