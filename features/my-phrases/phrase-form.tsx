'use client';

import { useState, type FormEvent } from 'react';
import { Panel } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { CategorySelect, ConstructionSelect, fieldStyle } from './fields';
import type { Draft } from './model';

export const EMPTY_DRAFT: Draft = {
  pl: '',
  en: '',
  categoryId: 'ST',
  constructionId: null,
  situation: '',
};

type Props = {
  title: string;
  initial: Draft;
  error: string | null;
  onSave: (draft: Draft) => void;
  onCancel: () => void;
};

export function PhraseForm({ title, initial, error, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState(initial);
  const set = (patch: Partial<Draft>) => setDraft((previous) => ({ ...previous, ...patch }));

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave(draft);
  }

  return (
    <Panel>
      <h2 className="text-xl font-bold">{title}</h2>
      <form className="mt-3 flex flex-col gap-3" onSubmit={submit}>
        {(
          [
            ['pl', 'Po polsku', 'pl', 300],
            ['en', 'Po angielsku', 'en', 300],
            ['situation', 'Kontekst sytuacyjny (opcjonalnie)', 'pl', 500],
          ] as const
        ).map(([key, label, lang, max]) => (
          <label key={key} className="block">
            <span className="label-text text-muted-foreground">{label}</span>
            <textarea
              lang={lang}
              rows={2}
              maxLength={max}
              required={key !== 'situation'}
              className={`${fieldStyle} py-2`}
              value={draft[key]}
              onChange={(e) => set({ [key]: e.target.value })}
            />
          </label>
        ))}
        <CategorySelect
          label="Kategoria"
          value={draft.categoryId}
          onChange={(value) => set({ categoryId: value as Draft['categoryId'] })}
        />
        <ConstructionSelect
          label="Konstrukcja"
          value={draft.constructionId ?? ''}
          emptyLabel="Bez konstrukcji"
          onChange={(value) => set({ constructionId: value || null })}
        />
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="rounded-2xl font-bold">
          Zapisz
        </Button>
        <Button type="button" variant="outline" size="lg" className="rounded-2xl" onClick={onCancel}>
          Anuluj
        </Button>
      </form>
    </Panel>
  );
}
