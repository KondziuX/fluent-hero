'use client';

import { useEffect, useState } from 'react';
import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Hints } from '@/features/speaking/hints';
import { patternsFor } from '@/features/speaking/constructions';
import { PlayButtons, type Speech } from '@/features/speaking/play-buttons';
import { OpinionReview } from './opinion-review';
import type { Topic } from './repo';
import { STEPS } from './steps';
import { TalkTimer } from './talk-timer';

type Props = {
  topic: Topic;
  seconds: number;
  speech: Speech;
  onExit: () => void;
  onRestart: () => void;
};

export function OpinionRun({ topic, seconds, speech, onExit, onRestart }: Props) {
  const { speak, stop, settings } = speech;
  const [index, setIndex] = useState(0);
  const step = STEPS[index];

  useEffect(() => () => stop(), [stop]);

  function advance() {
    stop();
    setIndex(index + 1);
    if (STEPS[index + 1]?.id === 'counterargument') speak(topic.counterargument, settings.accent);
  }

  function exit() {
    stop();
    onExit();
  }

  if (!step) {
    return <OpinionReview topic={topic} speech={speech} onExit={exit} onRestart={onRestart} />;
  }

  const isCounter = step.id === 'counterargument';

  return (
    <Screen title={step.title} subtitle={`Krok ${index + 1} z ${STEPS.length}`}>
      <TalkTimer seconds={seconds} />
      <Panel>
        <p lang="en" className="text-xl leading-snug font-bold">
          {topic.question}
        </p>
        <p className="mt-3">{step.task}</p>
        {isCounter && (
          <>
            <p lang="en" className="mt-2 text-2xl leading-snug font-bold text-primary">
              {topic.counterargument}
            </p>
            <PlayButtons text={topic.counterargument} speech={speech} />
          </>
        )}
      </Panel>
      {!isCounter && (
        <Hints key={step.id}>
          <ul lang="en" className="font-bold text-primary">
            {[...new Set([step.starter, ...patternsFor(topic.constructionIds)])].map((pattern) => (
              <li key={pattern}>{pattern}</li>
            ))}
          </ul>
          <p className="mt-2">Za: {topic.pros.join(', ')}</p>
          <p>Przeciw: {topic.cons.join(', ')}</p>
        </Hints>
      )}
      <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={advance}>
        {index + 1 < STEPS.length ? 'Dalej' : 'Pokaż przykład'}
      </Button>
      <Button variant="ghost" className="text-muted-foreground" onClick={exit}>
        Wyjdź z tematu
      </Button>
    </Screen>
  );
}
