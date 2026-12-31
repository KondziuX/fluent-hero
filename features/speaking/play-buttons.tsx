'use client';

import { Turtle, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { useSpeech } from '@/features/voice/use-speech';
import { SLOW_RATE } from '@/features/voice/voices';

export type Speech = ReturnType<typeof useSpeech>;

export function PlayButtons({ text, speech }: { text: string; speech: Speech }) {
  const { accent } = speech.settings;
  const noVoice = speech.isMissing(accent);

  if (noVoice) {
    return <p className="mt-2 text-sm text-muted-foreground">Brak głosu — czytaj tekst.</p>;
  }

  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      <Button variant="secondary" className="rounded-2xl" onClick={() => speech.speak(text, accent, 1)}>
        <Volume2 aria-hidden />
        1×
      </Button>
      <Button variant="secondary" className="rounded-2xl" onClick={() => speech.speak(text, accent, SLOW_RATE)}>
        <Turtle aria-hidden />
        0,75×
      </Button>
    </div>
  );
}
