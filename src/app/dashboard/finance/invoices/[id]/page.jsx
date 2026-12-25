import InvoiceDetailPage from '@/features/finance/components/invoice-detail-page';

export const metadata = {
  title: 'Invoice'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <InvoiceDetailPage id={id} />;
}
