'use client';

import type { ReactNode } from 'react';
import CountUp from '@/components/reactbits/CountUp';
import { formatCount } from './format';

type KpiProps = {
  label: string;
  value: number;
  /** Muestra el valor como parte de un total: "30 de 33". */
  of?: number;
  detail?: ReactNode;
  emphasis?: boolean;
  className?: string;
};

export function Kpi({ label, value, of, detail, emphasis = false, className = '' }: KpiProps) {
  const spoken =
    of === undefined ? formatCount(value) : `${formatCount(value)} de ${formatCount(of)}`;

  return (
    <div className={`rounded-lg border border-border bg-card p-5 sm:p-6 ${className}`}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd
        className={`mt-2 font-mono font-medium tracking-tight text-card-foreground ${emphasis ? 'text-5xl' : 'text-3xl'}`}
      >
        <span aria-hidden="true">
          <CountUp to={value} separator="." trigger="load" duration={1.2} />
          {of !== undefined && (
            <span className="text-[0.55em] font-normal text-muted-foreground">
              {' '}
              de {formatCount(of)}
            </span>
          )}
        </span>
        <span className="sr-only">{spoken}</span>
      </dd>
      {detail && <dd className="mt-3 text-sm text-muted-foreground">{detail}</dd>}
    </div>
  );
}
