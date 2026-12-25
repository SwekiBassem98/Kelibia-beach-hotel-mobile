import { useCallback, useEffect, useRef, useState } from 'react';

import { haptics } from '@/lib/haptics';
import { useRequestStore } from '@/store/useRequestStore';
import type { RequestDraft, RequestRecord } from '@/types/requests';

const SUBMIT_DELAY_MS = 650;

/**
 * Simulates the network round-trip of sending a request, then commits the draft
 * to the persisted request engine. A cancelled sheet cleans up its pending timer.
 */
export function useRequestSubmit(): {
  submitting: boolean;
  run: (draft: RequestDraft, onDone: (record: RequestRecord) => void) => void;
} {
  const submitRequest = useRequestStore((state) => state.submitRequest);
  const [submitting, setSubmitting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const run = useCallback(
    (draft: RequestDraft, onDone: (record: RequestRecord) => void) => {
      if (timer.current) return;
      setSubmitting(true);
      timer.current = setTimeout(() => {
        timer.current = null;
        const record = submitRequest(draft);
        setSubmitting(false);
        haptics.success();
        onDone(record);
      }, SUBMIT_DELAY_MS);
    },
    [submitRequest],
  );

  return { submitting, run };
}
