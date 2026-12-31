'use client';

import { useState } from 'react';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { useSpeech } from '@/features/voice/use-speech';
import { ConversationRun } from './conversation-run';
import type { Scenario } from './repo';

export function ConversationTrainer({ scenarios }: { scenarios: Scenario[] }) {
  const [run, setRun] = useState<{ scenario: Scenario; number: number } | null>(null);
  const speech = useSpeech();

  if (run) {
    return (
      <ConversationRun
        key={run.number}
        scenario={run.scenario}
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
    <Screen title="Symulacja rozmowy" subtitle="Wybierz sytuację." backHref="/learn">
      {scenarios.map((scenario) => (
        <Button
          key={scenario.id}
          variant="secondary"
          className="h-auto flex-col items-start rounded-2xl p-4 text-left whitespace-normal"
          onClick={() => setRun({ scenario, number: 0 })}
        >
          <span className="text-lg font-bold">{scenario.title}</span>
          <span className="text-muted-foreground">{scenario.goal}</span>
        </Button>
      ))}
    </Screen>
  );
}
