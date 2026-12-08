'use client';

import { useEffect, useState } from 'react';
import { CATALOG_STORAGE_KEY, useCatalog } from './store';

/**
 * El catálogo vive en localStorage, que no existe en el servidor (ahí zustand ni siquiera
 * expone `persist`). Las pantallas de admin esperan a este hook para no mostrar el catálogo
 * semilla y luego saltar al guardado. Parte en false también en el cliente para que la
 * hidratación coincida con el HTML del servidor.
 */
export function useCatalogHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const { persist } = useCatalog;
    // Sin localStorage (datos del sitio bloqueados) zustand no expone persist: el catálogo
    // funciona en memoria con la semilla.
    if (!persist) {
      setHydrated(true);
      return;
    }
    // Otra pestaña guardó cambios: se recargan para no pisarlos con un estado viejo.
    const onStorage = (event: StorageEvent) => {
      if (event.key === CATALOG_STORAGE_KEY) void persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    const unsubscribe = persist.onFinishHydration(() => setHydrated(true));
    if (persist.hasHydrated()) setHydrated(true);
    else void persist.rehydrate();
    return () => {
      unsubscribe();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return hydrated;
}
