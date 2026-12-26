import { Panel, Screen } from '@/components/screen';

const METRICS = [
  'Czas treningu',
  'Przećwiczone frazy',
  'Opanowane frazy',
  'Frazy do powtórki',
  'Historia sesji',
];

export default function ProgressPage() {
  return (
    <Screen title="Postępy" subtitle="Pokażemy tylko to, co naprawdę zmierzymy.">
      <Panel>
        <dl className="flex flex-col divide-y divide-border">
          {METRICS.map((metric) => (
            <div key={metric} className="flex items-center justify-between gap-3 py-3">
              <dt className="text-lg">{metric}</dt>
              <dd className="text-muted-foreground">brak pomiaru</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <p className="text-muted-foreground">Statystyki pojawią się w Etapie 12.</p>
    </Screen>
  );
}
