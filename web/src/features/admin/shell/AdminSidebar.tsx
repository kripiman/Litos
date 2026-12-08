'use client';

import { ArrowUpRightIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LitosMark } from '@/components/brand/LitosMark';
import LineSidebar from '@/components/reactbits/LineSidebar';
import { ADMIN_SECTIONS, sectionFor } from './sections';

const LABELS = ADMIN_SECTIONS.map((section) => section.label);

const FOCUS_RING =
  'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar';

type AdminSidebarProps = {
  /** El cajón móvil lo usa para cerrarse al elegir un destino. */
  onNavigate?: () => void;
};

export function AdminSidebar({ onNavigate }: AdminSidebarProps) {
  const pathname = usePathname();
  const current = sectionFor(pathname);
  const activeIndex = ADMIN_SECTIONS.indexOf(current);

  return (
    <div className="flex h-full flex-col bg-sidebar px-5 py-6 text-sidebar-foreground">
      <Link
        href="/admin"
        onClick={onNavigate}
        className={`flex items-center gap-3 self-start ${FOCUS_RING}`}
      >
        <LitosMark className="size-8 text-sidebar-primary" />
        <span className="flex flex-col leading-none">
          <span className="font-heading text-lg font-semibold tracking-tight">Litos</span>
          <span className="mt-1 font-mono text-[0.7rem] tracking-[0.18em] text-sidebar-foreground/75 uppercase">
            Panel
          </span>
        </span>
      </Link>

      <LineSidebar
        key={current.href}
        ariaLabel="Secciones del panel"
        items={LABELS}
        defaultActive={activeIndex}
        markerColor="color-mix(in srgb, var(--sidebar-foreground) 40%, transparent)"
        markerLength={24}
        maxShift={10}
        proximityRadius={70}
        fontSize={1}
        itemGap={18}
        className="mt-10"
        renderItem={(content, index) => {
          const section = ADMIN_SECTIONS[index];
          return (
            <Link
              href={section.href}
              onClick={onNavigate}
              aria-current={index === activeIndex ? 'page' : undefined}
              className={`before:absolute before:-inset-x-4 before:-inset-y-2 before:content-[''] ${FOCUS_RING}`}
            >
              {content}
            </Link>
          );
        }}
      />

      <Link
        href="/"
        className={`mt-auto inline-flex items-center gap-1.5 self-start text-sm text-sidebar-foreground/80 underline-offset-4 hover:text-sidebar-foreground hover:underline ${FOCUS_RING}`}
      >
        Ver sitio público
        <ArrowUpRightIcon aria-hidden="true" className="size-4" />
      </Link>
    </div>
  );
}
