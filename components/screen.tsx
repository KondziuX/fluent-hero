import Link from 'next/link';

/** Wspólny układ ekranu: duży nagłówek i treść w jednej kolumnie. */
export function Screen({
  title,
  subtitle,
  backHref,
  children,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 py-6">
      <header className="flex flex-col gap-1">
        {backHref && (
          <Link href={backHref} className="inline-flex w-fit items-center text-muted-foreground">
            ← Wróć
          </Link>
        )}
        <h1 className="text-3xl font-extrabold">{title}</h1>
        {subtitle && <p className="text-lg text-muted-foreground">{subtitle}</p>}
      </header>
      {children}
    </div>
  );
}

export function Panel({ children }: { children: React.ReactNode }) {
  return <section className="rounded-3xl border border-border bg-card p-5">{children}</section>;
}

export function SoonBadge() {
  return <span className="badge badge-muted">Wkrótce</span>;
}
