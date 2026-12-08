'use client';

import { MenuIcon, XIcon } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { type ReactNode, useEffect, useState } from 'react';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';

const DESKTOP = '(min-width: 64rem)';

export function AdminShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  // Si la ventana crece hasta escritorio con el cajón abierto, el diálogo modal seguiría atrapando el foco.
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP);
    const onChange = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  return (
    <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-dvh">
          <AdminSidebar />
        </aside>

        {/* Sin Portal: el cajón queda dentro de .theme-archive y hereda sus colores. */}
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 lg:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-left lg:hidden"
        >
          <Dialog.Title className="sr-only">Menú del panel</Dialog.Title>
          <Dialog.Close className="absolute top-5 right-4 z-10 inline-flex size-10 items-center justify-center rounded-md text-sidebar-foreground outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring">
            <XIcon aria-hidden="true" className="size-5" />
            <span className="sr-only">Cerrar menú</span>
          </Dialog.Close>
          <AdminSidebar onNavigate={closeMenu} />
        </Dialog.Content>

        <div className="flex min-w-0 flex-col">
          <AdminHeader
            menuButton={
              <Dialog.Trigger className="inline-flex size-10 items-center justify-center rounded-md border border-border bg-card text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
                <MenuIcon aria-hidden="true" className="size-5" />
                <span className="sr-only">Abrir menú</span>
              </Dialog.Trigger>
            }
          />
          <div id="contenido" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </div>
        </div>
      </div>
    </Dialog.Root>
  );
}
