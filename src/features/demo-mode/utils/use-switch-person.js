import { usePathname, useRouter } from 'next/navigation';
import { canOpenPath } from '@/lib/access';
import { PATHS } from '@/lib/pages-path';
import { personById } from './demo-people';
import { useDemoRole } from './use-demo-role';

/** Continues as someone else. Stays on this page if they may see it, or goes to `href`. */
export function useSwitchPerson() {
  const router = useRouter();
  const pathname = usePathname();
  const { setPerson } = useDemoRole();

  return (personId, href) => {
    setPerson(personId);
    const target =
      href ??
      (canOpenPath(personById(personId).roleId, pathname) ? null : PATHS.REDIRECT_AFTER_LOGIN);
    if (target) router.push(target);
  };
}
