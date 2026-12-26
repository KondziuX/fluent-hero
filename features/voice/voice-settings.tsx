'use client';

import { Volume2 } from 'lucide-react';
import { Panel } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSpeech } from './use-speech';
import { ACCENTS, RATES, voicesFor, type SpeechLang } from './voices';

const ACCENT_LABELS = { 'en-US': 'Amerykański', 'en-GB': 'Brytyjski' } as const;

const SAMPLES: Record<SpeechLang, string> = {
  'en-US': "Hi! Let's practise some English together.",
  'en-GB': "Hello! Shall we practise some English together?",
  'pl-PL': 'Cześć! Tak będzie brzmiał polski lektor.',
};

function Choice({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      variant="secondary"
      aria-pressed={active}
      className={cn('rounded-2xl', active && 'bg-primary text-primary-foreground hover:bg-primary')}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}

export function VoiceSettings() {
  const { voices, settings, saveSettings, speak, isMissing, failed } = useSpeech();
  const languages = [
    { lang: settings.accent, label: 'Głos angielski' },
    { lang: 'pl-PL' as const, label: 'Głos polski' },
  ];

  return (
    <Panel>
      <h2 className="text-xl font-bold">Lektor</h2>

      <h3 className="label-text mt-4 text-muted-foreground">Akcent</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {ACCENTS.map((accent) => (
          <Choice
            key={accent}
            label={ACCENT_LABELS[accent]}
            active={settings.accent === accent}
            onClick={() => saveSettings({ ...settings, accent })}
          />
        ))}
      </div>

      <h3 className="label-text mt-4 text-muted-foreground">Prędkość</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {RATES.map((rate) => (
          <Choice
            key={rate}
            label={`${String(rate).replace('.', ',')}×`}
            active={settings.rate === rate}
            onClick={() => saveSettings({ ...settings, rate })}
          />
        ))}
      </div>

      {languages.map(({ lang, label }) => {
        const options = voicesFor(voices, lang);

        return (
          <div key={lang} className="mt-4">
            <label className="label-text text-muted-foreground" htmlFor={`voice-${lang}`}>
              {label}
            </label>
            <select
              id={`voice-${lang}`}
              className="mt-2 w-full rounded-2xl border border-input bg-background px-3"
              value={settings.voices[lang] ?? ''}
              disabled={options.length === 0}
              onChange={(event) =>
                saveSettings({
                  ...settings,
                  voices: { ...settings.voices, [lang]: event.target.value },
                })
              }
            >
              <option value="">Automatycznie</option>
              {options.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              className="mt-2 w-full rounded-2xl"
              onClick={() => speak(SAMPLES[lang], lang)}
              disabled={isMissing(lang)}
            >
              <Volume2 aria-hidden />
              Odsłuch próbny
            </Button>
            {isMissing(lang) && (
              <p className="mt-1 text-sm text-warning">
                Brak głosu {lang} na tym urządzeniu. Nauka działa dalej w trybie tekstowym.
              </p>
            )}
          </div>
        );
      })}

      {failed && (
        <p role="status" className="mt-2 text-sm text-warning">
          Nie udało się odtworzyć dźwięku. Spróbuj innego głosu.
        </p>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        Ustawienia głosu są zapisywane tylko na tym urządzeniu.
      </p>
    </Panel>
  );
}
