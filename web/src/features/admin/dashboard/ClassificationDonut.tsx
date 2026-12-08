'use client';

import { Cell, Label, Pie, PieChart } from 'recharts';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { ClassificationSlice } from '@/features/stats/stats';
import { ChartFigure, EmptyCatalog } from './ChartFigure';
import { CLASSIFICATION_COLORS, CLASSIFICATION_PLURALS, formatCount, percentOf } from './format';

const chartConfig = {
  count: { label: 'Rocas' },
  ignea: { label: CLASSIFICATION_PLURALS.ignea, color: CLASSIFICATION_COLORS.ignea },
  sedimentaria: {
    label: CLASSIFICATION_PLURALS.sedimentaria,
    color: CLASSIFICATION_COLORS.sedimentaria,
  },
  metamorfica: {
    label: CLASSIFICATION_PLURALS.metamorfica,
    color: CLASSIFICATION_COLORS.metamorfica,
  },
} satisfies ChartConfig;

type ClassificationDonutProps = {
  slices: readonly ClassificationSlice[];
  total: number;
};

export function ClassificationDonut({ slices, total }: ClassificationDonutProps) {
  const data = slices.map((slice) => ({
    ...slice,
    fill: `var(--color-${slice.classification})`,
  }));

  return (
    <ChartFigure
      title="¿Cómo se reparte el catálogo por clasificación?"
      caption="Rocas ígneas, sedimentarias y metamórficas, activas e inactivas."
      className="h-full"
    >
      {total === 0 ? (
        <EmptyCatalog />
      ) : (
        <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
          <ChartContainer
            config={chartConfig}
            aria-hidden="true"
            className="mx-auto aspect-square w-full max-w-64"
          >
            <PieChart accessibilityLayer={false}>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent nameKey="classification" hideLabel />}
              />
              <Pie
                rootTabIndex={-1}
                data={data}
                dataKey="count"
                nameKey="classification"
                innerRadius="62%"
                outerRadius="92%"
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((slice) => (
                  <Cell key={slice.classification} fill={slice.fill} />
                ))}
                <Label
                  content={({ viewBox }) => {
                    if (!viewBox || !('cx' in viewBox) || !('cy' in viewBox)) return null;
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground font-mono text-3xl font-medium"
                        >
                          {formatCount(total)}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy ?? 0) + 22}
                          className="fill-muted-foreground text-xs"
                        >
                          rocas
                        </tspan>
                      </text>
                    );
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>

          <ul className="grid gap-3 text-sm">
            {slices.map((slice) => (
              <li
                key={slice.classification}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3"
              >
                <span
                  aria-hidden="true"
                  className="size-3 rounded-[3px]"
                  style={{ backgroundColor: CLASSIFICATION_COLORS[slice.classification] }}
                />
                <span>{CLASSIFICATION_PLURALS[slice.classification]}</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatCount(slice.count)}
                </span>
                <span className="w-12 text-right font-mono text-xs text-muted-foreground tabular-nums">
                  {percentOf(slice.count, total)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartFigure>
  );
}
