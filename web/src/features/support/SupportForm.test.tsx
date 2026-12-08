import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SupportForm } from './SupportForm';

describe('SupportForm', () => {
  it('marca cada campo con su error y enfoca el primero al enviar vacío', async () => {
    const user = userEvent.setup();
    render(<SupportForm />);
    await user.click(screen.getByRole('button', { name: 'Enviar consulta' }));

    const name = await screen.findByLabelText('Nombre');
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Escribe tu nombre.');
    expect(screen.getByLabelText('Correo')).toHaveAccessibleDescription('Escribe tu correo.');
    expect(screen.getByLabelText('Asunto')).toHaveAccessibleDescription('Escribe el asunto.');
    expect(screen.getByText('Describe tu consulta.')).toBeInTheDocument();
  });

  it('reemplaza el formulario por la respuesta simulada y permite enviar otra', async () => {
    const user = userEvent.setup();
    render(<SupportForm />);
    await user.type(screen.getByLabelText('Nombre'), 'Camila');
    await user.type(screen.getByLabelText('Correo'), 'camila@correo.cl');
    await user.type(screen.getByLabelText('Asunto'), 'La cámara no abre');
    await user.type(
      screen.getByLabelText('Descripción'),
      'Al tocar Tomar foto la pantalla queda en negro.',
    );
    expect(screen.getByText(/47 de 2000 caracteres/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Enviar consulta' }));

    const response = await screen.findByRole('status', {}, { timeout: 2000 });
    expect(response).toHaveFocus();
    expect(response).toHaveTextContent(/SOP-[A-Z0-9]{6}/);
    expect(response).toHaveTextContent('Esta es una consulta simulada: no se envió ningún correo.');
    expect(screen.queryByRole('button', { name: 'Enviar consulta' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Enviar otra consulta' }));
    const name = screen.getByLabelText('Nombre');
    expect(name).toHaveValue('');
    expect(name).toHaveFocus();
  });
});
