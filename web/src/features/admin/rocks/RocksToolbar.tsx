'use client';

import { PlusIcon, RotateCcwIcon, SearchIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CLASSIFICATION_LABELS,
  CLASSIFICATIONS,
  ROCK_STATUSES,
  STATUS_LABELS,
} from '@/features/catalog/rock';
import { seedRocks } from '@/features/catalog/seed';
import type { RocksFilters } from './query';

const SEARCH_DELAY_MS = 250;

type RocksToolbarProps = {
  filters: RocksFilters;
  onFiltersChange: (patch: Partial<RocksFilters>) => void;
  onAdd: () => void;
  onReset: () => void;
};

export function RocksToolbar({ filters, onFiltersChange, onAdd, onReset }: RocksToolbarProps) {
  const classificationId = useId();
  const statusId = useId();

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <ResetCatalogButton onConfirm={onReset} />
        <Button onClick={onAdd} size="lg">
          <PlusIcon aria-hidden="true" />
          Agregar roca
        </Button>
      </div>
      <search className="grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <SearchField value={filters.search} onCommit={(search) => onFiltersChange({ search })} />
        <div className="grid gap-1.5">
          <Label htmlFor={classificationId}>Clasificación</Label>
          <Select
            value={filters.classification}
            onValueChange={(value) =>
              onFiltersChange({ classification: value as RocksFilters['classification'] })
            }
          >
            <SelectTrigger id={classificationId} className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem>
              {CLASSIFICATIONS.map((classification) => (
                <SelectItem key={classification} value={classification}>
                  {CLASSIFICATION_LABELS[classification]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={statusId}>Estado</Label>
          <Select
            value={filters.status}
            onValueChange={(value) => onFiltersChange({ status: value as RocksFilters['status'] })}
          >
            <SelectTrigger id={statusId} className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              {ROCK_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {STATUS_LABELS[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </search>
    </div>
  );
}

type SearchFieldProps = { value: string; onCommit: (value: string) => void };

/**
 * El texto vive en estado local y llega a la URL con retardo: un input atado a router.replace
 * pierde teclas mientras la navegación termina. Quien limpie la búsqueda desde fuera debe
 * cambiar la key del toolbar para que el campo parta de nuevo desde la URL.
 */
function SearchField({ value, onCommit }: SearchFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  const committedRef = useRef(value);

  // La URL cambió por fuera (enlace de la barra lateral, atrás del navegador): el campo la sigue.
  useEffect(() => {
    if (value === committedRef.current) return;
    committedRef.current = value;
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (draft.trim() === value) return;
    const timer = setTimeout(() => {
      committedRef.current = draft.trim();
      onCommit(draft);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft, value, onCommit]);

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>Buscar por nombre</Label>
      <div className="relative">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={id}
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Granito, basalto…"
          autoComplete="off"
          maxLength={80}
          className="h-9 pl-8"
        />
      </div>
    </div>
  );
}

function ResetCatalogButton({ onConfirm }: { onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="lg">
          <RotateCcwIcon aria-hidden="true" />
          Restaurar catálogo inicial
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Restaurar el catálogo inicial?</AlertDialogTitle>
          <AlertDialogDescription>
            Se descartan las rocas agregadas, editadas o eliminadas en este navegador y vuelven las
            {seedRocks.length} rocas originales.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Restaurar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
