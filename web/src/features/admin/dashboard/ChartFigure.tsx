import Link from 'next/link';
import { type ReactNode, useId } from 'react';
import { Badge } from '@/components/ui/badge';
import { CLASSIFICATIONS } from '@/features/catalog/rock';
import { CLASSIFICATION_COLORS, CLASSIFICATION_PLURALS } from './format';

type ChartFigureProps = {
  title: string;
  caption: string;
  demo?: boolean;
  className?: string;
  children: ReactNode;
};

export function ChartFigure({
  title,
  caption,
  demo = false,
  className = '',
  children,
}: ChartFigureProps) {
  const titleId = useId();

  return (
    <figure
      aria-labelledby={titleId}
      className={`flex flex-col rounded-lg border border-border bg-card p-5 sm:p-6 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={titleId} className="text-base font-semibold text-card-foreground">
          {title}
        </h3>
        {demo && <DemoBadge />}
      </div>
      <figcaption className="mt-1 text-sm text-muted-foreground">{caption}</figcaption>
      <div className="mt-5 flex flex-1 flex-col">{children}</div>
    </figure>
  );
}

export function DemoBadge() {
  return (
    <Badge variant="outline" className="border-dashed text-muted-foreground">
      Datos de demostración
    </Badge>
  );
}

export function EmptyCatalog() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-border px-6 py-10 text-center">
      <p className="max-w-xs text-sm text-muted-foreground">
        El catálogo está vacío.{' '}
        <Link
          href="/admin/rocas"
          className="font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Agrega una roca en Administración de rocas.
        </Link>
      </p>
    </div>
  );
}

/** Leyenda de colores compartida por los gráficos que distinguen clasificaciones. */
export function ClassificationKey() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {CLASSIFICATIONS.map((classification) => (
        <li key={classification} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-[2px]"
            style={{ backgroundColor: CLASSIFICATION_COLORS[classification] }}
          />
          {CLASSIFICATION_PLURALS[classification]}
        </li>
      ))}
    </ul>
  );
}
