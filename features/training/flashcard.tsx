'use client';

import { Turtle, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { Panel } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { splitByMarkers } from '@/features/phrases/highlight';
import type { useSpeech } from '@/features/voice/use-speech';
import { SLOW_RATE } from '@/features/voice/voices';
import type { Rating } from './session';

/** Minimum potrzebne karcie: frazy wbudowane mają wszystko, własne mogą nie mieć części pól. */
export type CardPhrase = {
  publicId: string;
  situation: string;
  pl: string;
  en: string;
  alternatives: string[];
  construction: { pattern: string; pl: string; markers: string[] } | null;
};

type Props = {
  phrase: CardPhrase;
  speech: ReturnType<typeof useSpeech>;
  onRate: (rating: Rating) => void;
};

export function Flashcard({ phrase, speech, onRate }: Props) {
  const [revealed, setRevealed] = useState(false);
  const { accent } = speech.settings;
  const noEnglishVoice = speech.isMissing(accent);

  function reveal() {
    setRevealed(true);
    // Wywołane z kliknięcia, więc przeglądarka pozwoli odtworzyć dźwięk.
    speech.speak(phrase.en, accent);
  }

  return (
    <>
      <Panel>
        {phrase.situation && <p className="text-muted-foreground">{phrase.situation}</p>}
        <p className="mt-3 text-2xl leading-snug font-bold">{phrase.pl}</p>
        <Button
          variant="ghost"
          className="mt-2 px-0 text-muted-foreground"
          onClick={() => speech.speak(phrase.pl, 'pl-PL')}
          disabled={speech.isMissing('pl-PL')}
        >
          <Volume2 aria-hidden />
          {speech.isMissing('pl-PL') ? 'Brak polskiego głosu' : 'Odsłuchaj po polsku'}
        </Button>
      </Panel>

      {!revealed ? (
        <>
          <p className="text-center text-muted-foreground">
            Powiedz to po angielsku na głos, własnymi słowami.
          </p>
          <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={reveal}>
            Pokaż odpowiedź
          </Button>
        </>
      ) : (
        <>
          <Panel>
            <p lang="en" className="text-2xl leading-snug font-bold">
              {splitByMarkers(phrase.en, phrase.construction?.markers ?? []).map((segment, index) =>
                segment.marked ? (
                  <mark key={index} className="rounded bg-primary/20 px-0.5 text-primary">
                    {segment.text}
                  </mark>
                ) : (
                  segment.text
                )
              )}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                className="rounded-2xl"
                onClick={() => speech.speak(phrase.en, accent)}
                disabled={noEnglishVoice}
              >
                <Volume2 aria-hidden />
                Powtórz
              </Button>
              <Button
                variant="secondary"
                className="rounded-2xl"
                onClick={() => speech.speak(phrase.en, accent, SLOW_RATE)}
                disabled={noEnglishVoice}
              >
                <Turtle aria-hidden />
                Wolniej
              </Button>
            </div>
            {(noEnglishVoice || speech.failed) && (
              <p role="status" className="mt-2 text-sm text-warning">
                Nie można odtworzyć głosu {accent}. Czytaj odpowiedź i powtórz ją na głos.
              </p>
            )}

            {phrase.alternatives.length > 0 && (
              <>
                <h2 className="label-text mt-5 text-muted-foreground">Można też powiedzieć</h2>
                <ul lang="en" className="mt-1 flex flex-col gap-1">
                  {phrase.alternatives.map((alternative) => (
                    <li key={alternative}>{alternative}</li>
                  ))}
                </ul>
              </>
            )}

            {phrase.construction && (
              <div className="mt-5 rounded-2xl border border-primary/40 p-3">
                <h2 className="label-text text-muted-foreground">Konstrukcja</h2>
                <p lang="en" className="text-lg font-bold text-primary">
                  {phrase.construction.pattern}
                </p>
                <p className="text-muted-foreground">{phrase.construction.pl}</p>
              </div>
            )}
          </Panel>

          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="lg"
              className="h-16 rounded-2xl text-lg"
              onClick={() => onRate('not-yet')}
            >
              Jeszcze nie
            </Button>
            <Button
              size="lg"
              className="h-16 rounded-2xl text-lg font-bold"
              onClick={() => onRate('known')}
            >
              Umiem
            </Button>
          </div>
        </>
      )}
    </>
  );
}
