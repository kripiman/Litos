import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/sonner';
import { AdminShell } from '@/features/admin/shell/AdminShell';

export const metadata: Metadata = {
  title: {
    default: 'Panel de administración',
    template: '%s · Panel Litos',
  },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="theme-archive min-h-dvh bg-background text-foreground">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>
      <AdminShell>{children}</AdminShell>
      <Toaster position="bottom-right" />
    </div>
  );
}
