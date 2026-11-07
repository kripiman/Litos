import type { PickedImage } from '@/shared/media/useImageSelection';

/** Estado de la pantalla de reconocimiento: cada paso conserva solo lo que necesita. */
export type RecognitionFlow =
  | { step: 'empty' }
  | { step: 'ready'; image: PickedImage }
  | { step: 'analyzing'; image: PickedImage }
  | { step: 'failed'; image: PickedImage; error: unknown };

export type RecognitionAction =
  | { type: 'picked'; image: PickedImage }
  | { type: 'cleared' }
  | { type: 'started' }
  | { type: 'cancelled' }
  | { type: 'failed'; error: unknown }
  | { type: 'finished' };

export const initialFlow: RecognitionFlow = { step: 'empty' };

export function recognitionReducer(
  state: RecognitionFlow,
  action: RecognitionAction,
): RecognitionFlow {
  switch (action.type) {
    case 'picked':
      return { step: 'ready', image: action.image };
    case 'cleared':
    case 'finished':
      return { step: 'empty' };
    case 'started':
      return state.step === 'ready' || state.step === 'failed'
        ? { step: 'analyzing', image: state.image }
        : state;
    case 'cancelled':
      // Cancelar no es un error: la foto queda lista para enviarla otra vez.
      return state.step === 'analyzing' ? { step: 'ready', image: state.image } : state;
    case 'failed':
      return state.step === 'analyzing'
        ? { step: 'failed', image: state.image, error: action.error }
        : state;
  }
}
