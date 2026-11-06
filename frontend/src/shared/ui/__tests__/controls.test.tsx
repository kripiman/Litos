import { expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../Button';
import { ChoiceChips } from '../ChoiceChips';
import { ConfirmDialog } from '../ConfirmDialog';
import { ProgressMeter } from '../ProgressMeter';
import { SegmentedTabs } from '../SegmentedTabs';
import { SwitchRow } from '../SwitchRow';

it('la fila del interruptor es un solo control con su estado', async () => {
  const onValueChange = jest.fn();
  await render(
    <SwitchRow
      label="Activo"
      description="El logro se puede ganar."
      value={false}
      onValueChange={onValueChange}
    />,
  );
  const row = screen.getByRole('switch', { name: 'Activo' });
  expect(row).not.toBeChecked();
  expect(screen.getAllByRole('switch')).toHaveLength(1);

  await fireEvent.press(row);
  expect(onValueChange).toHaveBeenCalledWith(true);
});

it('los chips se anuncian como opciones marcadas o no', async () => {
  await render(
    <ChoiceChips
      label="Rareza"
      options={[
        { value: 'common', label: 'Común' },
        { value: 'rare', label: 'Rara' },
      ]}
      selected="rare"
      onChange={jest.fn()}
    />,
  );
  expect(screen.getByRole('radio', { name: 'Rara' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Común' })).not.toBeChecked();
});

it('las pestañas segmentadas marcan la seleccionada', async () => {
  await render(
    <SegmentedTabs
      label="Vista"
      segments={[
        { value: 'all', label: 'Todas' },
        { value: 'mine', label: 'Mías' },
      ]}
      value="mine"
      onChange={jest.fn()}
    />,
  );
  expect(screen.getByRole('tab', { name: 'Mías' })).toBeSelected();
  expect(screen.getByRole('tab', { name: 'Todas' })).not.toBeSelected();
});

it('el botón informa si está ocupado o deshabilitado', async () => {
  const view = await render(<Button label="Guardar" onPress={jest.fn()} loading />);
  expect(screen.getByRole('button', { name: 'Guardar' })).toBeBusy();
  expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();

  await view.rerender(<Button label="Guardar" onPress={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Guardar' })).toBeEnabled();
});

it('la barra de avance tiene un valor que se puede leer', async () => {
  await render(<ProgressMeter label="Avance del logro" value={3} max={5} />);
  expect(screen.getByRole('progressbar', { name: 'Avance del logro' })).toHaveAccessibilityValue({
    min: 0,
    max: 5,
    now: 3,
    text: '3 de 5',
  });
});

it('el diálogo de confirmación es modal', async () => {
  await render(
    <ConfirmDialog
      visible
      title="¿Cerrar sesión?"
      message="Puedes volver a entrar con tu correo."
      confirmLabel="Cerrar sesión"
      onConfirm={jest.fn()}
      onCancel={jest.fn()}
    />,
  );
  // El contenedor del diálogo no es un elemento enfocable: se busca subiendo desde el título.
  let node = screen.getByRole('header', { name: '¿Cerrar sesión?' }).parent;
  while (node && node.props.accessibilityViewIsModal !== true) node = node.parent;
  expect(node?.props.accessibilityRole).toBe('alert');
});
