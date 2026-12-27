'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icons } from '@/components/icons';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  useSidebar
} from '@/components/ui/sidebar';
import { useAlertsQuery } from '@/features/alerts/api/queries';
import { useVisibleAlerts } from '@/features/alerts/components/alert-list';
import { useMyNotificationsQuery } from '@/features/notifications/api/queries';
import { AccountMenu } from '@/features/demo-mode/components/account-menu';
import { QuickCreate } from '@/features/quick-create/components/quick-create';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { WalkthroughButton } from '@/features/walkthrough/components/walkthrough-button';
import { useModuleFocus } from '@/hooks/use-module-focus';
import { pageForPath, sectionsForRole } from '@/lib/access';
import { ModuleSwitch } from './module-switch';
import { NavLink, NavSection } from './nav-items';
import { useOpenSection } from './use-open-section';

export function AppSidebar() {
  const pathname = usePathname();
  const { role } = useDemoRole();
  const { setOpenMobile } = useSidebar();
  const focus = useModuleFocus(role.id);
  const alertCount = useVisibleAlerts(useAlertsQuery().data).length;
  const messages = useMyNotificationsQuery().data?.items ?? [];
  const counts = {
    '/dashboard/alerts': alertCount,
    '/dashboard/inbox': messages.filter((row) => !row.readAt).length
  };
  const activeUrl = pageForPath(pathname)?.url;
  const [overview, ...allSections] = sectionsForRole(role.id);
  const sections = focus.isFocused
    ? allSections.filter((section) => section.id === focus.section.id)
    : allSections;
  const currentSection = sections.find((section) =>
    section.items.some((item) => item.url === activeUrl)
  );
  const [openId, toggle] = useOpenSection(focus.isFocused ? focus.section.id : currentSection?.id);
  const groups = [...new Set(sections.map((section) => section.group))];
  const closeOnMobile = () => setOpenMobile(false);

  return (
    <Sidebar variant='floating' className='print:hidden'>
      <SidebarHeader className='gap-4 px-3 pt-4 pb-2'>
        <Link
          href={focus.isFocused ? focus.home : '/dashboard/overview'}
          className='flex items-center gap-2.5 px-1'
        >
          <span className='bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg'>
            <Icons.factory className='size-4.5' />
          </span>
          <span className='text-base font-bold tracking-tight'>Factory ERP</span>
        </Link>
        {focus.isFocused ? null : <QuickCreate />}
      </SidebarHeader>
      <SidebarContent className='gap-1 py-2 [scrollbar-color:transparent_transparent] hover:[scrollbar-color:var(--border)_transparent]'>
        {focus.isFocused ? null : (
          <SidebarGroup>
            <SidebarMenu>
              {overview.items.map((item) => (
                <NavLink
                  key={item.url}
                  item={item}
                  isActive={item.url === activeUrl}
                  count={counts[item.url] ?? 0}
                  onNavigate={closeOnMobile}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
        {groups.map((group) => (
          <SidebarGroup key={group}>
            {focus.isFocused ? null : (
              <SidebarGroupLabel className='text-muted-foreground text-xs font-semibold'>
                {group}
              </SidebarGroupLabel>
            )}
            <SidebarMenu>
              {sections
                .filter((section) => section.group === group)
                .map((section) => (
                  <NavSection
                    key={section.id}
                    section={section}
                    activeUrl={activeUrl}
                    isOpen={section.id === openId}
                    onToggle={() => toggle(section.id)}
                    onNavigate={closeOnMobile}
                  />
                ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className='border-t p-2'>
        {focus.isOffered ? (
          <ModuleSwitch
            title={focus.section.title}
            checked={focus.isFocused}
            onChange={focus.setIsOn}
          />
        ) : null}
        {focus.isFocused ? null : <WalkthroughButton />}
        <AccountMenu />
      </SidebarFooter>
    </Sidebar>
  );
}
