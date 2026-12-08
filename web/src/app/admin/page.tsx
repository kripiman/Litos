import type { Metadata } from 'next';
import { Dashboard } from '@/features/admin/dashboard/Dashboard';

export const metadata: Metadata = {
  title: { absolute: 'Dashboard · Panel Litos' },
};

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="mb-10">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Estado del catálogo de rocas y actividad de la app móvil.
        </p>
      </header>
      <Dashboard />
    </main>
  );
}
