'use client';

import { ArrowLeft } from 'lucide-react';
import { Controller, type UseFormReturn, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  COMMENT_MAX,
  DELETION_REASONS,
  type DeletionRequest,
  type DeletionRequestInput,
} from './schema';

type DeletionFormProps = {
  form: UseFormReturn<DeletionRequestInput, unknown, DeletionRequest>;
  onValid: (request: DeletionRequest) => Promise<void>;
  onBack: () => void;
  headingId: string;
};

const FIELD = 'grid gap-2';
const CONTROL = 'h-11 text-base md:text-base';
const ERROR = 'text-sm text-danger';
const HINT = 'text-sm text-paper-muted';

function describedBy(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined;
}

export function DeletionForm({ form, onValid, onBack, headingId }: DeletionFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  const comment = useWatch({ control, name: 'comment' }) ?? '';

  return (
    <form noValidate onSubmit={handleSubmit(onValid)} aria-labelledby={headingId}>
      <h3 id={headingId} tabIndex={-1} className="font-serif text-xl text-paper outline-none">
        Tu solicitud
      </h3>
      <p className="mt-2 text-sm text-paper-muted">
        En esta versión académica la solicitud es simulada: no se envía ningún correo ni se elimina
        ninguna cuenta.
      </p>

      <div className="mt-6 grid gap-5">
        <div className={FIELD}>
          <Label htmlFor="eliminar-correo" className="text-paper">
            Correo de la cuenta
          </Label>
          <Input
            id="eliminar-correo"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="tu@correo.cl"
            className={CONTROL}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy(errors.email && 'eliminar-correo-error')}
            {...register('email')}
          />
          {errors.email && (
            <p id="eliminar-correo-error" className={ERROR}>
              {errors.email.message}
            </p>
          )}
        </div>

        <div className={FIELD}>
          <Label htmlFor="eliminar-motivo" className="text-paper">
            Motivo <span className="font-normal text-paper-muted">(opcional)</span>
          </Label>
          <Controller
            control={control}
            name="reason"
            render={({ field, fieldState }) => (
              <>
                <Select value={field.value ?? ''} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="eliminar-motivo"
                    ref={field.ref}
                    onBlur={field.onBlur}
                    className={`${CONTROL} w-full`}
                    aria-invalid={fieldState.error ? true : undefined}
                    aria-describedby={describedBy(fieldState.error && 'eliminar-motivo-error')}
                  >
                    <SelectValue placeholder="Elige un motivo" />
                  </SelectTrigger>
                  <SelectContent>
                    {DELETION_REASONS.map((reason) => (
                      <SelectItem key={reason} value={reason}>
                        {reason}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && (
                  <p id="eliminar-motivo-error" className={ERROR}>
                    {fieldState.error.message}
                  </p>
                )}
              </>
            )}
          />
        </div>

        <div className={FIELD}>
          <Label htmlFor="eliminar-comentario" className="text-paper">
            Comentario <span className="font-normal text-paper-muted">(opcional)</span>
          </Label>
          <Textarea
            id="eliminar-comentario"
            rows={4}
            className="min-h-28 text-base md:text-base"
            aria-invalid={errors.comment ? true : undefined}
            aria-describedby={describedBy(
              'eliminar-comentario-contador',
              errors.comment && 'eliminar-comentario-error',
            )}
            {...register('comment')}
          />
          <p id="eliminar-comentario-contador" aria-live="off" className={HINT}>
            {comment.length} de {COMMENT_MAX} caracteres
          </p>
          {errors.comment && (
            <p id="eliminar-comentario-error" className={ERROR}>
              {errors.comment.message}
            </p>
          )}
        </div>

        <Controller
          control={control}
          name="confirmed"
          render={({ field, fieldState }) => (
            <div className="grid gap-2">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="eliminar-confirmar"
                  ref={field.ref}
                  checked={field.value === true}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  onBlur={field.onBlur}
                  className="mt-0.5 size-5"
                  aria-invalid={fieldState.error ? true : undefined}
                  aria-describedby={describedBy(fieldState.error && 'eliminar-confirmar-error')}
                />
                <Label htmlFor="eliminar-confirmar" className="leading-snug text-paper">
                  Entiendo que la eliminación es permanente y no se puede deshacer
                </Label>
              </div>
              {fieldState.error && (
                <p id="eliminar-confirmar-error" className={ERROR}>
                  {fieldState.error.message}
                </p>
              )}
            </div>
          )}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" size="lg" className="h-11 px-4" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          Volver
        </Button>
        <Button type="submit" size="lg" className="h-11 px-5" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando solicitud…' : 'Enviar solicitud'}
        </Button>
      </div>
    </form>
  );
}
