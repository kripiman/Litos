import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useIsGuest, useProfile } from '@/features/auth';
import { isApiError } from '@/shared/api/ApiError';
import { describeError } from '@/shared/api/errorMessages';
import { type ImageSource, useImageSelection } from '@/shared/media/useImageSelection';
import type { GuestQuota } from '@/shared/model/user';
import { useRecognizeRock } from './queries';
import { initialFlow, type RecognitionFlow, recognitionReducer } from './recognitionFlow';

export interface RecognitionController {
  flow: RecognitionFlow;
  /** Cuota del invitado; `null` para cuentas registradas. */
  quota: GuestQuota | null;
  /** El backend ya no acepta más reconocimientos de esta sesión de invitado. */
  limitReached: boolean;
  /** Origen cuyo permiso se negó, para ofrecer abrir los ajustes. */
  deniedSource: ImageSource | null;
  picking: boolean;
  choose: (source: ImageSource) => Promise<void>;
  analyze: () => Promise<void>;
  cancel: () => void;
  clear: () => void;
}

/**
 * Lógica de la pantalla Reconocer: elegir la foto, enviarla, cancelar y reintentar. Al terminar
 * llama a `onRecognized` con el id del reconocimiento.
 */
export function useRecognitionFlow(
  onRecognized: (analysisId: string) => void,
): RecognitionController {
  const [flow, dispatch] = useReducer(recognitionReducer, initialFlow);
  const [deniedSource, setDeniedSource] = useState<ImageSource | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const { pick, picking } = useImageSelection();
  const recognize = useRecognizeRock();
  const isGuest = useIsGuest();
  const profile = useProfile();

  const quota = isGuest ? (profile.data?.guest_quota ?? null) : null;
  const rejectedByQuota =
    flow.step === 'failed' && isApiError(flow.error) && flow.error.code === 'GUEST_LIMIT_REACHED';
  const limitReached = isGuest && ((quota !== null && quota.remaining <= 0) || rejectedByQuota);

  // Si la persona deja la pantalla con un envío en curso, se cancela.
  useEffect(() => () => abortRef.current?.abort(), []);

  const choose = useCallback(
    async (source: ImageSource): Promise<void> => {
      setDeniedSource(null);
      const outcome = await pick(source);
      if (outcome.kind === 'picked') {
        dispatch({ type: 'picked', image: outcome.image });
        AccessibilityInfo.announceForAccessibility(
          'Foto lista. Revisa la vista previa antes de analizar.',
        );
      } else if (outcome.kind === 'denied') {
        setDeniedSource(outcome.source);
      }
    },
    [pick],
  );

  const analyze = useCallback(async (): Promise<void> => {
    if (flow.step !== 'ready' && flow.step !== 'failed') return;
    const controller = new AbortController();
    abortRef.current = controller;
    dispatch({ type: 'started' });
    AccessibilityInfo.announceForAccessibility('Analizando la roca.');
    try {
      const result = await recognize.mutateAsync({ image: flow.image, signal: controller.signal });
      dispatch({ type: 'finished' });
      onRecognized(result.analysis_id);
    } catch (error) {
      if (controller.signal.aborted) {
        dispatch({ type: 'cancelled' });
        return;
      }
      dispatch({ type: 'failed', error });
      AccessibilityInfo.announceForAccessibility(describeError(error));
    } finally {
      abortRef.current = null;
    }
  }, [flow, recognize, onRecognized]);

  const cancel = useCallback(() => abortRef.current?.abort(), []);
  const clear = useCallback(() => dispatch({ type: 'cleared' }), []);

  return { flow, quota, limitReached, deniedSource, picking, choose, analyze, cancel, clear };
}
