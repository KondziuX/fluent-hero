import { SignOutButton } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import { Panel, Screen, SoonBadge } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { PrioritySettings } from '@/features/personalization/priority-settings';
import type { CategoryId } from '@/features/personalization/preferences';
import { listTrainingPhrases } from '@/features/phrases/repo';
import { VoiceSettings } from '@/features/voice/voice-settings';

const UPCOMING = [
  'Dzienny cel i liczba nowych fraz',
  'Limit czasu w szybkiej reakcji',
];

export default async function SettingsPage() {
  const user = await currentUser();
  const phraseCounts: Partial<Record<CategoryId, number>> = {};
  for (const { categoryId } of await listTrainingPhrases()) {
    phraseCounts[categoryId] = (phraseCounts[categoryId] ?? 0) + 1;
  }

  return (
    <Screen title="Ustawienia">
      {user && <PrioritySettings userId={user.id} phraseCounts={phraseCounts} />}

      <VoiceSettings />

      <Panel>
        <h2 className="text-xl font-bold">Konto</h2>
        <p className="break-all text-muted-foreground">
          {user?.primaryEmailAddress?.emailAddress}
        </p>
        <SignOutButton redirectUrl="/">
          <Button variant="outline" size="lg" className="mt-4 w-full rounded-2xl">
            Wyloguj się
          </Button>
        </SignOutButton>
      </Panel>

      <Panel>
        <SoonBadge />
        <ul className="mt-3 flex flex-col gap-2">
          {UPCOMING.map((item) => (
            <li key={item} className="text-muted-foreground">
              {item}
            </li>
          ))}
        </ul>
      </Panel>
    </Screen>
  );
}
