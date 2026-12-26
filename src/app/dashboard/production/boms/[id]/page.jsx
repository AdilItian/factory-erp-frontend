import BomDetailPage from '@/features/production/components/bom-detail-page';

export const metadata = {
  title: 'Recipe'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <BomDetailPage id={id} />;
}
