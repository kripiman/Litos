import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RocksPage, RocksSkeleton } from '@/features/admin/rocks/RocksPage';

export const metadata: Metadata = {
  title: 'Rocas',
};

export default function RocksAdminPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Administración de rocas
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Agrega, edita o retira rocas del catálogo. Las inactivas siguen guardadas pero no aparecen
          en la app.
        </p>
      </header>
      <Suspense fallback={<RocksSkeleton />}>
        <RocksPage />
      </Suspense>
    </main>
  );
}
