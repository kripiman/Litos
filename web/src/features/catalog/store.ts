'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addRock, removeRock, setRockStatus, updateRock } from './catalog';
import { type Rock, type RockDraft, type RockStatus, rockListSchema } from './rock';
import { seedRocks } from './seed';

type CatalogState = {
  rocks: Rock[];
  create: (draft: RockDraft) => void;
  update: (id: string, draft: RockDraft) => void;
  remove: (id: string) => void;
  setStatus: (id: string, status: RockStatus) => void;
  reset: () => void;
};

export const CATALOG_STORAGE_KEY = 'litos-catalogo';

export const useCatalog = create<CatalogState>()(
  persist(
    (set) => ({
      rocks: [...seedRocks],
      create: (draft) => set(({ rocks }) => ({ rocks: addRock(rocks, draft, new Date()) })),
      update: (id, draft) => set(({ rocks }) => ({ rocks: updateRock(rocks, id, draft) })),
      remove: (id) => set(({ rocks }) => ({ rocks: removeRock(rocks, id) })),
      setStatus: (id, status) => set(({ rocks }) => ({ rocks: setRockStatus(rocks, id, status) })),
      reset: () => set({ rocks: [...seedRocks] }),
    }),
    {
      name: CATALOG_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ rocks }) => ({ rocks }),
      merge: (persisted, current) => {
        const stored = rockListSchema.safeParse((persisted as { rocks?: unknown } | null)?.rocks);
        return stored.success ? { ...current, rocks: stored.data } : current;
      },
    },
  ),
);
