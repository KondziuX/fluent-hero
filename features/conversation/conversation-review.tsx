'use client';

import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { PlayButtons, type Speech } from '@/features/speaking/play-buttons';
import { SelfCheck } from '@/features/speaking/self-check';
import type { Scenario, Turn } from './repo';

type Props = {
  scenario: Scenario;
  turns: readonly Turn[];
  speech: Speech;
  onExit: () => void;
  onRestart: () => void;
};

export function ConversationReview({ scenario, turns, speech, onExit, onRestart }: Props) {
  return (
    <Screen title="Po rozmowie" subtitle="To przykłady — Twoje odpowiedzi mogły być inne i dobre.">
      {turns.map((turn) => (
        <Panel key={turn.en}>
          <p lang="en" className="text-muted-foreground">
            {turn.en}
          </p>
          {turn.samples.map((sample) => (
            <div key={sample} className="mt-3">
              <p lang="en" className="text-lg leading-snug font-bold">
                {sample}
              </p>
              <PlayButtons text={sample} speech={speech} />
            </div>
          ))}
        </Panel>
      ))}
      <SelfCheck items={scenario.checklist} />
      <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={onRestart}>
        Jeszcze raz
      </Button>
      <Button variant="outline" size="lg" className="rounded-2xl" onClick={onExit}>
        Inny scenariusz
      </Button>
    </Screen>
  );
}
