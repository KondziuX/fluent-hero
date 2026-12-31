'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useSpeech } from '@/features/voice/use-speech';
import { Flashcard, type CardPhrase } from './flashcard';
import { reviewRecorder } from './recorder';
import { createSession, rate, type Rating } from './session';

const NOT_SAVED =
  'Wyniki tej sesji nie są jeszcze zapisywane na stałe. Trwały zapis postępów dodamy później.';

type Props = { phrases: CardPhrase[]; title?: string; backHref?: string };

export function FlashcardSession({ phrases, title = 'Fiszki głosowe', backHref = '/learn' }: Props) {
  const [state, setState] = useState(() => createSession(phrases.map((p) => p.publicId)));
  const speech = useSpeech();
  const current = phrases.find((p) => p.publicId === state.queue[0]);

  function handleRate(rating: Rating) {
    if (!current) return;
    void reviewRecorder.record({
      clientEventId: crypto.randomUUID(),
      phraseId: current.publicId,
      rating,
      reviewedAt: new Date().toISOString(),
    });
    setState((previous) => rate(previous, rating));
  }

  if (!current) {
    const difficult = phrases.filter((p) => state.difficult.includes(p.publicId));

    return (
      <Screen title="Koniec sesji" subtitle={`Umiesz ${state.known.length} z ${state.size} fraz.`}>
        {difficult.length > 0 && (
          <Panel>
            <h2 className="text-lg font-bold">Do ćwiczenia następnym razem</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {difficult.map((p) => (
                <li key={p.publicId}>{p.en}</li>
              ))}
            </ul>
          </Panel>
        )}
        <p className="text-muted-foreground">{NOT_SAVED}</p>
        {/* Pełne przeładowanie losuje nowy zestaw. */}
        <Button
          size="lg"
          className="h-16 rounded-2xl text-lg font-bold"
          onClick={() => window.location.reload()}
        >
          Nowa sesja
        </Button>
        <Button asChild variant="outline" size="lg" className="rounded-2xl">
          <Link href="/learn">Wróć na start</Link>
        </Button>
      </Screen>
    );
  }

  const remaining = state.known.length + state.difficult.length;

  return (
    <Screen title={title} backHref={backHref}>
      <div>
        <p className="text-muted-foreground">
          Ukończone: {remaining} z {state.size}
          {state.returns[current.publicId] ? ' · powtórka' : ''}
        </p>
        <Progress value={(remaining / state.size) * 100} className="h-2" aria-label="Postęp sesji" />
      </div>
      {/* Klucz resetuje kartę (zakrytą odpowiedź) przy każdym pokazaniu. */}
      <Flashcard key={state.shown} phrase={current} speech={speech} onRate={handleRate} />
      {state.shown === 0 && <p className="text-sm text-muted-foreground">{NOT_SAVED}</p>}
    </Screen>
  );
}
