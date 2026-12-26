import { useRouter } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { canOpenPath } from '@/lib/access';
import { QUICK_VIEW_ENTITIES, QUICK_VIEW_PARAM } from '@/lib/quick-view';
import { recordHref } from '@/lib/record-links';

/** Opens a record in the quick view, or on its own page when it has none. */
export function useOpenRecord() {
  const router = useRouter();
  const { role } = useDemoRole();
  const [, setView] = useQueryState(QUICK_VIEW_PARAM, { history: 'push' });

  const canOpen = (entity, id) => {
    const href = recordHref(entity, id);
    return Boolean(href) && canOpenPath(role.id, href);
  };
  const open = (entity, id) => {
    if (!canOpen(entity, id)) return;
    if (QUICK_VIEW_ENTITIES.includes(entity)) void setView(`${entity}:${id}`);
    else router.push(recordHref(entity, id));
  };
  return { canOpen, open };
}
