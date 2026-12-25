import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const ROW = 'h-9 gap-3 px-2.5 font-medium [&>svg]:size-4.5';
/** The current page: a tint and bold text, so the eye finds it without a heavy block. */
const CURRENT_PAGE =
  'data-[active=true]:text-primary data-[active=true]:font-semibold data-[active=true]:hover:text-primary';

/** A page that sits directly in the menu. */
export function NavLink({ item, isActive, count = 0, onNavigate }) {
  const Icon = Icons[item.icon];
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        className={cn(ROW, CURRENT_PAGE)}
        render={
          <Link href={item.url} onClick={onNavigate} aria-current={isActive ? 'page' : undefined}>
            <Icon className={cn(!isActive && 'text-muted-foreground')} />
            <span className='flex-1'>{item.title}</span>
            {count > 0 ? (
              <span className='bg-destructive text-destructive-foreground flex h-5 min-w-5 flex-none items-center justify-center rounded-sm px-1.5 text-xs font-semibold tabular-nums'>
                {count}
              </span>
            ) : null}
          </Link>
        }
      />
    </SidebarMenuItem>
  );
}

/** Related pages under one heading. A section with a single page is shown as that page. */
export function NavSection({ section, activeUrl, isOpen, onToggle, onNavigate }) {
  const Icon = Icons[section.icon];
  const isCurrent = section.items.some((item) => item.url === activeUrl);

  if (section.items.length === 1) {
    const [item] = section.items;
    return (
      <NavLink
        item={{ ...item, icon: section.icon }}
        isActive={isCurrent}
        onNavigate={onNavigate}
      />
    );
  }
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle} render={<SidebarMenuItem />}>
      <CollapsibleTrigger
        render={<SidebarMenuButton className={cn(ROW, isCurrent && 'font-semibold')} />}
      >
        <Icon className={cn(!isCurrent && 'text-muted-foreground')} />
        <span>{section.title}</span>
        <Icons.chevronDown
          className={cn(
            'text-muted-foreground ml-auto transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub className='mr-0 ml-4.5 gap-0.5 py-1 pr-0 pl-3'>
          {section.items.map((item) => (
            <SidebarMenuSubItem key={item.url}>
              <SidebarMenuSubButton
                isActive={item.url === activeUrl}
                className={cn('h-8 px-2.5', CURRENT_PAGE)}
                render={
                  <Link
                    href={item.url}
                    onClick={onNavigate}
                    aria-current={item.url === activeUrl ? 'page' : undefined}
                  >
                    <span>{item.title}</span>
                  </Link>
                }
              />
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );
}
