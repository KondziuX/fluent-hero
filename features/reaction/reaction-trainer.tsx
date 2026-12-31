'use client';

import { useState } from 'react';
import type { TrainingPhrase } from '@/features/phrases/repo';
import { useSpeech } from '@/features/voice/use-speech';
import { DEFAULT_TIMER } from './session';
import { SessionView } from './session-view';
import { Setup, type Options } from './setup';
import { MIXED, buildTasks, type Task } from './tasks';

/** Stan modułu żyje tylko w pamięci tego ekranu. */
export function ReactionTrainer({ phrases }: { phrases: TrainingPhrase[] }) {
  const [options, setOptions] = useState<Options>({
    exercise: 'transfer',
    choice: MIXED,
    timer: DEFAULT_TIMER,
  });
  const [session, setSession] = useState<{ number: number; tasks: Task[] } | null>(null);
  const speech = useSpeech();

  const constructions = [...new Map(phrases.map((p) => [p.constructionId, p.construction])).values()]
    .sort((a, b) => a.id.localeCompare(b.id));

  function start() {
    setSession((previous) => ({
      number: (previous?.number ?? 0) + 1,
      tasks: buildTasks(phrases, options.exercise, options.choice),
    }));
  }

  if (!session) {
    return (
      <Setup
        constructions={constructions}
        options={options}
        taskCount={buildTasks(phrases, options.exercise, options.choice, () => 0).length}
        onChange={setOptions}
        onStart={start}
      />
    );
  }

  return (
    <SessionView
      key={session.number}
      exercise={options.exercise}
      tasks={session.tasks}
      timer={options.timer}
      speech={speech}
      onExit={() => setSession(null)}
      onRestart={start}
    />
  );
}
