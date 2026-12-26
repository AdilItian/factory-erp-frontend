'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const START = { orderId: null, hasSeenResult: false };

/** The guided demo's place: which order it follows. Everything else is read from the records. */
export const useWalkthrough = create(
  persist(
    (set) => ({
      ...START,
      isOpen: false,
      isSmall: false,
      open: () => set({ isOpen: true, isSmall: false }),
      close: () => set({ isOpen: false }),
      toggleSize: () => set(({ isSmall }) => ({ isSmall: !isSmall })),
      follow: (orderId) => set({ ...START, orderId }),
      finish: () => set({ hasSeenResult: true }),
      restart: () => set(START)
    }),
    { name: 'factory-erp-walkthrough' }
  )
);
