import { can } from '@/lib/permissions';
import { useDemoRole } from './use-demo-role';

/** `const can = useCan()`, then `can('materials.issue')`. */
export function useCan() {
  const { role } = useDemoRole();
  return (action) => can(role.id, action);
}
