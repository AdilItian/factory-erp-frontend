'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { saveAuthData } from '@/lib/auth-storage';
import { isDemoMode } from '@/lib/variables';
import { DEFAULT_PERSON, personById } from './demo-people';
import { demoRole } from './demo-roles';

const DEMO_TOKEN = 'demo-session';

/**
 * Each window keeps its own person, so two windows side by side can be two people.
 * A new window starts as whoever was chosen last.
 */
const perWindow = {
  getItem: (key) => {
    const saved = sessionStorage.getItem(key) ?? localStorage.getItem(key);
    if (saved) sessionStorage.setItem(key, saved);
    return saved;
  },
  setItem: (key, value) => {
    sessionStorage.setItem(key, value);
    localStorage.setItem(key, value);
  },
  removeItem: (key) => {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  }
};

const useStore = create(
  persist(
    (set) => ({
      personId: DEFAULT_PERSON,
      setPerson: (personId) => {
        const { id, name } = personById(personId);
        saveAuthData({ token: DEMO_TOKEN, user: { id, fullName: name } });
        set({ personId });
      }
    }),
    { name: 'factory-erp-person', storage: createJSONStorage(() => perWindow) }
  )
);

/** Who is signed in right now, for code outside components. */
export const currentPerson = () => personById(useStore.getState().personId);

/** With a real backend everyone sees the full menu until permissions come from the server. */
export function useDemoRole() {
  const personId = useStore((state) => state.personId);
  const setPerson = useStore((state) => state.setPerson);
  const person = personById(isDemoMode ? personId : DEFAULT_PERSON);
  return { person, role: demoRole(person.roleId), setPerson };
}
