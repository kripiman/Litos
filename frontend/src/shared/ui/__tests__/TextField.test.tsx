import { expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { TextField } from '../TextField';

const noop = jest.fn();

it('lleva el nombre del campo una sola vez', async () => {
  await render(<TextField label="Correo" value="" onChangeText={noop} hint="Usa tu correo." />);
  const input = screen.getByLabelText('Correo');
  expect(input.props.accessibilityHint).toBe('Usa tu correo.');
  // El texto visible del label y de la ayuda no se leen aparte.
  expect(screen.queryByText('Correo')).toBeNull();
  expect(screen.queryByText('Usa tu correo.')).toBeNull();
});

it('incluye el error en el nombre del campo', async () => {
  await render(
    <TextField label="Correo" value="x" onChangeText={noop} error="Escribe un correo válido." />,
  );
  expect(screen.getByLabelText('Correo. Error: Escribe un correo válido.')).toBeTruthy();
  expect(screen.queryByText('Escribe un correo válido.')).toBeNull();
});

it('nombra el botón para mostrar la contraseña', async () => {
  await render(<TextField label="Contraseña" value="" onChangeText={noop} secret />);
  expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toBeTruthy();
});
