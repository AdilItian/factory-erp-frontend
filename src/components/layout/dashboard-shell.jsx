'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Header } from '@/components/layout/header';
import PageContainer from '@/components/layout/page-container';
import { NotificationToasts } from '@/features/notifications/components/notification-toasts';
import { WalkthroughPanel } from '@/features/walkthrough/components/walkthrough-panel';
import { QuickView } from '@/features/quick-view/components/quick-view';
import { LinkButton } from '@/components/ui/link-button';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { useWalkthrough } from '@/features/walkthrough/utils/use-walkthrough';
import { cn } from '@/lib/utils';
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
    <PageContainer pageTitle='This page belongs to another role'>
      <p className='text-muted-foreground mb-4 max-w-prose'>
        It is not part of the {role.label.toLowerCase()} role. Switch to a colleague from the name
        at the bottom of the menu, or go back to the dashboard.
      </p>
      <div>
        <LinkButton href='/dashboard/overview'>Go to dashboard</LinkButton>
      </div>
    </PageContainer>
  );
}

function ShellContent({ children }) {
  const pathname = usePathname();
  const isGuided = useWalkthrough((state) => isDemoMode && state.isOpen && !state.isSmall);
  const { person, role, setPerson } = useDemoRole();

  useEffect(() => {
    if (isDemoMode && !getAccessToken()) setPerson(person.id);
  }, [person.id, setPerson]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className={cn(isGuided && 'xl:pr-87')}>
        <Header />
        {canOpenPath(role.id, pathname) ? children : <NotInThisView role={role} />}
      </SidebarInset>
      <QuickView />
      <NotificationToasts />
      {isDemoMode ? <WalkthroughPanel /> : null}
    </SidebarProvider>
  );
}

export function DashboardShell({ children }) {
  if (!useIsBrowser()) return <div className='bg-background min-h-svh' />;
  return <ShellContent>{children}</ShellContent>;
}
