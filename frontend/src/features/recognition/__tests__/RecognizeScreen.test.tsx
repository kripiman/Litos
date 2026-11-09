import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { ApiError } from '@/shared/api/ApiError';
import type { RecognitionFlow } from '../recognitionFlow';
import { RecognizeView } from '../screens/RecognizeScreen';
import type { RecognitionController } from '../useRecognitionFlow';

// La vista solo necesita el banner de invitado; el mock del flujo evita cargar la API.
jest.mock('@/features/auth', () => ({ GuestUpgradeBanner: () => null }));
jest.mock('../useRecognitionFlow', () => ({ useRecognitionFlow: jest.fn() }));

const announce = jest.mocked(AccessibilityInfo.announceForAccessibility);
const sendEvent = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

const IMAGE = { uri: 'file:///roca.jpg', width: 1200 };
const ANALYZING = 'Analizando la roca. Suele tardar menos de 30 segundos.';
const READY = 'Foto elegida, lista para analizar';

function controller(flow: RecognitionFlow, limitReached = false): RecognitionController {
  return {
    flow,
    quota: null,
    limitReached,
    pickProblem: null,
    picking: false,
    choose: jest.fn(() => Promise.resolve()),
    analyze: jest.fn(() => Promise.resolve()),
    cancel: jest.fn(),
    clear: jest.fn(),
  };
}

/**
 * Etiquetas que recibieron el foco, guardadas al momento: la foto es el mismo nodo en cada paso.
 * Se compara el texto y no el nodo, porque si falla, Jest imprime todo el árbol y se cuelga.
 */
let focusedLabels: unknown[] = [];

beforeEach(() => {
  jest.clearAllMocks();
  focusedLabels = [];
  sendEvent.mockImplementation((node, eventType) => {
    const props: unknown = typeof node === 'object' && 'props' in node ? node.props : null;
    const label =
      typeof props === 'object' && props !== null && 'accessibilityLabel' in props
        ? props.accessibilityLabel
        : undefined;
    focusedLabels.push(eventType === 'focus' ? label : `${eventType}?`);
  });
});

afterEach(() => {
  jest.useRealTimers();
});

it('el foco sigue cada paso: foto elegida, foto en análisis y error', async () => {
  const failed = new ApiError({ kind: 'network', message: '' });
  const view = await render(
    <RecognizeView recognition={controller({ step: 'ready', image: IMAGE })} focused />,
  );
  await view.rerender(
    <RecognizeView recognition={controller({ step: 'analyzing', image: IMAGE })} focused />,
  );
  await view.rerender(
    <RecognizeView
      recognition={controller({ step: 'failed', image: IMAGE, error: failed })}
      focused
    />,
  );

  const [ready, analyzing, failure] = focusedLabels;
  expect(ready).toBe(READY);
  expect(analyzing).toBe(ANALYZING);
  expect(failure).toMatch(/^No pudimos reconocer la roca\. ./);
  // El error lo lee el foco; un anuncio al mismo tiempo lo cortaría.
  expect(announce).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Reintentar con esta foto' })).toBeTruthy();
});

it('mientras analiza, el texto bajo la foto no se lee dos veces y el aviso se repite', async () => {
  jest.useFakeTimers();
  await render(
    <RecognizeView recognition={controller({ step: 'analyzing', image: IMAGE })} focused />,
  );
  expect(screen.queryByText('Analizando la roca')).toBeNull();

  await act(() => {
    jest.advanceTimersByTime(10_000);
  });
  expect(announce).toHaveBeenCalledWith('Seguimos analizando la roca.');
});

it('al abrir la pestaña sin foto no mueve el foco ni habla', async () => {
  await render(<RecognizeView recognition={controller({ step: 'empty' })} focused />);
  expect(sendEvent).not.toHaveBeenCalled();
  expect(announce).not.toHaveBeenCalled();
});

it('si el invitado se queda sin cuota al analizar, lee el aviso para crear la cuenta', async () => {
  const rejected = new ApiError({
    kind: 'http',
    status: 403,
    code: 'GUEST_LIMIT_REACHED',
    message: '',
  });
  await render(
    <RecognizeView
      recognition={controller({ step: 'failed', image: IMAGE, error: rejected }, true)}
      focused
    />,
  );
  expect(sendEvent).not.toHaveBeenCalled();
  expect(announce).toHaveBeenCalledWith(expect.stringMatching(/^Usaste los \d+ reconocimientos/));
});

it('en otra pestaña se calla, y al volver lleva el foco a lo que cambió', async () => {
  jest.useFakeTimers();
  const analyzing = controller({ step: 'analyzing', image: IMAGE });
  const view = await render(<RecognizeView recognition={analyzing} focused={false} />);
  await act(() => {
    jest.advanceTimersByTime(30_000);
  });
  expect(announce).not.toHaveBeenCalled();
  expect(sendEvent).not.toHaveBeenCalled();

  await view.rerender(<RecognizeView recognition={analyzing} focused />);
  expect(focusedLabels).toEqual([ANALYZING]);
});
