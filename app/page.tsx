import { SignInButton } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect('/learn');
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-end gap-6 px-6 pt-16 pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <div className="flex flex-1 flex-col justify-center gap-4">
        <p className="text-lg font-bold text-primary">Fluent Hero</p>
        <h1 className="text-4xl leading-tight font-extrabold">
          Mów po angielsku swobodnie i po swojemu.
        </h1>
        <p className="text-lg text-muted-foreground">
          Krótkie treningi mówienia na poziomie B1/B2.
        </p>
      </div>
      <SignInButton mode="modal" forceRedirectUrl="/learn">
        <Button size="lg" className="h-16 rounded-2xl text-lg font-bold">
          Zaloguj się
        </Button>
      </SignInButton>
    </main>
  );
}
