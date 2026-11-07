import { beforeEach, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo } from 'react-native';
import type { FieldErrors } from '@/shared/lib/formErrors';
import { Button } from '@/shared/ui/Button';
import { TextField } from '@/shared/ui/TextField';
import { useFieldFocus } from '../useFieldFocus';

type Field = 'email' | 'password' | 'photo';

const ORDER = ['photo', 'email', 'password'] as const satisfies readonly Field[];
const announce = jest.mocked(AccessibilityInfo.announceForAccessibility);
const sendEvent = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

/** Formulario mínimo: la foto no es un campo de texto, como en el formulario de rocas. */
function Form({ errors }: { errors: FieldErrors<Field> }): ReactElement {
  const fields = useFieldFocus<Field>(ORDER);
  return (
    <>
      <TextField
        ref={fields.refFor('email')}
        label="Correo"
        value=""
        onChangeText={jest.fn()}
        error={errors.email}
      />
      <TextField
        ref={fields.refFor('password')}
        label="Contraseña"
        value=""
        onChangeText={jest.fn()}
        error={errors.password}
      />
      <Button label="Enviar" onPress={() => fields.focusFirstError(errors)} />
    </>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

it('lleva el foco al primer campo con error según el orden de la pantalla', async () => {
  await render(<Form errors={{ password: 'Muy corta.', email: 'Falta el correo.' }} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Enviar' }));

  expect(sendEvent).toHaveBeenCalledTimes(1);
  const [node, eventType] = sendEvent.mock.calls[0] ?? [];
  expect(eventType).toBe('focus');
  expect(node).toBeDefined();
  expect(announce).not.toHaveBeenCalled();
});

it('lee el mensaje cuando el primer error no está en un campo de texto', async () => {
  await render(<Form errors={{ photo: 'Agrega una foto.', email: 'Falta el correo.' }} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Enviar' }));

  expect(announce).toHaveBeenCalledWith('Agrega una foto.');
  expect(sendEvent).not.toHaveBeenCalled();
});

it('no hace nada si no hay errores', async () => {
  await render(<Form errors={{}} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Enviar' }));

  expect(announce).not.toHaveBeenCalled();
  expect(sendEvent).not.toHaveBeenCalled();
});
