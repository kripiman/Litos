'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LitosMark } from '@/components/brand/LitosMark';
import PillNav from '@/components/reactbits/PillNav';
import { ProgressiveBlur } from '@/components/ui/skiper-ui/skiper41';
import { NAV_ITEMS } from './content';

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40">
      <ProgressiveBlur position="top" backgroundColor="#111b1c" height="96px" blurAmount="6px" />
      <div className="relative mx-auto max-w-6xl px-4 py-3">
        <PillNav
          logo={<LitosMark className="text-amber" />}
          logoAlt="Litos, ir al inicio"
          logoHref="/"
          items={NAV_ITEMS}
          activeHref={pathname}
          linkComponent={Link}
          theme="dark"
          surface="glass"
          barColor="#192626"
          textColor="#efe8dc"
          highlightColor="#e9a93e"
          highlightTextColor="#1a1206"
          ariaLabel="Navegación principal"
        />
      </div>
    </header>
  );
}
