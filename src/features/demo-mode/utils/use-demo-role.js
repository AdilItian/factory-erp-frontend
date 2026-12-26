'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { saveAuthData } from '@/lib/auth-storage';
import { isDemoMode } from '@/lib/variables';
import { DEFAULT_DEMO_ROLE, demoRole } from './demo-roles';

const DEMO_TOKEN = 'demo-session';

const useStore = create(
  persist(
    (set) => ({
      roleId: DEFAULT_DEMO_ROLE,
      setRole: (roleId) => {
        saveAuthData({ token: DEMO_TOKEN, user: demoRole(roleId).user });
        set({ roleId });
      }
    }),
    { name: 'factory-erp-role' }
  )
);

/** With a real backend everyone sees the full menu until permissions come from the server. */
export function useDemoRole() {
  const roleId = useStore((state) => state.roleId);
  const setRole = useStore((state) => state.setRole);
  return { role: demoRole(isDemoMode ? roleId : DEFAULT_DEMO_ROLE), setRole };
}
