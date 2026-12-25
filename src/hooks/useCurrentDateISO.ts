import { useEffect, useState } from 'react';
import { formatDateISO } from '../data/initialState';

export function useCurrentDateISO(): string {
  const [todayISO, setTodayISO] = useState(() => formatDateISO(new Date()));

  useEffect(() => {
    const syncDate = () => {
      const next = formatDateISO(new Date());
      setTodayISO((prev) => (prev === next ? prev : next));
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncDate();
      }
    };

    const intervalId = window.setInterval(syncDate, 30000);
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return todayISO;
}
