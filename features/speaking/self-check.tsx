'use client';

import { useState } from 'react';
import { Panel } from '@/components/screen';

/** Samoocena — tylko dla użytkownika, nic nie jest zapisywane ani liczone przez aplikację. */
export function SelfCheck({ items }: { items: readonly string[] }) {
  const [checked, setChecked] = useState<string[]>([]);

  return (
    <Panel>
      <h2 className="text-lg font-bold">Oceń się sam</h2>
      <ul className="mt-2 flex flex-col">
        {items.map((item) => (
          <li key={item}>
            <label className="flex min-h-12 items-center gap-3">
              <input
                type="checkbox"
                className="size-5 accent-primary"
                checked={checked.includes(item)}
                onChange={() =>
                  setChecked((previous) =>
                    previous.includes(item)
                      ? previous.filter((other) => other !== item)
                      : [...previous, item]
                  )
                }
              />
              {item}
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted-foreground">Zaznaczenia znikają po wyjściu z ekranu.</p>
    </Panel>
  );
}
