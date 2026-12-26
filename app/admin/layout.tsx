import { requireAdmin } from '@/lib/auth';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Fluent-Hero Admin</h1>
          <span className="badge badge-muted text-xs">
            Tryb Administratora
          </span>
        </div>
      </header>
      <main className="container mx-auto p-8">
        {children}
      </main>
    </div>
  );
}