'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

/** Podpowiedzi są domyślnie zwinięte. Zmiana `key` zwija je ponownie. */
export function Hints({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Button variant="ghost" className="text-muted-foreground" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Ukryj podpowiedź' : 'Pokaż podpowiedź'}
      </Button>
      {open && <div className="px-4 pb-2">{children}</div>}
    </div>
  );
}
