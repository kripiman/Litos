import { useEffect } from 'react';
import { announce } from '@/shared/a11y/announce';

/**
 * Repite un aviso del lector de pantalla cada `everyMs` mientras `active` sea verdadero. Sirve para
 * esperas largas, en las que el silencio se confunde con una app colgada.
 */
export function useRepeatedAnnouncement(message: string, active: boolean, everyMs: number): void {
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => announce(message), everyMs);
    return () => clearInterval(timer);
  }, [message, active, everyMs]);
}
