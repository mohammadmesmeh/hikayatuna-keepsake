'use client';

import { useEffect, useState } from 'react';
import type { TimeElapsed } from '../types/date.types';
import { calculateElapsedTime } from '../utils/elapsedTime';

const INITIAL_ELAPSED: TimeElapsed = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

export function useElapsedTime(startIso: string): TimeElapsed {
  const [elapsed, setElapsed] = useState<TimeElapsed>(INITIAL_ELAPSED);

  useEffect(() => {
    const sync = () => setElapsed(calculateElapsedTime(startIso));
    sync();
    const interval = window.setInterval(sync, 1000);
    return () => window.clearInterval(interval);
  }, [startIso]);

  return elapsed;
}
