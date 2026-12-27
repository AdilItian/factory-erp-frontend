import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CURRENT_MODULE, NAV_SECTIONS } from '@/config/nav-config';
import { canOpenPath } from '@/lib/access';
import { PATHS } from '@/lib/pages-path';

const section = NAV_SECTIONS.find(({ id }) => id === CURRENT_MODULE);
const home = section?.items[0].url;

const useStore = create(
  persist(
    (set) => ({
      isOn: true,
      setIsOn: (isOn) => set({ isOn })
    }),
    { name: 'factory-erp-module-focus' }
  )
);

/** A role that has no part in the current module keeps its full menu. */
const takesPart = (roleId) => Boolean(home) && canOpenPath(roleId, home);

/**
 * Shows only the module being worked on in the menu. Which one is `CURRENT_MODULE` in the menu config.
 * Pages of other modules still open from links and search.
 */
export function useModuleFocus(roleId) {
  const { isOn, setIsOn } = useStore();
  const isOffered = takesPart(roleId);
  return { section, home, isOffered, isFocused: isOffered && isOn, setIsOn };
}

/** Where someone starts after signing in. */
export const startPath = (roleId) =>
  useStore.getState().isOn && takesPart(roleId) ? home : PATHS.REDIRECT_AFTER_LOGIN;
