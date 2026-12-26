import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="bg-card rounded-[24px] p-6 shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border">
        <h2 className="text-2xl font-bold mb-2 text-foreground">Witaj w centrum dowodzenia!</h2>
        <p className="text-muted-foreground mb-4">
          Tylko osoby z listy <code className="bg-secondary px-1 rounded">ADMIN_EMAILS</code> widzą ten ekran.
        </p>
        <div className="flex gap-4 flex-wrap">
          <Button variant="outline" disabled>
            Zarządzaj Lekcjami (Coming soon)
          </Button>
          <Button asChild>
            <Link href="/">Wróć do aplikacji</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}