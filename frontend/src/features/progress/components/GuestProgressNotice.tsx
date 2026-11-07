import type { ReactElement } from 'react';
import { GuestUpgradeBanner } from '@/features/auth';

/** Deja claro que el avance de un invitado es temporal y no pertenece a una cuenta. */
export function GuestProgressNotice(): ReactElement {
  return (
    <GuestUpgradeBanner
      title="Progreso temporal de esta sesión de invitado"
      message="Se pierde si cierras la sesión o si vence. Crea una cuenta y lo conservas completo."
      actionLabel="Crear cuenta y conservarlo"
    />
  );
}
