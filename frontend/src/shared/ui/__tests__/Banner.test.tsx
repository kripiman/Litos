import { beforeEach, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { Banner } from '../Banner';

const announce = jest.mocked(AccessibilityInfo.announceForAccessibility);

beforeEach(() => {
  jest.clearAllMocks();
});

it('lee un error al aparecer, en iOS igual que en Android', async () => {
  await render(
    <Banner tone="danger" title="No pudiste iniciar sesión" message="Revisa la clave." />,
  );
  expect(announce).toHaveBeenCalledTimes(1);
  expect(announce).toHaveBeenCalledWith('No pudiste iniciar sesión. Revisa la clave.');
});

it('no repite el aviso si el texto no cambia, y lo lee de nuevo si cambia', async () => {
  const view = await render(<Banner tone="success" message="Guardamos tus notas." />);
  await view.rerender(<Banner tone="success" message="Guardamos tus notas." />);
  expect(announce).toHaveBeenCalledTimes(1);

  await view.rerender(<Banner tone="success" message="Actualizamos tus notas." />);
  expect(announce).toHaveBeenCalledTimes(2);
  expect(announce).toHaveBeenLastCalledWith('Actualizamos tus notas.');
});

it('deja callados los avisos informativos, salvo que se pida', async () => {
  const view = await render(<Banner tone="info" message="Tu avance pasa a la cuenta." />);
  expect(announce).not.toHaveBeenCalled();

  await view.rerender(<Banner tone="info" message="Tu sesión terminó." live />);
  expect(announce).toHaveBeenCalledWith('Tu sesión terminó.');
});

it('permite callar un error que ya se anuncia de otra forma', async () => {
  await render(<Banner tone="danger" message="Agrega una foto." live={false} />);
  expect(announce).not.toHaveBeenCalled();
});
