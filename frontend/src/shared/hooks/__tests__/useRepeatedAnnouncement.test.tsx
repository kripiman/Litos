import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { act, render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useRepeatedAnnouncement } from '../useRepeatedAnnouncement';

const announce = jest.mocked(AccessibilityInfo.announceForAccessibility);

function Waiting({ active }: { active: boolean }): ReactElement | null {
  useRepeatedAnnouncement('Seguimos analizando.', active, 10_000);
  return null;
}

async function advance(ms: number): Promise<void> {
  await act(() => {
    jest.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

it('repite el aviso cada 10 s mientras dura la espera', async () => {
  await render(<Waiting active />);
  await advance(9_999);
  expect(announce).not.toHaveBeenCalled();

  await advance(1);
  expect(announce).toHaveBeenCalledWith('Seguimos analizando.');
  await advance(10_000);
  expect(announce).toHaveBeenCalledTimes(2);
});

it('no dice nada si no hay espera', async () => {
  await render(<Waiting active={false} />);
  await advance(30_000);
  expect(announce).not.toHaveBeenCalled();
});

it('se calla en cuanto la espera termina', async () => {
  const view = await render(<Waiting active />);
  await advance(10_000);
  await view.rerender(<Waiting active={false} />);
  await advance(30_000);
  expect(announce).toHaveBeenCalledTimes(1);
});
