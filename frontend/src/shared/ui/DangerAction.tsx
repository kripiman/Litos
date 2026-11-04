import type { UseMutationResult } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';
import { describeError } from '@/shared/api/errorMessages';
import { Banner } from './Banner';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import type { IconName } from './Icon';

interface DangerActionProps<Variables> {
  label: string;
  icon: IconName;
  dialog: { title: string; message: string; confirmLabel: string };
  action: UseMutationResult<unknown, Error, Variables>;
  variables: Variables;
  onDone: () => void;
  disabled?: boolean;
  hint?: string | undefined;
}

/** Botón destructivo que siempre pide confirmación y muestra el error si la acción falla. */
export function DangerAction<Variables>({
  label,
  icon,
  dialog,
  action,
  variables,
  onDone,
  disabled = false,
  hint,
}: DangerActionProps<Variables>): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      {action.isError ? <Banner tone="danger" message={describeError(action.error)} /> : null}
      <Button
        label={label}
        icon={icon}
        variant="danger"
        disabled={disabled}
        hint={hint}
        onPress={() => setOpen(true)}
      />
      <ConfirmDialog
        visible={open}
        {...dialog}
        destructive
        busy={action.isPending}
        onCancel={() => setOpen(false)}
        onConfirm={() =>
          action.mutate(variables, { onSuccess: onDone, onSettled: () => setOpen(false) })
        }
      />
    </>
  );
}
