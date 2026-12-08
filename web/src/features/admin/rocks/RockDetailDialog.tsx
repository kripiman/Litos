'use client';

import { PencilIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Rock } from '@/features/catalog/rock';
import { formatRegisteredAt } from './format';
import { ClassificationLabel, StatusBadge } from './labels';
import { RockImage } from './RockImage';

type RockDetailDialogProps = {
  open: boolean;
  rock: Rock | null;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
  onEdit: (rock: Rock) => void;
};

export function RockDetailDialog({
  open,
  rock,
  onOpenChange,
  onEdit,
  onCloseAutoFocus,
}: RockDetailDialogProps) {
  return (
    <Dialog open={open && rock !== null} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl"
      >
        {rock && (
          <>
            <DialogHeader className="flex-row items-center gap-4">
              <RockImage src={rock.image} alt="" size={96} className="size-24" />
              <div className="grid min-w-0 gap-2">
                <DialogTitle className="text-xl">{rock.name}</DialogTitle>
                <DialogDescription className="font-mono text-xs">{rock.id}</DialogDescription>
                <StatusBadge status={rock.status} />
              </div>
            </DialogHeader>

            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field term="Clasificación">
                <ClassificationLabel classification={rock.classification} />
              </Field>
              <Field term="Registrada">
                <time dateTime={rock.registeredAt}>{formatRegisteredAt(rock.registeredAt)}</time>
              </Field>
              <Field term="Color">{rock.color}</Field>
              <Field term="Composición">{rock.composition}</Field>
              <Field term="Textura" wide>
                {rock.texture}
              </Field>
              <Field term="Descripción" wide>
                {rock.description}
              </Field>
              <Field term="Formación" wide>
                {rock.formation}
              </Field>
              <Field term="Imagen" wide>
                <span className="font-mono text-xs break-all">{rock.image}</span>
              </Field>
            </dl>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" size="lg">
                  Cerrar
                </Button>
              </DialogClose>
              <Button size="lg" onClick={() => onEdit(rock)}>
                <PencilIcon aria-hidden="true" />
                Editar
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

type FieldProps = { term: string; wide?: boolean; children: ReactNode };

function Field({ term, wide = false, children }: FieldProps) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{term}</dt>
      <dd className="mt-1 text-sm leading-relaxed text-foreground">{children}</dd>
    </div>
  );
}
