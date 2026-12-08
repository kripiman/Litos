import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DeletionFlow } from './DeletionFlow';

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.scrollIntoView = () => {};
});

async function reachForm() {
  const user = userEvent.setup();
  render(<DeletionFlow />);
  await user.click(screen.getByRole('button', { name: 'Entiendo, continuar' }));
  return user;
}

describe('DeletionFlow', () => {
  it('muestra la advertencia antes del formulario y nombra los pasos en español', () => {
    render(<DeletionFlow />);
    expect(screen.getByRole('heading', { name: 'Antes de continuar' })).toBeInTheDocument();
    expect(screen.getByText('La eliminación no se puede deshacer.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Paso 2: Solicitud' })).toBeDisabled();
  });

  it('marca los errores y enfoca el primer campo inválido al enviar vacío', async () => {
    const user = await reachForm();
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

    const email = await screen.findByLabelText('Correo de la cuenta');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription('Escribe el correo de tu cuenta.');
    expect(email).toHaveFocus();
    expect(
      screen.getByText('Marca la casilla para confirmar que entiendes las consecuencias.'),
    ).toBeInTheDocument();
  });

  it('muestra la confirmación simulada con el correo enmascarado y una referencia', async () => {
    const user = await reachForm();
    await user.type(screen.getByLabelText('Correo de la cuenta'), ' Gabriela@Dominio.cl ');
    await user.type(screen.getByLabelText(/Comentario/), 'Ya no la necesito');
    expect(screen.getByText('17 de 500 caracteres')).toBeInTheDocument();
    await user.click(
      screen.getByRole('checkbox', {
        name: 'Entiendo que la eliminación es permanente y no se puede deshacer',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

    const heading = await screen.findByRole(
      'heading',
      { name: 'Solicitud registrada' },
      { timeout: 2000 },
    );
    expect(heading).toHaveFocus();
    expect(screen.getByText('g•••@dominio.cl')).toBeInTheDocument();
    expect(screen.getByText(/^ELIM-[A-Z0-9]{6}$/)).toBeInTheDocument();
    expect(
      screen.getByText(
        'Esta es una solicitud simulada: no se envió ningún correo ni se eliminó ninguna cuenta.',
      ),
    ).toBeInTheDocument();
  });
});
