'use client';

import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import type { Construction } from '@/features/phrases/repo';
import { cn } from '@/lib/utils';
import { TIMER_OPTIONS } from './session';
import { MIXED, type Exercise } from './tasks';

export type Options = { exercise: Exercise; choice: string; timer: number };

const EXERCISES: { value: Exercise; title: string; hint: string }[] = [
  { value: 'transfer', title: 'Transfer', hint: 'Nowa sytuacja, ta sama konstrukcja.' },
  { value: 'reaction', title: 'Reakcja', hint: 'Pytanie po angielsku, odpowiadasz od razu.' },
];

const chosen = 'bg-primary text-primary-foreground hover:bg-primary';

type Props = {
  constructions: Construction[];
  options: Options;
  taskCount: number;
  onChange: (options: Options) => void;
  onStart: () => void;
};

export function Setup({ constructions, options, taskCount, onChange, onStart }: Props) {
  return (
    <Screen title="Szybka reakcja" backHref="/learn">
      <div className="grid grid-cols-2 gap-3">
        {EXERCISES.map(({ value, title, hint }) => (
          <Button
            key={value}
            variant="secondary"
            aria-pressed={options.exercise === value}
            className={cn(
              'h-auto flex-col rounded-2xl p-3 whitespace-normal',
              options.exercise === value && chosen
            )}
            onClick={() => onChange({ ...options, exercise: value })}
          >
            <span className="text-lg font-bold">{title}</span>
            <span className="text-xs">{hint}</span>
          </Button>
        ))}
      </div>

      <Panel>
        <label htmlFor="construction" className="label-text text-muted-foreground">
          Zestaw
        </label>
        <select
          id="construction"
          className="mt-2 w-full rounded-2xl border border-input bg-background px-3"
          value={options.choice}
          onChange={(event) => onChange({ ...options, choice: event.target.value })}
        >
          <option value={MIXED}>Mieszany — różne konstrukcje</option>
          {constructions.map((construction) => (
            <option key={construction.id} value={construction.id}>
              {construction.pattern}
            </option>
          ))}
        </select>

        {options.exercise === 'reaction' && (
          <>
            <h2 className="label-text mt-4 text-muted-foreground">Czas na rozpoczęcie</h2>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {TIMER_OPTIONS.map((seconds) => (
                <Button
                  key={seconds}
                  variant="secondary"
                  aria-pressed={options.timer === seconds}
                  className={cn('rounded-2xl px-0', options.timer === seconds && chosen)}
                  onClick={() => onChange({ ...options, timer: seconds })}
                >
                  {seconds === 0 ? 'Bez' : `${seconds} s`}
                </Button>
              ))}
            </div>
          </>
        )}
      </Panel>

      <Button size="lg" className="h-16 rounded-2xl text-lg font-bold" onClick={onStart}>
        Start — zadań: {taskCount}
      </Button>
      {taskCount < 10 && (
        <p className="text-center text-sm text-muted-foreground">
          Dla jednej konstrukcji jest na razie tyle różnych zadań. Pełne 10 daje zestaw mieszany.
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Mikrofon nie jest potrzebny. Nic nie jest oceniane automatycznie ani zapisywane.
      </p>
    </Screen>
  );
}
