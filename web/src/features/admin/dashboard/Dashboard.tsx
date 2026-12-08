'use client';

import { useCatalog } from '@/features/catalog/store';
import { useCatalogHydrated } from '@/features/catalog/useCatalogHydrated';
import { discoveriesByRock, monthlyUsers } from '@/features/stats/demo-data';
import {
  catalogTotals,
  countByClassification,
  topDiscovered,
  totalDiscoveries,
  totalUsers,
} from '@/features/stats/stats';
import { DemoBadge } from './ChartFigure';
import { ClassificationDonut } from './ClassificationDonut';
import { formatCount, percentOf } from './format';
import { Kpi } from './Kpi';
import { TOP_LIMIT, TopDiscoveredBar } from './TopDiscoveredBar';
import { UsersLineChart } from './UsersLineChart';

const USERS_TOTAL = totalUsers(monthlyUsers);

export function Dashboard() {
  const hydrated = useCatalogHydrated();
  const rocks = useCatalog((state) => state.rocks);

  if (!hydrated) return <DashboardSkeleton />;

  const totals = catalogTotals(rocks);

  return (
    <div className="grid gap-12">
      <section aria-labelledby="dashboard-catalogo" className="grid gap-4">
        <SectionHeading
          id="dashboard-catalogo"
          title="Catálogo"
          note="Se recalcula al agregar, editar o eliminar rocas."
        />
        <div className="grid gap-4 lg:grid-cols-5">
          <dl className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
            <Kpi
              label="Rocas en el catálogo"
              value={totals.total}
              emphasis
              detail="Incluye las inactivas, que no aparecen en la app."
            />
            <Kpi
              label="Rocas activas"
              value={totals.active}
              of={totals.total}
              detail={
                <>
                  <ActiveShare active={totals.active} total={totals.total} />
                  <span className="mt-2 block">
                    {formatCount(totals.inactive)}{' '}
                    {totals.inactive === 1 ? 'inactiva' : 'inactivas'}
                  </span>
                </>
              }
            />
          </dl>
          <div className="lg:col-span-3">
            <ClassificationDonut slices={countByClassification(rocks)} total={totals.total} />
          </div>
        </div>
      </section>

      <section aria-labelledby="dashboard-uso" className="grid gap-4">
        <SectionHeading
          id="dashboard-uso"
          title="Uso de la app"
          note="Registros y descubrimientos simulados mientras la app no tenga usuarios reales."
          badge
        />
        <dl className="grid gap-4 sm:grid-cols-2">
          <Kpi label="Usuarios registrados" value={USERS_TOTAL} />
          <Kpi
            label="Descubrimientos registrados"
            value={totalDiscoveries(rocks, discoveriesByRock)}
            detail="Solo cuenta rocas que siguen en el catálogo."
          />
        </dl>
        <div className="grid gap-4 xl:grid-cols-2">
          <UsersLineChart months={monthlyUsers} />
          <TopDiscoveredBar
            rocks={topDiscovered(rocks, discoveriesByRock, TOP_LIMIT)}
            catalogIsEmpty={totals.total === 0}
          />
        </div>
      </section>
    </div>
  );
}

type SectionHeadingProps = { id: string; title: string; note: string; badge?: boolean };

function SectionHeading({ id, title, note, badge = false }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      {badge && <DemoBadge />}
      <p className="basis-full text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

function ActiveShare({ active, total }: { active: number; total: number }) {
  return (
    <span className="flex items-center gap-3">
      <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <span
          className="block h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${total === 0 ? 0 : (active / total) * 100}%` }}
        />
      </span>
      <span className="font-mono text-xs tabular-nums">{percentOf(active, total)}</span>
    </span>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-4">
      <output className="block text-sm text-muted-foreground">
        Cargando el catálogo guardado en este navegador…
      </output>
      <div aria-hidden="true" className="grid gap-4 lg:grid-cols-5">
        <div className="grid gap-4 lg:col-span-2">
          <div className="h-36 animate-pulse rounded-lg bg-muted" />
          <div className="h-36 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="h-76 animate-pulse rounded-lg bg-muted lg:col-span-3" />
      </div>
    </div>
  );
}
