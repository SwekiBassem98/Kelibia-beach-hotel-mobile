import { useEffect, useState } from 'react';

import { nowMinutes } from '@/lib/time';

/** Current time as minutes since midnight, refreshed every 30 seconds. */
export function useNowMinutes(): number {
  const [minutes, setMinutes] = useState(() => nowMinutes());
  useEffect(() => {
    const timer = setInterval(() => setMinutes(nowMinutes()), 30000);
    return () => clearInterval(timer);
  }, []);
  return minutes;
}
