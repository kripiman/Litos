import { beforeEach, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Linking } from 'react-native';
import { PickProblemBanner } from '../PickProblemBanner';

const announce = jest.mocked(AccessibilityInfo.announceForAccessibility);

beforeEach(() => {
  jest.clearAllMocks();
});

it('si la cámara falla, lo anuncia y sugiere la galería sin mandar a los ajustes', async () => {
  await render(<PickProblemBanner problem={{ kind: 'failed', source: 'camera' }} />);
  expect(screen.getByText('No pudimos abrir la cámara')).toBeOnTheScreen();
  expect(announce).toHaveBeenCalledWith(
    'No pudimos abrir la cámara. Intenta de nuevo. Si sigue fallando, elige la foto desde la galería.',
  );
  expect(screen.queryByRole('button', { name: 'Abrir ajustes' })).toBeNull();
});

it('con el permiso negado ofrece abrir los ajustes del teléfono', async () => {
  const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
  await render(<PickProblemBanner problem={{ kind: 'denied', source: 'library' }} />);
  expect(screen.getByText('Sin permiso para abrir tus fotos')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Abrir ajustes' }));
  expect(openSettings).toHaveBeenCalledTimes(1);
});
