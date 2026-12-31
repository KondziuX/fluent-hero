'use client';

import { Volume2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { CATEGORY_NAMES } from '@/features/personalization/preferences';
import { useSpeech } from '@/features/voice/use-speech';
import { CategorySelect, ConstructionSelect, fieldStyle } from './fields';
import {
  NO_FILTER,
  addPhrase,
  editPhrase,
  filterPhrases,
  setArchived,
  setSelected,
  trainingPhrases,
  type Draft,
  type Filter,
  type OwnPhrase,
  type SentencePair,
} from './model';
import { EMPTY_DRAFT, PhraseForm } from './phrase-form';
import { TransferPanel } from './transfer-panel';
import { useMyPhrases } from './use-my-phrases';

const NOT_SYNCED =
  'Frazy są zapisane tylko w tej przeglądarce i nie synchronizują się między urządzeniami. Wyczyszczenie danych przeglądarki je usunie, a osoba z dostępem do urządzenia może je odczytać. Rób eksport.';

type Props = { userId: string; builtIn: SentencePair[] };

export function MyPhrasesScreen({ userId, builtIn }: Props) {
  const { loaded, raw, error, clearError, apply } = useMyPhrases(userId);
  const { speak, stop, settings, isMissing } = useSpeech();
  const [filter, setFilter] = useState<Filter>(NO_FILTER);
  const [editing, setEditing] = useState<'new' | OwnPhrase | null>(null);
  const patch = (next: Partial<Filter>) => setFilter((previous) => ({ ...previous, ...next }));

  useEffect(() => () => stop(), [stop]);

  if (!loaded.ok) {
    return (
      <Screen title="Moje frazy">
        <Panel>
          <p role="alert">
            Zapisanych fraz nie da się odczytać. Niczego nie nadpisuję — skopiuj poniższą treść w
            bezpieczne miejsce.
          </p>
          <textarea readOnly rows={8} className={`${fieldStyle} py-2 text-sm`} value={raw ?? ''} />
        </Panel>
      </Screen>
    );
  }

  const { phrases } = loaded;
  const visible = filterPhrases(phrases, filter);
  const chosen = trainingPhrases(phrases).length;

  function open(target: 'new' | OwnPhrase | null) {
    clearError();
    stop();
    setEditing(target);
  }

  function save(draft: Draft) {
    const saved = apply((list) =>
      editing && editing !== 'new'
        ? editPhrase(list, editing.id, draft, builtIn)
        : addPhrase(list, draft, builtIn)
    );
    if (saved) setEditing(null);
  }

  if (editing) {
    return (
      <Screen title="Moje frazy">
        <PhraseForm
          title={editing === 'new' ? 'Nowa fraza' : 'Edycja frazy'}
          initial={editing === 'new' ? EMPTY_DRAFT : editing}
          error={error}
          onSave={save}
          onCancel={() => open(null)}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Moje frazy" subtitle="Twoje własne zdania do ćwiczenia.">
      <p className="rounded-2xl border border-border p-3 text-sm text-muted-foreground">{NOT_SYNCED}</p>
      <Button size="lg" className="rounded-2xl font-bold" onClick={() => open('new')}>
        Dodaj frazę
      </Button>
      {chosen > 0 ? (
        <Button asChild variant="outline" size="lg" className="rounded-2xl">
          <Link href="/moje-frazy/trening">Trenuj wybrane ({chosen})</Link>
        </Button>
      ) : (
        <p className="text-center text-muted-foreground">
          Zaznacz „Do treningu” przy frazie, żeby ją ćwiczyć.
        </p>
      )}

      {phrases.length > 0 && (
        <Panel>
          <div className="flex flex-col gap-3">
            <label className="block">
              <span className="label-text text-muted-foreground">Szukaj</span>
              <input
                type="search"
                className={fieldStyle}
                value={filter.query}
                onChange={(e) => patch({ query: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="label-text text-muted-foreground">Pokaż</span>
              <select
                className={fieldStyle}
                value={filter.status}
                onChange={(e) => patch({ status: e.target.value as Filter['status'] })}
              >
                <option value="active">Aktywne</option>
                <option value="selected">Wybrane do treningu</option>
                <option value="archived">Zarchiwizowane</option>
              </select>
            </label>
            <CategorySelect
              label="Kategoria"
              emptyLabel="Wszystkie"
              value={filter.categoryId}
              onChange={(categoryId) => patch({ categoryId })}
            />
            <ConstructionSelect
              label="Konstrukcja"
              emptyLabel="Wszystkie"
              value={filter.constructionId}
              onChange={(constructionId) => patch({ constructionId })}
            />
          </div>
        </Panel>
      )}

      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <p className="text-muted-foreground" aria-live="polite">
        {phrases.length === 0 ? 'Nie masz jeszcze własnych fraz.' : `Pokazane: ${visible.length}`}
      </p>

      {visible.map((phrase) => (
        <Panel key={phrase.id}>
          <p lang="en" className="text-lg font-bold break-words">
            {phrase.en}
          </p>
          <p className="break-words">{phrase.pl}</p>
          <p className="mt-1 text-sm text-muted-foreground">{CATEGORY_NAMES[phrase.categoryId]}</p>
          {!phrase.archivedAt && (
            <label className="flex min-h-12 items-center gap-3">
              <input
                type="checkbox"
                className="size-5 accent-primary"
                checked={phrase.selected}
                onChange={(e) => apply((list) => setSelected(list, phrase.id, e.target.checked))}
              />
              Do treningu
            </label>
          )}
          <div className="mt-2 grid grid-cols-3 gap-2">
            <Button
              variant="secondary"
              className="rounded-2xl px-0"
              aria-label="Odsłuchaj po angielsku"
              disabled={isMissing(settings.accent)}
              onClick={() => speak(phrase.en, settings.accent)}
            >
              <Volume2 aria-hidden />
            </Button>
            <Button variant="secondary" className="rounded-2xl px-0" onClick={() => open(phrase)}>
              Edytuj
            </Button>
            <Button
              variant="outline"
              className="rounded-2xl px-0"
              onClick={() => apply((list) => setArchived(list, phrase.id, !phrase.archivedAt))}
            >
              {phrase.archivedAt ? 'Przywróć' : 'Archiwizuj'}
            </Button>
          </div>
        </Panel>
      ))}

      <TransferPanel
        phrases={phrases}
        builtIn={builtIn}
        onImport={(added) => apply((list) => ({ ok: true, phrases: [...list, ...added] }))}
      />
    </Screen>
  );
}
