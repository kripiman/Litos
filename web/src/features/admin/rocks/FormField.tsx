import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

type FormFieldProps = {
  label: string;
  id: string;
  errorId: string;
  helpId: string;
  error?: string;
  help?: string;
  counter?: { length: number; max: number };
  wide?: boolean;
  children: ReactNode;
};

export function FormField({
  label,
  id,
  errorId,
  helpId,
  error,
  help,
  counter,
  wide = false,
  children,
}: FormFieldProps) {
  const over = counter !== undefined && counter.length > counter.max;

  return (
    <div className={`grid content-start gap-1.5 ${wide ? 'sm:col-span-2' : ''}`}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {help && (
        <p id={helpId} className="text-xs text-muted-foreground">
          {help}
        </p>
      )}
      {counter && (
        <p
          id={helpId}
          className={`justify-self-end font-mono text-xs tabular-nums ${over ? 'text-destructive' : 'text-muted-foreground'}`}
        >
          {counter.length} de {counter.max} caracteres
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
