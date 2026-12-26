import { SignOutButton } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import { Panel, Screen, SoonBadge } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { VoiceSettings } from '@/features/voice/voice-settings';

const UPCOMING = [
  'Dzienny cel i liczba nowych fraz',
  'Trzy obszary życia (80/20)',
  'Limit czasu w szybkiej reakcji',
];

export default async function SettingsPage() {
  const user = await currentUser();

  return (
    <Screen title="Ustawienia">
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
