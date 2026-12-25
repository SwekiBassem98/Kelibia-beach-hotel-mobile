import { useCallback, useEffect, useState } from 'react';

import { useAppStore } from '@/store/useAppStore';

export type ContentState = 'loading' | 'ready' | 'error';

interface LoaderResult {
  attempt: number;
  fail: boolean;
  state: 'ready' | 'error';
}

interface ContentLoader {
  state: ContentState;
  isLoading: boolean;
  isError: boolean;
  /** True while a pull-to-refresh is in flight (content stays visible). */
  refreshing: boolean;
  /** Retry from an error state: shows the skeleton again. */
  retry: () => void;
  /** Pull-to-refresh: keeps current content on screen while revalidating. */
  refresh: () => void;
}

/**
 * Async-shaped demo loader that powers loading skeletons, error states and retry.
 * State is derived from the latest settled request, so nothing is set
 * synchronously inside an effect and stale timers can never win a race.
 * When `respectDemoError` is true it follows the demo switch in Profile.
 */
export function useContentLoader(delay: number = 700, respectDemoError: boolean = true): ContentLoader {
  const simulateError = useAppStore((state) => state.simulateError);

  const [attempt, setAttempt] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [result, setResult] = useState<LoaderResult | null>(null);
  // Tapping "Retry" recovers this screen even while the demo error switch is on;
  // changing the switch re-arms the simulated failure.
  const [bypass, setBypass] = useState(false);
  const [prevSimulateError, setPrevSimulateError] = useState(simulateError);
  if (simulateError !== prevSimulateError) {
    setPrevSimulateError(simulateError);
    if (bypass) setBypass(false);
  }
  const shouldFail = respectDemoError && simulateError && !bypass;

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (!active) return;
      setResult({ attempt, fail: shouldFail, state: shouldFail ? 'error' : 'ready' });
      setRefreshing(false);
    }, delay);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [attempt, shouldFail, delay]);

  let state: ContentState;
  if (!result) {
    state = 'loading';
  } else if (result.fail !== shouldFail) {
    // The demo switch changed: load the matching state.
    state = 'loading';
  } else if (result.attempt === attempt) {
    state = result.state;
  } else {
    // A new attempt is in flight; pull-to-refresh keeps the current content.
    state = refreshing ? result.state : 'loading';
  }

  const retry = useCallback(() => {
    setRefreshing(false);
    setBypass(true);
    setAttempt((value) => value + 1);
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setAttempt((value) => value + 1);
  }, []);

  return {
    state,
    isLoading: state === 'loading',
    isError: state === 'error',
    refreshing,
    retry,
    refresh,
  };
}
