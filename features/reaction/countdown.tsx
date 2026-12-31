'use client';

import { useEffect, useState } from 'react';
import { remainingSeconds } from './session';

/** Widoczne odliczanie na rozpoczęcie odpowiedzi. Po zerze nic się nie dzieje — mówisz dalej. */
export function Countdown({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const left = remainingSeconds(startedAt, Date.now(), seconds);
      setRemaining(left);
      if (left === 0) window.clearInterval(timer);
    }, 200);
    return () => window.clearInterval(timer);
  }, [seconds]);

  return (
    <p role="timer" className="text-center">
      {remaining > 0 ? (
        <>
          <span className="block text-5xl font-extrabold text-primary">{remaining}</span>
          <span className="text-muted-foreground">Zacznij mówić</span>
        </>
      ) : (
        <span className="text-muted-foreground">Czas na start minął — dokończ spokojnie.</span>
      )}
    </p>
  );
}
