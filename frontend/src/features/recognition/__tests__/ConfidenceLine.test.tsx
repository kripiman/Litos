import { expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { ConfidenceLine } from '../components/ConfidenceLine';

it('se lee en una sola parada, sin repetir el número en la barra', async () => {
  await render(<ConfidenceLine value={0.87} />);
  expect(screen.getByLabelText('Confianza del reconocimiento: 87 %')).toBeTruthy();
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.queryByText(/Confianza baja/)).toBeNull();
});

it('bajo el 40 % avisa que el resultado podría estar equivocado, en la misma parada', async () => {
  await render(<ConfidenceLine value={0.32} />);
  expect(
    screen.getByLabelText(
      'Confianza del reconocimiento: 32 %. Confianza baja: el resultado podría estar equivocado.',
    ),
  ).toBeTruthy();
  expect(screen.getByText('Confianza baja: el resultado podría estar equivocado.')).toBeTruthy();
});

it('decide con el número que se ve: 39,6 % se muestra como 40 % y no avisa', async () => {
  await render(<ConfidenceLine value={0.396} />);
  expect(screen.getByLabelText('Confianza del reconocimiento: 40 %')).toBeTruthy();
});

it('sin dato de confianza no inventa un aviso', async () => {
  await render(<ConfidenceLine value={null} />);
  expect(screen.getByLabelText('Confianza del reconocimiento: Sin dato')).toBeTruthy();
  expect(screen.queryByText(/Confianza baja/)).toBeNull();
});
