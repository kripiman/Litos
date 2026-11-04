const dateFormatter = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const dateTimeFormatter = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

function formatWith(formatter: Intl.DateTimeFormat, value: string | null | undefined): string {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? formatter.format(date) : 'Sin fecha';
}

export function formatDate(value: string | null | undefined): string {
  return formatWith(dateFormatter, value);
}

export function formatDateTime(value: string | null | undefined): string {
  return formatWith(dateTimeFormatter, value);
}

/** Confianza de 0 a 1 como porcentaje entero (0 a 100). */
export function confidencePercent(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  return Math.round(Math.min(1, Math.max(0, value)) * 100);
}

/** Confianza de 0 a 1 expresada como porcentaje ("90 %"). */
export function formatConfidence(value: number | null | undefined): string {
  const percent = confidencePercent(value);
  return percent === null ? 'Sin dato' : `${percent} %`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'Sin dato';
  return `${Math.round(value)} %`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatHardness(
  min: number | null | undefined,
  max: number | null | undefined,
): string | null {
  if (min == null && max == null) return null;
  if (min != null && max != null && min !== max) return `${min} a ${max} en la escala de Mohs`;
  return `${min ?? max} en la escala de Mohs`;
}
