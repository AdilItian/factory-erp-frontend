import { notFound } from 'next/navigation';
import SetupListPage from '@/features/setup/components/setup-list-page';
import { findSetupList } from '@/features/setup/constants/setup-lists';

export async function generateMetadata({ params }) {
  const { list } = await params;
  return { title: findSetupList(list)?.title ?? 'Setup' };
}

export default async function Page({ params }) {
  const { list } = await params;
  if (!findSetupList(list)) notFound();
  return <SetupListPage key={list} listKey={list} />;
}
