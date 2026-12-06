'use client';

import { useEffect, useState } from 'react';
import { calculateDaysTogether } from '../utils/elapsedTime';

export function useDaysTogether(startIso: string): number {
  const [days, setDays] = useState(0);

  useEffect(() => {
    setDays(calculateDaysTogether(startIso));
  }, [startIso]);

  return days;
}
