import { SignOutButton } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Brak dostępu | Fluent Hero',
};

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-2xl font-bold">Brak dostępu</h1>
      <p className="max-w-sm text-muted-foreground">
        Ta aplikacja jest prywatna. To konto nie ma uprawnień do jej używania.
      </p>
      <SignOutButton redirectUrl="/">
        <Button size="lg" className="rounded-full">
          Wyloguj się
        </Button>
      </SignOutButton>
    </main>
  );
}
