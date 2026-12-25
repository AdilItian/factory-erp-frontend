import ItemDetailPage from '@/features/items/components/item-detail-page';

export const metadata = {
  title: 'Item'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <ItemDetailPage id={id} />;
}
