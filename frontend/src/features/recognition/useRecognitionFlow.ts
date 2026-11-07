import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useIsGuest, useProfile } from '@/features/auth';
import { announce } from '@/shared/a11y/announce';
import { isApiError } from '@/shared/api/ApiError';
import {
  type ImageSource,
  type PickProblem,
  useImageSelection,
} from '@/shared/media/useImageSelection';
import type { GuestQuota } from '@/shared/model/user';
import { useRecognizeRock } from './queries';
import { initialFlow, type RecognitionFlow, recognitionReducer } from './recognitionFlow';

export interface RecognitionController {
  flow: RecognitionFlow;
  /** Cuota del invitado; `null` para cuentas registradas. */
  quota: GuestQuota | null;
  /** El backend ya no acepta más reconocimientos de esta sesión de invitado. */
  limitReached: boolean;
  /** Por qué no se obtuvo la última foto pedida: permiso negado o selector que falló. */
  pickProblem: PickProblem | null;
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
  const [pickProblem, setPickProblem] = useState<PickProblem | null>(null);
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
      setPickProblem(null);
      const outcome = await pick(source);
      // Con la foto lista, la pantalla lleva el foco a la vista previa.
      if (outcome.kind === 'picked') {
        dispatch({ type: 'picked', image: outcome.image });
      } else if (outcome.kind !== 'cancelled') {
        setPickProblem(outcome);
      }
    },
    [pick],
  );

  const analyze = useCallback(async (): Promise<void> => {
    if (flow.step !== 'ready' && flow.step !== 'failed') return;
    const controller = new AbortController();
    abortRef.current = controller;
    dispatch({ type: 'started' });
    announce('Analizando la roca.');
    try {
      const result = await recognize.mutateAsync({ image: flow.image, signal: controller.signal });
      dispatch({ type: 'finished' });
      onRecognized(result.analysis_id);
    } catch (error) {
      if (controller.signal.aborted) {
        dispatch({ type: 'cancelled' });
        return;
      }
      // El error lo lee el aviso de la pantalla.
      dispatch({ type: 'failed', error });
    } finally {
      abortRef.current = null;
    }
  }, [flow, recognize, onRecognized]);

  const cancel = useCallback(() => abortRef.current?.abort(), []);
  const clear = useCallback(() => dispatch({ type: 'cleared' }), []);

  return { flow, quota, limitReached, pickProblem, picking, choose, analyze, cancel, clear };
}
