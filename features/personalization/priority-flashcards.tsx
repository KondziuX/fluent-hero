'use client';

import { useState, useSyncExternalStore } from 'react';
import { Screen } from '@/components/screen';
import type { TrainingPhrase } from '@/features/phrases/repo';
import { FlashcardSession } from '@/features/training/flashcard-session';
import { selectForSession } from './selection';
import { readPreferences } from './use-preferences';

const noSubscribe = () => () => {};

type Props = { userId: string; phrases: TrainingPhrase[] };

function PickedSession({ userId, phrases }: Props) {
  // Losujemy raz na wejście, według preferencji z tego urządzenia.
  const [picked] = useState(() => selectForSession(phrases, readPreferences(userId)));
  return <FlashcardSession phrases={picked} />;
}

/** Preferencje są tylko w przeglądarce, więc losowanie odbywa się po stronie klienta. */
export function PriorityFlashcards(props: Props) {
  const isClient = useSyncExternalStore(noSubscribe, () => true, () => false);

  if (!isClient) {
    return (
      <Screen title="Fiszki głosowe" backHref="/learn">
        <p className="text-muted-foreground">Losuję karty…</p>
      </Screen>
    );
  }
  return <PickedSession {...props} />;
}
