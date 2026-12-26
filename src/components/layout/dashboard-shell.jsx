'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Header } from '@/components/layout/header';
import PageContainer from '@/components/layout/page-container';
import { QuickView } from '@/features/quick-view/components/quick-view';
import { LinkButton } from '@/components/ui/link-button';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { canOpenPath } from '@/lib/access';
import { getAccessToken } from '@/lib/auth-storage';
import { isDemoMode } from '@/lib/variables';

const noSubscription = () => () => {};

/** Role and sample data live in the browser, so the server renders nothing to compare against. */
function useIsBrowser() {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  );
}

function NotInThisView({ role }) {
  return (
    <PageContainer pageTitle='This page is not part of your view'>
      <p className='text-muted-foreground mb-4 max-w-prose'>
        The {role.label.toLowerCase()} view does not include it. Switch to another view from your
        name at the bottom of the menu, or go back to the dashboard.
      </p>
      <div>
        <LinkButton href='/dashboard/overview'>Go to dashboard</LinkButton>
      </div>
    </PageContainer>
  );
}

function ShellContent({ children }) {
  const pathname = usePathname();
  const { role, setRole } = useDemoRole();

  useEffect(() => {
    if (isDemoMode && !getAccessToken()) setRole(role.id);
  }, [role.id, setRole]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header />
        {canOpenPath(role.id, pathname) ? children : <NotInThisView role={role} />}
      </SidebarInset>
      <QuickView />
    </SidebarProvider>
  );
}

export function DashboardShell({ children }) {
  if (!useIsBrowser()) return <div className='bg-background min-h-svh' />;
  return <ShellContent>{children}</ShellContent>;
}
