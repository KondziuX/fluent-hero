'use client';

import { useState } from 'react';
import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { useSpeech } from '@/features/voice/use-speech';
import { cn } from '@/lib/utils';
import { OpinionRun } from './opinion-run';
import type { Topic } from './repo';
import { DEFAULT_TALK_TIME, TALK_TIMES } from './steps';

export function OpinionTrainer({ topics }: { topics: Topic[] }) {
  const [seconds, setSeconds] = useState<number>(DEFAULT_TALK_TIME);
  const [run, setRun] = useState<{ topic: Topic; number: number } | null>(null);
  const speech = useSpeech();

  if (run) {
    return (
      <OpinionRun
        key={run.number}
        topic={run.topic}
        seconds={seconds}
        speech={speech}
        onExit={() => setRun(null)}
        onRestart={() => {
          speech.stop();
          setRun({ ...run, number: run.number + 1 });
        }}
      />
    );
  }

  return (
    <Screen title="Wyrażanie opinii" subtitle="Ustaw czas i wybierz temat." backHref="/learn">
      <Panel>
        <h2 className="label-text text-muted-foreground">Czas wypowiedzi</h2>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {TALK_TIMES.map((value) => (
            <Button
              key={value}
              variant="secondary"
              aria-pressed={seconds === value}
              className={cn(
                'rounded-2xl px-0',
                seconds === value && 'bg-primary text-primary-foreground hover:bg-primary'
              )}
              onClick={() => setSeconds(value)}
            >
              {value} s
            </Button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Licznik rusza po wyborze tematu i niczego nie przerywa.
        </p>
      </Panel>
      {topics.map((topic) => (
        <Button
          key={topic.id}
          variant="secondary"
          className="h-auto flex-col items-start rounded-2xl p-4 text-left whitespace-normal"
          onClick={() => setRun({ topic, number: 0 })}
        >
          <span lang="en" className="text-lg font-bold">
            {topic.question}
          </span>
          <span className="text-muted-foreground">{topic.pl}</span>
        </Button>
      ))}
    </Screen>
  );
}
