'use client';

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { MonthlyUsers } from '@/features/stats/demo-data';
import { monthLabel } from '@/features/stats/stats';
import { ChartFigure } from './ChartFigure';
import { formatCount } from './format';

const chartConfig = {
  usuarios: { label: 'Usuarios nuevos', color: 'var(--chart-4)' },
} satisfies ChartConfig;

const AXIS_LABEL = 'fill-muted-foreground text-xs';

export function UsersLineChart({ months }: { months: readonly MonthlyUsers[] }) {
  const data = months.map((entry) => ({ mes: monthLabel(entry.month), usuarios: entry.newUsers }));
  const range = data.length > 0 ? `${data[0].mes} a ${data[data.length - 1].mes}` : '';

  return (
    <ChartFigure
      title="¿Cuántos usuarios nuevos llegan cada mes?"
      caption={`Cuentas creadas en la app por mes, de ${range}.`}
      demo
    >
      <ChartContainer config={chartConfig} aria-hidden="true" className="aspect-auto h-72 w-full">
        <LineChart
          accessibilityLayer={false}
          data={data}
          margin={{ top: 8, right: 12, bottom: 20, left: 8 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="mes"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval="preserveStartEnd"
            label={{ value: 'Mes', position: 'insideBottom', offset: -14, className: AXIS_LABEL }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            allowDecimals={false}
            label={{
              value: 'Usuarios nuevos',
              angle: -90,
              position: 'insideLeft',
              style: { textAnchor: 'middle' },
              className: AXIS_LABEL,
            }}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
          <ChartLegend verticalAlign="top" content={<ChartLegendContent />} />
          <Line
            dataKey="usuarios"
            type="monotone"
            stroke="var(--color-usuarios)"
            strokeWidth={2}
            dot={{ r: 3, fill: 'var(--color-usuarios)' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ChartContainer>

      <table className="sr-only">
        <caption>Usuarios nuevos por mes</caption>
        <thead>
          <tr>
            <th scope="col">Mes</th>
            <th scope="col">Usuarios nuevos</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.mes}>
              <th scope="row">{row.mes}</th>
              <td>{formatCount(row.usuarios)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ChartFigure>
  );
}
