import ReportPage from '@/features/reports/components/report-page';

export const metadata = {
  title: 'Report'
};

export default async function Page({ params }) {
  const { key: reportKey } = await params;
  return <ReportPage reportKey={reportKey} />;
}
