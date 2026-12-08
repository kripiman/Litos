'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Stepper, { Step } from '@/components/reactbits/Stepper';
import { site } from '@/lib/site';
import { DeletionForm } from './DeletionForm';
import { createReference, maskEmail, waitForSimulatedResponse } from './request';
import { type DeletionRequest, type DeletionRequestInput, deletionRequestSchema } from './schema';

const STEP_HEADINGS = ['paso-aviso-titulo', 'paso-formulario-titulo', 'paso-confirmacion-titulo'];
const CONFIRMATION_STEP = 3;

const CONSEQUENCES = [
  'Pierdes tu colección, tus logros y tu nivel.',
  'Tu historial de reconocimientos deja de estar asociado a ti.',
  'Tu sesión deja de ser válida y no podrás volver a entrar a esta cuenta.',
  'La eliminación no se puede deshacer.',
];

type Receipt = { maskedEmail: string; reference: string };

export function DeletionFlow() {
  const [step, setStep] = useState(1);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const moved = useRef(false);
  const form = useForm<DeletionRequestInput, unknown, DeletionRequest>({
    resolver: zodResolver(deletionRequestSchema),
    defaultValues: { email: '', comment: '' },
  });

  useEffect(() => {
    if (!moved.current) return;
    document.getElementById(STEP_HEADINGS[step - 1])?.focus();
  }, [step]);

  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
  };

  const submit = async (request: DeletionRequest) => {
    await waitForSimulatedResponse();
    setReceipt({ maskedEmail: maskEmail(request.email), reference: createReference('ELIM') });
    goTo(CONFIRMATION_STEP);
  };

  const done = step === CONFIRMATION_STEP;

  return (
    <Stepper
      step={step}
      onStepChange={goTo}
      linear
      disableStepIndicators={done}
      showFooter={step === 1}
      nextButtonText="Entiendo, continuar"
      nextButtonProps={{ className: 'whitespace-nowrap' }}
      width="100%"
      radius={20}
      aria-label="Solicitud de eliminación de cuenta"
    >
      <Step title="Antes de continuar">
        <div className="pb-1">
          <h3
            id={STEP_HEADINGS[0]}
            tabIndex={-1}
            className="flex items-center gap-2 font-serif text-xl text-paper outline-none"
          >
            <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-danger" />
            Antes de continuar
          </h3>
          <p className="mt-2 text-paper-muted">Si eliminas tu cuenta de {site.name}:</p>
          <ul className="mt-4 space-y-3 border-l-2 border-danger/60 pl-4 text-paper">
            {CONSEQUENCES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </Step>

      <Step title="Solicitud">
        <DeletionForm
          form={form}
          onValid={submit}
          onBack={() => goTo(1)}
          headingId={STEP_HEADINGS[1]}
        />
      </Step>

      <Step title="Confirmación">
        <div className="pb-1">
          <h3
            id={STEP_HEADINGS[2]}
            tabIndex={-1}
            className="font-serif text-xl text-paper outline-none"
          >
            Solicitud registrada
          </h3>
          {receipt && (
            <dl className="mt-4 grid gap-3 sm:grid-cols-[auto_1fr] sm:gap-x-6">
              <dt className="text-paper-muted">Cuenta</dt>
              <dd className="font-medium break-all text-paper">{receipt.maskedEmail}</dd>
              <dt className="text-paper-muted">Referencia</dt>
              <dd className="font-mono text-lg tracking-wider text-amber">{receipt.reference}</dd>
            </dl>
          )}
          <p className="mt-5 rounded-lg border border-line bg-wall/60 px-4 py-3 text-sm text-paper">
            Esta es una solicitud simulada: no se envió ningún correo ni se eliminó ninguna cuenta.
          </p>
          <p className="mt-4 text-sm text-paper-muted">
            Si tienes dudas sobre la solicitud, escribe a{' '}
            <a
              href={`mailto:${site.contactEmail}`}
              className="text-amber underline decoration-amber/50 underline-offset-4 hover:decoration-amber focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
            >
              {site.contactEmail}
            </a>{' '}
            con el número de referencia.
          </p>
        </div>
      </Step>
    </Stepper>
  );
}
