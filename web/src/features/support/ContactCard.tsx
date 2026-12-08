'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/skiper-ui/skiper101';
import { site } from '@/lib/site';

const COPIED_VISIBLE_MS = 1600;

type CopyState = 'idle' | 'copied' | 'failed';

export function ContactCard() {
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state !== 'copied') return;
    const timer = setTimeout(() => setState('idle'), COPIED_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.contactEmail);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="rounded-2xl border border-line bg-vitrine p-6">
      <p className="text-sm text-paper-muted">Escríbenos a</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${site.contactEmail}`}
          className="font-serif text-2xl break-all text-paper underline decoration-line underline-offset-4 hover:decoration-amber focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
        >
          {site.contactEmail}
        </a>
        <Tooltip open={state === 'copied'}>
          <TooltipTrigger asChild>
            <Button type="button" variant="outline" size="lg" className="h-11 px-3" onClick={copy}>
              {state === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              Copiar correo
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={6}>
            Copiado
          </TooltipContent>
        </Tooltip>
      </div>
      <p className="mt-4 text-paper-muted">Respondemos en días hábiles.</p>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-paper-muted">
        {state === 'copied' && 'Correo copiado al portapapeles.'}
        {state === 'failed' && (
          <span className="text-danger">
            No pudimos copiarlo. Selecciona el correo y cópialo a mano.
          </span>
        )}
      </p>
    </div>
  );
}
