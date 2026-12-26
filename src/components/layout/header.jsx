import { ThemeModeToggle } from '@/components/themes/theme-mode-toggle';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { GlobalSearch } from '@/features/search/components/global-search';
import { Breadcrumbs } from './breadcrumbs';

/** Sits on the page itself. Its height is what sticky lists measure from, see `--table-top`. */
export function Header() {
  return (
    <header className='bg-background sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 px-3 md:px-6 print:hidden'>
      <SidebarTrigger className='md:-ml-1.5' />
      <Breadcrumbs />
      <div className='ml-auto flex min-w-0 flex-1 md:max-w-xs'>
        <GlobalSearch />
      </div>
      <ThemeModeToggle />
      <NotificationBell />
    </header>
  );
}
