'use client';

import { BarChart3, Home, MessageSquareText, Settings, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS, isNavActive, type NavHref } from '@/lib/navigation';
import { cn } from '@/lib/utils';

const ICONS: Record<NavHref, LucideIcon> = {
  '/learn': Home,
  '/moje-frazy': MessageSquareText,
  '/postepy': BarChart3,
  '/ustawienia': Settings,
};

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Główna nawigacja"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {NAV_ITEMS.map(({ href, label }) => {
          const Icon = ICONS[href];
          const active = isNavActive(pathname, href);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold',
                  active ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                <Icon className="size-6" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
