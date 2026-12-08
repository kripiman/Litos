'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ADMIN_SECTIONS, sectionFor } from './sections';

type AdminHeaderProps = {
  /** Botón que abre el menú en pantallas angostas; en escritorio la barra lateral está siempre visible. */
  menuButton: ReactNode;
};

export function AdminHeader({ menuButton }: AdminHeaderProps) {
  const pathname = usePathname();
  const current = sectionFor(pathname);
  const isHome = current.href === ADMIN_SECTIONS[0].href;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        {menuButton}
        <nav aria-label="Ruta" className="min-w-0 flex-1">
          <ol className="flex items-center gap-2 text-sm">
            <li className="text-muted-foreground">
              {isHome ? (
                'Panel'
              ) : (
                <Link
                  href="/admin"
                  className="rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Panel
                </Link>
              )}
            </li>
            <li aria-hidden="true" className="text-muted-foreground">
              /
            </li>
            <li aria-current="page" className="truncate font-medium text-foreground">
              {current.label}
            </li>
          </ol>
        </nav>
        <p className="basis-full text-xs text-muted-foreground sm:basis-auto">
          Demostración: los cambios se guardan en este navegador
        </p>
      </div>
    </header>
  );
}
