'use client';

import { Panel } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { SESSION_SIZE } from '@/features/training/session';
import { CATEGORY_IDS } from '@/lib/content-schema';
import { cn } from '@/lib/utils';
import {
  CATEGORY_NAMES,
  PRIORITY_COUNT,
  SHARE_OPTIONS,
  isActive,
  togglePriority,
  type CategoryId,
} from './preferences';
import { priorityQuota } from './selection';
import { usePreferences } from './use-preferences';

const chosenStyle = 'bg-primary text-primary-foreground hover:bg-primary';

type Props = { userId: string; phraseCounts: Partial<Record<CategoryId, number>> };

export function PrioritySettings({ userId, phraseCounts }: Props) {
  const { preferences, save, failed } = usePreferences(userId);
  const { priorities, share } = preferences;
  const full = priorities.length >= PRIORITY_COUNT;
  const quota = priorityQuota(share);
  const available = priorities.reduce((sum, id) => sum + (phraseCounts[id] ?? 0), 0);

  return (
    <Panel>
      <h2 className="text-xl font-bold">Priorytety nauki</h2>
      <p className="text-muted-foreground" aria-live="polite">
        Wybrano {priorities.length} z {PRIORITY_COUNT}.
        {!isActive(preferences) && ' Priorytety działają po wybraniu trzech.'}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {CATEGORY_IDS.map((id) => {
          const selected = priorities.includes(id);
          return (
            <Button
              key={id}
              variant="secondary"
              aria-pressed={selected}
              disabled={!selected && full}
              className={cn(
                'h-auto min-h-12 justify-between rounded-2xl text-left whitespace-normal',
                selected && chosenStyle
              )}
              onClick={() => save(togglePriority(preferences, id))}
            >
              <span>{CATEGORY_NAMES[id]}</span>
              <span className="text-xs">fraz: {phraseCounts[id] ?? 0}</span>
            </Button>
          );
        })}
      </div>

      <h3 className="label-text mt-4 text-muted-foreground">Udział priorytetów</h3>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {SHARE_OPTIONS.map((value) => (
          <Button
            key={value}
            variant="secondary"
            aria-pressed={share === value}
            className={cn('rounded-2xl px-0', share === value && chosenStyle)}
            onClick={() => save({ ...preferences, share: value })}
          >
            {value}/{100 - value}
          </Button>
        ))}
      </div>

      {isActive(preferences) && (
        <p className="mt-3">
          W sesji {SESSION_SIZE} fiszek: {Math.min(quota, available)} z priorytetów,{' '}
          {SESSION_SIZE - Math.min(quota, available)} z pozostałych.
          {available < quota && ' W wybranych kategoriach jest za mało fraz, więc resztę uzupełniamy.'}
        </p>
      )}
      {failed && (
        <p role="alert" className="mt-2 text-destructive">
          Nie udało się zapisać — przeglądarka blokuje pamięć.
        </p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">
        Dotyczy losowania fiszek głosowych. To nie są powtórki ani dobór nowych fraz. Zapis tylko na
        tym urządzeniu.
      </p>
    </Panel>
  );
}
