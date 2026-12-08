'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Rock } from '@/features/catalog/rock';

type DeleteRockDialogProps = {
  open: boolean;
  rock: Rock | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (rock: Rock) => void;
  onCloseAutoFocus?: (event: Event) => void;
};

export function DeleteRockDialog({
  open,
  rock,
  onOpenChange,
  onConfirm,
  onCloseAutoFocus,
}: DeleteRockDialogProps) {
  return (
    <AlertDialog open={open && rock !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
        {rock && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar {rock.name}?</AlertDialogTitle>
              <AlertDialogDescription>
                Desaparece del catálogo y de los gráficos del dashboard. Para recuperarla tendrás
                que agregarla de nuevo o restaurar el catálogo inicial.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => onConfirm(rock)}>
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
