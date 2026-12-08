'use client';

import { PlusIcon, SearchXIcon } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { Rock, RockDraft } from '@/features/catalog/rock';
import { seedRocks } from '@/features/catalog/seed';
import { useCatalog } from '@/features/catalog/store';
import { useCatalogHydrated } from '@/features/catalog/useCatalogHydrated';
import { DeleteRockDialog } from './DeleteRockDialog';
import { formatRockCount } from './format';
import { filterRocks, PAGE_SIZE, pageOfRock, paginate, sortRocks } from './query';
import { RockDetailDialog } from './RockDetailDialog';
import { RockFormDialog } from './RockFormDialog';
import { RocksPagination } from './RocksPagination';
import { RocksTable } from './RocksTable';
import { RocksToolbar } from './RocksToolbar';
import { useRocksUrlState } from './useRocksUrlState';

type DialogKind = 'detail' | 'form' | 'delete';
type DialogState = { kind: DialogKind; rock: Rock | null; open: boolean };

const CLOSED: DialogState = { kind: 'detail', rock: null, open: false };

export function RocksPage() {
  const hydrated = useCatalogHydrated();
  const rocks = useCatalog((state) => state.rocks);
  const { state, replaceState, setFilters, setPage, clearFilters } = useRocksUrlState();
  const [dialog, setDialog] = useState<DialogState>(CLOSED);
  // Cambiarla remonta el toolbar para que el buscador tome el valor nuevo de la URL.
  const [toolbarKey, setToolbarKey] = useState(0);
  const countRef = useRef<HTMLOutputElement>(null);
  const returnFocusRef = useRef<Element | null>(null);

  const sorted = useMemo(() => sortRocks(rocks), [rocks]);
  const filtered = useMemo(() => filterRocks(sorted, state), [sorted, state]);
  const current = paginate(filtered, state.page, PAGE_SIZE);

  useEffect(() => {
    if (hydrated && current.page !== state.page) setPage(current.page);
  }, [hydrated, current.page, state.page, setPage]);

  if (!hydrated) return <RocksSkeleton />;

  const open = (kind: DialogKind, rock: Rock | null) => {
    returnFocusRef.current = document.activeElement;
    setDialog({ kind, rock, open: true });
  };
  // Si el botón que abrió el diálogo ya no existe (fila borrada o filtrada, toolbar remontado,
  // diálogo de detalle cerrado), Radix devolvería el foco a <body>: lo dejamos en el contador.
  const restoreFocus = (event: Event) => {
    if (returnFocusRef.current?.isConnected) return;
    event.preventDefault();
    countRef.current?.focus();
  };
  const close = () => setDialog((previous) => ({ ...previous, open: false }));
  const isOpen = (kind: DialogKind) => dialog.open && dialog.kind === kind;

  const resetFilters = () => {
    clearFilters();
    setToolbarKey((key) => key + 1);
  };

  const saveRock = (draft: RockDraft) => {
    const catalog = useCatalog.getState();
    if (dialog.rock) {
      catalog.update(dialog.rock.id, draft);
      close();
      toast.success('Cambios guardados', { description: draft.name });
      return;
    }
    const before = new Set(catalog.rocks.map((rock) => rock.id));
    catalog.create(draft);
    const after = sortRocks(useCatalog.getState().rocks);
    const added = after.find((rock) => !before.has(rock.id));
    close();
    toast.success('Roca agregada', { description: draft.name });
    replaceState({
      search: '',
      classification: 'todas',
      status: 'todos',
      page: added ? pageOfRock(after, added.id, PAGE_SIZE) : 1,
    });
    setToolbarKey((key) => key + 1);
  };

  const deleteRock = (rock: Rock) => {
    try {
      useCatalog.getState().remove(rock.id);
      toast.success('Roca eliminada', { description: rock.name });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo eliminar la roca.');
    }
  };

  const toggleStatus = (rock: Rock) => {
    const next = rock.status === 'activa' ? 'inactiva' : 'activa';
    try {
      useCatalog.getState().setStatus(rock.id, next);
      toast.success(`${rock.name} ahora está ${next}`);
      if (state.status !== 'todos') countRef.current?.focus();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo cambiar el estado.');
    }
  };

  const resetCatalog = () => {
    useCatalog.getState().reset();
    toast.success('Catálogo restaurado', {
      description: `Volvieron las ${seedRocks.length} rocas originales.`,
    });
  };

  const filtering =
    state.search !== '' || state.classification !== 'todas' || state.status !== 'todos';

  return (
    <div className="grid grid-cols-1 gap-6">
      <RocksToolbar
        key={toolbarKey}
        filters={state}
        onFiltersChange={setFilters}
        onAdd={() => open('form', null)}
        onReset={resetCatalog}
      />

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <output
          ref={countRef}
          tabIndex={-1}
          className="text-sm font-medium tabular-nums outline-none"
        >
          {formatRockCount(filtered.length)}
          {filtering && <span className="text-muted-foreground"> de {rocks.length}</span>}
        </output>
      </div>

      {rocks.length === 0 ? (
        <EmptyState
          title="El catálogo está vacío"
          text="Agrega una roca o restaura el catálogo inicial para volver a empezar."
          action={
            <Button size="lg" onClick={() => open('form', null)}>
              <PlusIcon aria-hidden="true" />
              Agregar roca
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Ninguna roca coincide con estos filtros"
          text="Prueba con otro nombre o cambia la clasificación y el estado."
          action={
            <Button variant="outline" size="lg" onClick={resetFilters}>
              <SearchXIcon aria-hidden="true" />
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <>
          <RocksTable
            rocks={current.items}
            caption={`Rocas del catálogo, página ${current.page} de ${current.pageCount}`}
            onView={(rock) => open('detail', rock)}
            onEdit={(rock) => open('form', rock)}
            onToggleStatus={toggleStatus}
            onDelete={(rock) => open('delete', rock)}
          />
          <RocksPagination
            page={current.page}
            pageCount={current.pageCount}
            onPageChange={setPage}
          />
        </>
      )}

      <RockDetailDialog
        open={isOpen('detail')}
        rock={dialog.rock}
        onOpenChange={(next) => !next && close()}
        onEdit={(rock) => open('form', rock)}
        onCloseAutoFocus={restoreFocus}
      />
      <RockFormDialog
        open={isOpen('form')}
        rock={dialog.rock}
        onOpenChange={(next) => !next && close()}
        onSubmit={saveRock}
        onCloseAutoFocus={restoreFocus}
      />
      <DeleteRockDialog
        open={isOpen('delete')}
        rock={dialog.rock}
        onOpenChange={(next) => !next && close()}
        onConfirm={deleteRock}
        onCloseAutoFocus={restoreFocus}
      />
    </div>
  );
}

type EmptyStateProps = { title: string; text: string; action: ReactNode };

function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <section
      aria-labelledby="rocas-vacio"
      className="grid justify-items-center gap-3 rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center"
    >
      <h2 id="rocas-vacio" className="text-lg font-semibold">
        {title}
      </h2>
      <p className="max-w-md text-sm text-muted-foreground">{text}</p>
      <div className="mt-2">{action}</div>
    </section>
  );
}

export function RocksSkeleton() {
  return (
    <div className="grid gap-6">
      <output className="block text-sm text-muted-foreground">
        Cargando el catálogo guardado en este navegador…
      </output>
      <div aria-hidden="true" className="grid gap-4">
        <div className="h-24 animate-pulse rounded-lg bg-muted" />
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}
