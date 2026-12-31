'use client';

import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { PlayButtons, type Speech } from '@/features/speaking/play-buttons';
import { SelfCheck } from '@/features/speaking/self-check';
import type { Topic } from './repo';
import { sampleLines } from './steps';

const CHECKLIST = [
  'Jasno powiedziałem, co myślę',
  'Uzasadniłem i dałem przykład',
  'Odpowiedziałem na kontrargument',
  'Zakończyłem podsumowaniem',
];

type Props = { topic: Topic; speech: Speech; onExit: () => void; onRestart: () => void };

export function OpinionReview({ topic, speech, onExit, onRestart }: Props) {
  return (
    <Screen title="Przykładowa wypowiedź" subtitle="Jedna z wielu możliwych.">
      {sampleLines(topic).map((line) => (
        <Panel key={line.step}>
          <h2 className="label-text text-muted-foreground">{line.title}</h2>
          <p lang="en" className="mt-1 text-lg leading-snug font-bold">
            {line.en}
          </p>
          <PlayButtons text={line.en} speech={speech} />
        </Panel>
      ))}
      <SelfCheck items={CHECKLIST} />
      <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={onRestart}>
        Jeszcze raz
      </Button>
      <Button variant="outline" size="lg" className="rounded-2xl" onClick={onExit}>
        Inny temat
      </Button>
    </Screen>
  );
}
