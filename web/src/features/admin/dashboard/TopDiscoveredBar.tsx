'use client';

import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from 'recharts';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { CLASSIFICATION_LABELS } from '@/features/catalog/rock';
import type { DiscoveredRock } from '@/features/stats/stats';
import { ChartFigure, ClassificationKey, EmptyCatalog } from './ChartFigure';
import { CLASSIFICATION_COLORS, formatCount } from './format';

const chartConfig = {
  count: { label: 'Descubrimientos' },
} satisfies ChartConfig;

export const TOP_LIMIT = 8;
const ROW_HEIGHT = 34;

type TopDiscoveredBarProps = {
  rocks: readonly DiscoveredRock[];
  catalogIsEmpty: boolean;
};

export function TopDiscoveredBar({ rocks, catalogIsEmpty }: TopDiscoveredBarProps) {
  const data = rocks.map((rock) => ({ ...rock, fill: CLASSIFICATION_COLORS[rock.classification] }));

  return (
    <ChartFigure
      title="¿Qué rocas descubren más los usuarios?"
      caption={`Las ${TOP_LIMIT} rocas del catálogo que más se reconocen con la app.`}
      demo
    >
      {catalogIsEmpty ? (
        <EmptyCatalog />
      ) : data.length === 0 ? (
        <p className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
          Ninguna roca del catálogo tiene descubrimientos registrados todavía.
        </p>
      ) : (
        <>
          <ClassificationKey />
          <ChartContainer
            config={chartConfig}
            aria-hidden="true"
            className="mt-3 aspect-auto w-full"
            style={{ height: data.length * ROW_HEIGHT + 48 }}
          >
            <BarChart
              accessibilityLayer={false}
              data={data}
              layout="vertical"
              margin={{ top: 0, right: 48, bottom: 20, left: 0 }}
            >
              <CartesianGrid horizontal={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                tickLine={false}
                axisLine={false}
                tickMargin={6}
              />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                label={{
                  value: 'Descubrimientos',
                  position: 'insideBottom',
                  offset: -14,
                  className: 'fill-muted-foreground text-xs',
                }}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="count" radius={3} barSize={20}>
                {data.map((rock) => (
                  <Cell key={rock.id} fill={rock.fill} />
                ))}
                <LabelList
                  dataKey="count"
                  position="right"
                  offset={6}
                  className="fill-foreground font-mono"
                  formatter={(value) => (typeof value === 'number' ? formatCount(value) : value)}
                />
              </Bar>
            </BarChart>
          </ChartContainer>

          <table className="sr-only">
            <caption>Rocas más descubiertas</caption>
            <thead>
              <tr>
                <th scope="col">Roca</th>
                <th scope="col">Clasificación</th>
                <th scope="col">Descubrimientos</th>
              </tr>
            </thead>
            <tbody>
              {rocks.map((rock) => (
                <tr key={rock.id}>
                  <th scope="row">{rock.name}</th>
                  <td>{CLASSIFICATION_LABELS[rock.classification]}</td>
                  <td>{formatCount(rock.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </ChartFigure>
  );
}
