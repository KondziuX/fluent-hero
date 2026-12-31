'use client';

import { Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Hints } from '@/features/speaking/hints';
import { patternsFor } from '@/features/speaking/constructions';
import type { Speech } from '@/features/speaking/play-buttons';
import { ConversationReview } from './conversation-review';
import { scriptedEngine } from './engine';
import type { Scenario, Turn } from './repo';

type Props = { scenario: Scenario; speech: Speech; onExit: () => void; onRestart: () => void };

export function ConversationRun({ scenario, speech, onExit, onRestart }: Props) {
  const { speak, stop, settings, isMissing } = speech;
  const noVoice = isMissing(settings.accent);
  const [engine] = useState(() => scriptedEngine(scenario));
  const [history, setHistory] = useState<Turn[]>([]);
  const [finished, setFinished] = useState(false);
  const busy = useRef(false);
  const mounted = useRef(true);
  const current = history.at(-1);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop();
    };
  }, [stop]);

  async function advance() {
    if (busy.current) return;
    busy.current = true;
    stop();
    const turn = await engine.nextTurn(history);
    busy.current = false;
    if (!mounted.current) return;
    if (!turn) {
      setFinished(true);
      return;
    }
    setHistory([...history, turn]);
    speak(turn.en, settings.accent);
  }

  function exit() {
    stop();
    onExit();
  }

  if (finished) {
    return (
      <ConversationReview
        scenario={scenario}
        turns={history}
        speech={speech}
        onExit={exit}
        onRestart={onRestart}
      />
    );
  }

  return (
    <Screen title={scenario.title} subtitle={`Rozmówca: ${scenario.role}`}>
      <Panel>
        <p>{scenario.situation}</p>
        <p className="mt-2 font-bold text-primary">{scenario.goal}</p>
      </Panel>

      {current ? (
        <>
          <Panel>
            <p className="text-muted-foreground">
              Kwestia {history.length} z {scenario.turns.length}
            </p>
            <p lang="en" className="mt-1 text-2xl leading-snug font-bold">
              {current.en}
            </p>
            <Button
              variant="secondary"
              className="mt-3 rounded-2xl"
              disabled={noVoice}
              onClick={() => speak(current.en, settings.accent)}
            >
              <Volume2 aria-hidden />
              {noVoice ? 'Brak głosu — czytaj' : 'Jeszcze raz'}
            </Button>
          </Panel>
          <p className="text-center text-muted-foreground">Odpowiedz na głos własnymi słowami.</p>
          <Hints key={history.length}>
            <p>{current.goal}</p>
            <ul lang="en" className="mt-1 font-bold text-primary">
              {patternsFor(current.constructionIds).map((pattern) => (
                <li key={pattern}>{pattern}</li>
              ))}
            </ul>
          </Hints>
        </>
      ) : (
        <p className="text-muted-foreground">
          Rozmówca ma {scenario.turns.length} kwestie. Odpowiadasz na każdą na głos; przykłady
          zobaczysz na końcu.
        </p>
      )}

      <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={advance}>
        {!current ? 'Zacznij rozmowę' : history.length < scenario.turns.length ? 'Dalej' : 'Zakończ rozmowę'}
      </Button>
      <Button variant="ghost" className="text-muted-foreground" onClick={exit}>
        Wyjdź ze scenariusza
      </Button>
    </Screen>
  );
}
