'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { type FieldError, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createSupportReference, waitForSimulatedResponse } from './request';
import {
  LIMITS,
  type SupportRequest,
  type SupportRequestInput,
  supportRequestSchema,
} from './schema';

const CONTROL = 'h-11 text-base md:text-base';

function FieldMessage({ id, error }: { id: string; error?: FieldError }) {
  if (!error) return null;
  return (
    <p id={id} className="text-sm text-danger">
      {error.message}
    </p>
  );
}

function describedBy(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined;
}

export function SupportForm() {
  const [reference, setReference] = useState<string | null>(null);
  const responseRef = useRef<HTMLOutputElement>(null);
  const restarted = useRef(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<SupportRequestInput, unknown, SupportRequest>({
    resolver: zodResolver(supportRequestSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });
  const message = useWatch({ control, name: 'message' }) ?? '';

  useEffect(() => {
    if (reference) {
      responseRef.current?.focus();
    } else if (restarted.current) {
      setFocus('name');
    }
  }, [reference, setFocus]);

  const submit = async () => {
    await waitForSimulatedResponse();
    setReference(createSupportReference());
  };

  const restart = () => {
    restarted.current = true;
    reset();
    setReference(null);
  };

  if (reference) {
    return (
      <div className="rounded-2xl border border-line bg-vitrine p-6">
        <output
          ref={responseRef}
          tabIndex={-1}
          className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-amber"
        >
          <span className="block font-serif text-xl text-paper">Recibimos tu consulta</span>
          <span className="mt-3 block text-paper-muted">
            Referencia:{' '}
            <span className="font-mono text-lg tracking-wider text-amber">{reference}</span>
          </span>
          <span className="mt-4 block rounded-lg border border-line bg-wall/60 px-4 py-3 text-sm text-paper">
            Esta es una consulta simulada: no se envió ningún correo.
          </span>
        </output>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="mt-6 h-11 px-4"
          onClick={restart}
        >
          Enviar otra consulta
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-5">
      <p className="text-sm text-paper-muted">
        Todos los campos son obligatorios. En esta versión académica el envío es simulado: no se
        envía ningún correo.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="soporte-nombre" className="text-paper">
            Nombre
          </Label>
          <Input
            id="soporte-nombre"
            autoComplete="name"
            className={CONTROL}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy(errors.name && 'soporte-nombre-error')}
            {...register('name')}
          />
          <FieldMessage id="soporte-nombre-error" error={errors.name} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="soporte-correo" className="text-paper">
            Correo
          </Label>
          <Input
            id="soporte-correo"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="tu@correo.cl"
            className={CONTROL}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy(errors.email && 'soporte-correo-error')}
            {...register('email')}
          />
          <FieldMessage id="soporte-correo-error" error={errors.email} />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="soporte-asunto" className="text-paper">
          Asunto
        </Label>
        <Input
          id="soporte-asunto"
          className={CONTROL}
          aria-invalid={errors.subject ? true : undefined}
          aria-describedby={describedBy(errors.subject && 'soporte-asunto-error')}
          {...register('subject')}
        />
        <FieldMessage id="soporte-asunto-error" error={errors.subject} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="soporte-descripcion" className="text-paper">
          Descripción
        </Label>
        <Textarea
          id="soporte-descripcion"
          rows={6}
          className="min-h-36 text-base md:text-base"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy(
            'soporte-descripcion-ayuda',
            errors.message && 'soporte-descripcion-error',
          )}
          {...register('message')}
        />
        <p id="soporte-descripcion-ayuda" className="text-sm text-paper-muted">
          Cuéntanos qué pasó, en qué pantalla y qué teléfono usas. {message.length} de{' '}
          {LIMITS.message.max} caracteres.
        </p>
        <FieldMessage id="soporte-descripcion-error" error={errors.message} />
      </div>

      <div>
        <Button type="submit" size="lg" className="h-11 px-5" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando consulta…' : 'Enviar consulta'}
        </Button>
      </div>
    </form>
  );
}
