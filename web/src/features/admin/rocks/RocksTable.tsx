'use client';

import { EyeIcon, PencilIcon, PowerIcon, PowerOffIcon, Trash2Icon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Rock } from '@/features/catalog/rock';
import { formatRegisteredAt } from './format';
import { ClassificationLabel, StatusBadge } from './labels';
import { RockImage } from './RockImage';

type RocksTableProps = {
  rocks: readonly Rock[];
  caption: string;
  onView: (rock: Rock) => void;
  onEdit: (rock: Rock) => void;
  onToggleStatus: (rock: Rock) => void;
  onDelete: (rock: Rock) => void;
};

export function RocksTable({
  rocks,
  caption,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: RocksTableProps) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card">
      <Table>
        <caption className="sr-only">{caption}</caption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-16 pl-4">Imagen</TableHead>
            <TableHead>Nombre</TableHead>
            <TableHead>Clasificación</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Registrada</TableHead>
            <TableHead className="pr-4 text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rocks.map((rock) => {
            const active = rock.status === 'activa';
            return (
              <TableRow key={rock.id} className={active ? undefined : 'text-muted-foreground'}>
                <TableCell className="pl-4">
                  <RockImage src={rock.image} alt="" size={48} className="size-12" />
                </TableCell>
                <th scope="row" className="p-2 text-left align-middle font-normal">
                  <span className="block font-medium text-foreground">{rock.name}</span>
                  <span className="block font-mono text-xs text-muted-foreground">{rock.id}</span>
                </th>
                <TableCell>
                  <ClassificationLabel classification={rock.classification} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={rock.status} />
                </TableCell>
                <TableCell className="tabular-nums">
                  <time dateTime={rock.registeredAt}>{formatRegisteredAt(rock.registeredAt)}</time>
                </TableCell>
                <TableCell className="pr-4">
                  <div className="flex justify-end gap-1">
                    <RowAction label={`Ver ${rock.name}`} onClick={() => onView(rock)}>
                      <EyeIcon />
                    </RowAction>
                    <RowAction label={`Editar ${rock.name}`} onClick={() => onEdit(rock)}>
                      <PencilIcon />
                    </RowAction>
                    <RowAction
                      label={`${active ? 'Desactivar' : 'Activar'} ${rock.name}`}
                      onClick={() => onToggleStatus(rock)}
                    >
                      {active ? <PowerOffIcon /> : <PowerIcon />}
                    </RowAction>
                    <RowAction
                      label={`Eliminar ${rock.name}`}
                      onClick={() => onDelete(rock)}
                      destructive
                    >
                      <Trash2Icon />
                    </RowAction>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

type RowActionProps = {
  label: string;
  onClick: () => void;
  destructive?: boolean;
  children: ReactNode;
};

function RowAction({ label, onClick, destructive = false, children }: RowActionProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`size-9 ${destructive ? 'text-destructive hover:bg-destructive/10 hover:text-destructive' : ''}`}
    >
      <span aria-hidden="true" className="contents">
        {children}
      </span>
    </Button>
  );
}
