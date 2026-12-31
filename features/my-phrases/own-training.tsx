'use client';

import { useState, useSyncExternalStore } from 'react';
import constructions from '@/content/constructions.json';
import { Screen } from '@/components/screen';
import { FlashcardSession } from '@/features/training/flashcard-session';
import { SESSION_SIZE, selectPhrases } from '@/features/training/session';
import { trainingPhrases } from './model';
import { parseStored } from './storage';
import { toCards } from './cards';
import { readRaw } from './use-my-phrases';

const TITLE = 'Moje frazy';
const noSubscribe = () => () => {};

function PickedSession({ userId }: { userId: string }) {
  const [cards] = useState(() => {
    const loaded = parseStored(readRaw(userId));
    const chosen = loaded.ok ? trainingPhrases(loaded.phrases) : [];
    return selectPhrases(toCards(chosen, constructions), SESSION_SIZE);
  });

  if (cards.length === 0) {
    return (
      <Screen title={TITLE} backHref="/moje-frazy">
        <p>Nie ma fraz wybranych do treningu.</p>
      </Screen>
    );
  }
  return <FlashcardSession phrases={cards} title={TITLE} backHref="/moje-frazy" />;
}

export function OwnTraining({ userId }: { userId: string }) {
  const isClient = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!isClient) {
    return (
      <Screen title={TITLE} backHref="/moje-frazy">
        <p className="text-muted-foreground">Przygotowuję karty…</p>
      </Screen>
    );
  }
  return <PickedSession userId={userId} />;
}
