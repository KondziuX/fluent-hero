import {
  ChevronRight,
  Headphones,
  Lightbulb,
  Mic,
  MessagesSquare,
  Target,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { Panel, Screen, SoonBadge } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { DAILY_GOAL_MINUTES, TRAINING_MODES, type TrainingModeSlug } from '@/lib/training-modes';

const MODE_ICONS: Record<TrainingModeSlug, LucideIcon> = {
  'fiszki-glosowe': Mic,
  'szybka-reakcja': Zap,
  'symulacja-rozmowy': MessagesSquare,
  'wyrazanie-opinii': Lightbulb,
  'tryb-audio': Headphones,
};

export default function StartPage() {
  return (
    <Screen title="Fluent Hero">
      <Panel>
        <div className="flex items-center gap-4">
          <Target className="size-8 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 className="text-xl font-bold">
              Dzienny cel: {DAILY_GOAL_MINUTES.min}–{DAILY_GOAL_MINUTES.max} minut
            </h2>
            <p className="text-muted-foreground">
              Czas nauki nie jest jeszcze mierzony.
            </p>
          </div>
        </div>
      </Panel>

      <Button asChild size="lg" className="h-16 rounded-2xl text-lg font-bold">
        <Link href="/trening/fiszki-glosowe">Kontynuuj trening</Link>
      </Button>

      <ul className="flex flex-col gap-3">
        {TRAINING_MODES.map((mode) => {
          const Icon = MODE_ICONS[mode.slug];

          return (
            <li key={mode.slug}>
              <Link
                href={`/trening/${mode.slug}`}
                className="flex items-center gap-4 rounded-3xl border border-border bg-card p-4"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15">
                  <Icon className="size-6 text-primary" aria-hidden />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-lg font-bold">{mode.title}</span>
                  <span className="text-sm leading-snug text-muted-foreground">
                    {mode.description}
                  </span>
                  {!mode.available && (
                    <span className="mt-2">
                      <SoonBadge />
                    </span>
                  )}
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>

      <Link href="/lekcje" className="flex items-center justify-center text-muted-foreground underline">
        Dotychczasowe lekcje
      </Link>
    </Screen>
  );
}
