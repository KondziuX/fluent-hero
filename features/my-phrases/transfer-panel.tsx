'use client';

import { useState, type ChangeEvent } from 'react';
import { Panel } from '@/components/screen';
import { Button } from '@/components/ui/button';
import type { OwnPhrase, SentencePair } from './model';
import { MAX_FILE_BYTES, planImport, readRows, toCsv, toJson, type ImportPlan } from './transfer';

function download(content: string, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

type Props = {
  phrases: OwnPhrase[];
  builtIn: SentencePair[];
  onImport: (added: OwnPhrase[]) => boolean;
};

export function TransferPanel({ phrases, builtIn, onImport }: Props) {
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setPlan(null);
    setMessage(null);
    try {
      if (file.size > MAX_FILE_BYTES) throw new Error('Plik jest za duży (limit 1 MB).');
      setPlan(planImport(readRows(await file.text(), file.name), phrases, builtIn));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Nie udało się odczytać pliku.');
    }
    input.value = '';
  }

  function confirm() {
    if (!plan) return;
    if (onImport(plan.toAdd)) setMessage(`Dodano fraz: ${plan.toAdd.length}.`);
    else setMessage('Import się nie udał — nic nie zapisano.');
    setPlan(null);
  }

  return (
    <Panel>
      <h2 className="text-xl font-bold">Import i eksport</h2>
      <p className="text-sm text-muted-foreground">
        Eksport obejmuje wszystkie frazy, także zarchiwizowane. To jedyny sposób na kopię i
        przeniesienie na inne urządzenie.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          className="rounded-2xl"
          disabled={phrases.length === 0}
          onClick={() => download(toJson(phrases), 'moje-frazy.json', 'application/json')}
        >
          Eksport JSON
        </Button>
        <Button
          variant="secondary"
          className="rounded-2xl"
          disabled={phrases.length === 0}
          onClick={() => download(toCsv(phrases), 'moje-frazy.csv', 'text/csv')}
        >
          Eksport CSV
        </Button>
      </div>
      <label className="mt-3 block">
        <span className="label-text text-muted-foreground">Import z pliku JSON lub CSV</span>
        <input type="file" accept=".json,.csv" className="mt-1 w-full text-sm" onChange={choose} />
      </label>

      {plan && (
        <div className="mt-3">
          <p>
            Do dodania: {plan.toAdd.length} · duplikaty: {plan.duplicates} · błędy:{' '}
            {plan.errors.length}
          </p>
          <ul className="mt-1 text-sm text-destructive">
            {plan.errors.slice(0, 10).map((error) => (
              <li key={error.row}>
                Fraza {error.row}: {error.message}
              </li>
            ))}
          </ul>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="outline" className="rounded-2xl" onClick={() => setPlan(null)}>
              Anuluj
            </Button>
            <Button className="rounded-2xl" disabled={plan.toAdd.length === 0} onClick={confirm}>
              Importuj
            </Button>
          </div>
        </div>
      )}
      {message && (
        <p role="status" className="mt-3">
          {message}
        </p>
      )}
    </Panel>
  );
}
