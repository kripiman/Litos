const REGISTERED_AT_FORMAT = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatRegisteredAt(iso: string): string {
  return REGISTERED_AT_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}

export function formatRockCount(total: number): string {
  return total === 1 ? '1 roca' : `${total} rocas`;
}
