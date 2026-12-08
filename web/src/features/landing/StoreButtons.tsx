'use client';

import { AppStoreIcon, PlayStoreIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useState } from 'react';
import Magnet from '@/components/reactbits/Magnet';

const STORES = [
  { id: 'google-play', name: 'Google Play', caption: 'Próximamente en', icon: PlayStoreIcon },
  { id: 'app-store', name: 'App Store', caption: 'Próximamente en', icon: AppStoreIcon },
] as const;

type Store = (typeof STORES)[number];

/** La app aún no se publica: los botones avisan en vez de llevar a una tienda. */
export function StoreButtons({ align = 'start' }: { align?: 'start' | 'center' }) {
  const [pressed, setPressed] = useState<Store | null>(null);

  return (
    <div
      className={align === 'center' ? 'flex flex-col items-center' : 'flex flex-col items-start'}
    >
      <div className="flex flex-wrap gap-3">
        {STORES.map((store) => (
          <Magnet key={store.id} padding={40} magnetStrength={6} maxOffset={8}>
            <button
              type="button"
              onClick={() => setPressed(store)}
              className="flex min-h-12 items-center gap-3 rounded-xl border border-control-border bg-vitrine px-4 py-2 text-left transition-colors hover:border-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <HugeiconsIcon
                icon={store.icon}
                size={24}
                className="text-amber"
                aria-hidden="true"
              />
              <span className="flex flex-col leading-tight">
                <span className="text-xs text-paper-muted">{store.caption}</span>
                <span className="font-medium text-paper">{store.name}</span>
              </span>
            </button>
          </Magnet>
        ))}
      </div>
      <output className="mt-3 block min-h-6 text-sm text-paper-muted">
        {pressed
          ? `Litos todavía no está en ${pressed.name}. Este botón es una demostración: la publicación en tiendas viene más adelante.`
          : null}
      </output>
    </div>
  );
}
