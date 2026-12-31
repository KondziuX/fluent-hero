'use client';

import { useEffect, useState } from 'react';
import { remainingSeconds } from '@/features/reaction/session';

/** Odliczanie na całą wypowiedź. Po zerze nic się nie dzieje. */
export function TalkTimer({ seconds }: { seconds: number }) {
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
    <p role="timer" className="text-center text-muted-foreground">
      {remaining > 0 ? (
        <span className="text-3xl font-extrabold text-primary">{remaining} s</span>
      ) : (
        'Czas minął — dokończ spokojnie.'
      )}
    </p>
  );
}
