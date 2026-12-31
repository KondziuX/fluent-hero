'use client';

import { Turtle, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useReducer, useRef } from 'react';
import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { useSpeech } from '@/features/voice/use-speech';
import { SLOW_RATE } from '@/features/voice/voices';
import type { Rating } from '@/features/training/session';
import { Countdown } from './countdown';
import { reduce, speechTimeoutMs, startState } from './session';
import type { Exercise, Task } from './tasks';

type Props = {
  exercise: Exercise;
  tasks: Task[];
  timer: number;
  speech: ReturnType<typeof useSpeech>;
  onExit: () => void;
  onRestart: () => void;
};

export function SessionView({ exercise, tasks, timer, speech, onExit, onRestart }: Props) {
  const { speak, stop, settings, isMissing } = speech;
  const { accent, rate } = settings;
  const noVoice = isMissing(accent);
  const isReaction = exercise === 'reaction';
  const firstPhase = isReaction && !noVoice ? 'listening' : 'answering';
  const [state, dispatch] = useReducer(reduce, firstPhase, startState);
  const watchdog = useRef<number | undefined>(undefined);
  const task = tasks[state.index];

  const silence = useCallback(() => {
    window.clearTimeout(watchdog.current);
    stop();
  }, [stop]);

  const playQuestion = useCallback(
    (question: string) => {
      window.clearTimeout(watchdog.current);
      const ready = () => {
        window.clearTimeout(watchdog.current);
        dispatch({ type: 'question-ready' });
      };
      watchdog.current = window.setTimeout(ready, speechTimeoutMs(question, rate));
      speak(question, accent, rate, ready);
    },
    [speak, accent, rate]
  );

  // Pierwsze pytanie (kolejne startują z kliknięcia) oraz sprzątanie przy wyjściu z ekranu.
  const started = useRef(false);
  useEffect(() => {
    if (!started.current && firstPhase === 'listening') {
      started.current = true;
      playQuestion(tasks[0].prompt);
    }
  }, [firstPhase, playQuestion, tasks]);

  useEffect(
    () => () => {
      silence();
      started.current = false;
    },
    [silence]
  );

  function showExample() {
    silence();
    dispatch({ type: 'show-example' });
    speak(task.answer, accent, rate);
  }

  function handleRate(rating: Rating) {
    silence();
    const next = tasks[state.index + 1];
    const listen = isReaction && !noVoice && next !== undefined;
    dispatch({ type: 'rate', rating, nextPhase: listen ? 'listening' : 'answering' });
    if (listen) playQuestion(next.prompt);
  }

  function leave(action: () => void) {
    silence();
    action();
  }

  if (!task) {
    const toPractise = tasks.filter((_, index) => state.ratings[index] === 'not-yet');
    const known = state.ratings.filter((rating) => rating === 'known').length;

    return (
      <Screen title="Koniec sesji" subtitle={`Umiem: ${known} z ${tasks.length}.`}>
        {toPractise.length > 0 && (
          <Panel>
            <h2 className="text-lg font-bold">Do ćwiczenia</h2>
            <ul lang="en" className="mt-2 flex flex-col gap-2">
              {toPractise.map((item) => (
                <li key={item.id}>{item.answer}</li>
              ))}
            </ul>
          </Panel>
        )}
        <p className="text-muted-foreground">Wynik nie jest zapisywany.</p>
        <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={onRestart}>
          Nowa sesja
        </Button>
        <Button variant="outline" size="lg" className="rounded-2xl" onClick={onExit}>
          Zmień ustawienia
        </Button>
      </Screen>
    );
  }

  return (
    <Screen title={isReaction ? 'Reakcja' : 'Transfer'}>
      <div>
        <p className="text-muted-foreground">
          Zadanie {state.index + 1} z {tasks.length}
        </p>
        <Progress
          value={(state.index / tasks.length) * 100}
          className="h-2"
          aria-label="Postęp sesji"
        />
      </div>

      <Panel>
        {!isReaction && (
          <>
            <p lang="en" className="text-xl font-bold text-primary">
              {task.pattern}
            </p>
            <p className="text-muted-foreground">{task.patternPl}</p>
            <p className="mt-4 text-2xl leading-snug font-bold">{task.prompt}</p>
          </>
        )}
        {isReaction &&
          (state.phase === 'listening' ? (
            <p role="status" className="text-2xl font-bold">
              Słuchaj pytania…
            </p>
          ) : (
            <p lang="en" className="text-2xl leading-snug font-bold">
              {task.prompt}
            </p>
          ))}
        {isReaction && (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              className="rounded-2xl"
              disabled={noVoice}
              onClick={() =>
                // W trakcie pierwszego odsłuchu licznik ma ruszyć dopiero po tym powtórzeniu.
                state.phase === 'listening' ? playQuestion(task.prompt) : speak(task.prompt, accent, rate)
              }
            >
              <Volume2 aria-hidden />
              {noVoice ? 'Brak głosu — czytaj' : 'Jeszcze raz'}
            </Button>
            {state.phase === 'listening' && (
              <Button
                variant="ghost"
                className="rounded-2xl"
                onClick={() => {
                  silence();
                  dispatch({ type: 'question-ready' });
                }}
              >
                Pokaż tekst
              </Button>
            )}
          </div>
        )}
      </Panel>

      {state.phase !== 'review' ? (
        <>
          {state.phase === 'answering' &&
            (isReaction && timer > 0 ? (
              <Countdown key={state.index} seconds={timer} />
            ) : (
              <p className="text-center text-muted-foreground">
                Powiedz na głos własne zdanie po angielsku.
              </p>
            ))}
          <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={showExample}>
            Pokaż przykład
          </Button>
        </>
      ) : (
        <>
          <Panel>
            <h2 className="label-text text-muted-foreground">Przykładowa odpowiedź</h2>
            <p lang="en" className="mt-1 text-2xl leading-snug font-bold">
              {task.answer}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                className="rounded-2xl"
                disabled={noVoice}
                onClick={() => speak(task.answer, accent, 1)}
              >
                <Volume2 aria-hidden />
                1×
              </Button>
              <Button
                variant="secondary"
                className="rounded-2xl"
                disabled={noVoice}
                onClick={() => speak(task.answer, accent, SLOW_RATE)}
              >
                <Turtle aria-hidden />
                0,75×
              </Button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              To tylko przykład. Twoje zdanie może być inne i poprawne.
            </p>
          </Panel>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="lg"
              className="h-16 rounded-2xl text-lg"
              onClick={() => handleRate('not-yet')}
            >
              Jeszcze nie
            </Button>
            <Button
              size="lg"
              className="h-16 rounded-2xl text-lg font-bold"
              onClick={() => handleRate('known')}
            >
              Umiem
            </Button>
          </div>
        </>
      )}

      <Button variant="ghost" className="text-muted-foreground" onClick={() => leave(onExit)}>
        Zakończ sesję
      </Button>
    </Screen>
  );
}
