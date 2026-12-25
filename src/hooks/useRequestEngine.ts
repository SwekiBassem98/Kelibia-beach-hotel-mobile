import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useRequestStore } from '@/store/useRequestStore';

/**
 * Drives demo mode: a single 1s heartbeat advances due requests, pushing
 * notification banners for the guest. Also catches up when the app returns
 * to the foreground after being backgrounded.
 */
export function useRequestEngine(): void {
  const hydrated = useRequestStore((state) => state.hydrated);

  useEffect(() => {
    if (!hydrated) return;
    const tick = () => {
      useRequestStore.getState().processDemoTick(Date.now());
    };
    tick();
    const interval = setInterval(tick, 1000);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') tick();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [hydrated]);
}
