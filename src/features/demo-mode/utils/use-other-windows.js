import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { isDemoMode } from '@/lib/variables';

/** Another window may be working as a colleague, so refresh as soon as it saves. */
export function useOtherWindows() {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!isDemoMode) return undefined;
    let stop = () => {};
    let isGone = false;
    void import('@/mocks/db/storage').then(({ onOtherTabSave }) => {
      if (!isGone) stop = onOtherTabSave(() => void queryClient.invalidateQueries());
    });
    return () => {
      isGone = true;
      stop();
    };
  }, [queryClient]);
}
