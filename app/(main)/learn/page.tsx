import { ChevronRight, Target } from 'lucide-react';
import Link from 'next/link';
import { Panel, Screen, SoonBadge } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { DAILY_GOAL_MINUTES, TRAINING_MODES } from '@/lib/training-modes';

export default function StartPage() {
  return (
    <Screen title="Start">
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
        <Link href="/lekcje">Kontynuuj trening</Link>
      </Button>
      <p className="-mt-2 text-center text-sm text-muted-foreground">
        Na razie prowadzi do dotychczasowych lekcji.
      </p>

      <ul className="flex flex-col gap-3">
        {TRAINING_MODES.map((mode) => (
          <li key={mode.slug}>
            <Link
              href={`/trening/${mode.slug}`}
              className="flex min-h-20 items-center justify-between gap-3 rounded-3xl border border-border bg-card p-5"
            >
              <span className="text-lg font-bold">{mode.title}</span>
              <span className="flex items-center gap-2">
                <SoonBadge />
                <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
