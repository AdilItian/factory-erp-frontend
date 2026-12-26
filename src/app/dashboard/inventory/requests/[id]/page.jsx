import RequestDetailPage from '@/features/material-requests/components/request-detail-page';

export const metadata = {
  title: 'Material request'
};

export default async function Page({ params }) {
  const { id } = await params;
  return <RequestDetailPage id={id} />;
}
