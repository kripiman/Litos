import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCatalog } from '@/features/catalog/store';
import { RocksPage } from './RocksPage';

const nav = vi.hoisted(() => {
  let params = new URLSearchParams();
  const listeners = new Set<() => void>();
  return {
    current: () => params,
    replace(url: string) {
      params = new URLSearchParams(url.split('?')[1] ?? '');
      for (const listener of listeners) listener();
    },
    reset() {
      params = new URLSearchParams();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
});

vi.mock('next/navigation', async () => {
  const { useSyncExternalStore } = await import('react');
  const router = { replace: nav.replace, push: nav.replace, refresh() {}, back() {} };
  return {
    useRouter: () => router,
    usePathname: () => '/admin/rocas',
    useSearchParams: () => useSyncExternalStore(nav.subscribe, nav.current, nav.current),
  };
});

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', NoopObserver);
  // jsdom no implementa estas APIs y el Select de Radix las usa al abrirse.
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.scrollIntoView = () => {};
});

beforeEach(() => {
  localStorage.clear();
  useCatalog.getState().reset();
  nav.reset();
  vi.mocked(toast.success).mockClear();
});

async function renderPage() {
  const user = userEvent.setup();
  render(<RocksPage />);
  const table = await screen.findByRole('table');
  return { user, table };
}

function bodyRows(table: HTMLElement): HTMLElement[] {
  return within(table).getAllByRole('row').slice(1);
}

function status(id: string) {
  return useCatalog.getState().rocks.find((rock) => rock.id === id)?.status;
}

describe('Administración de rocas', () => {
  it('muestra la primera página con 8 rocas y el total del catálogo', async () => {
    const { table } = await renderPage();

    expect(bodyRows(table)).toHaveLength(8);
    expect(screen.getByText('33 rocas')).toBeInTheDocument();
    expect(within(table).getByRole('rowheader', { name: /Andesita/ })).toBeInTheDocument();
    expect(screen.getByText('Página 1 de 5')).toBeInTheDocument();
  });

  it('busca por nombre y guarda la búsqueda en la URL', async () => {
    const { user } = await renderPage();

    await user.type(screen.getByLabelText('Buscar por nombre'), 'basalto');

    await waitFor(() => expect(bodyRows(screen.getByRole('table'))).toHaveLength(1));
    expect(screen.getByRole('rowheader', { name: /Basalto/ })).toBeInTheDocument();
    expect(nav.current().get('q')).toBe('basalto');
  });

  it('agrega una roca válida y salta a la página donde quedó', async () => {
    const { user } = await renderPage();

    await user.click(screen.getByRole('button', { name: 'Agregar roca' }));
    const dialog = await screen.findByRole('dialog', { name: 'Agregar roca' });
    const fill = async (label: string, value: string) => {
      await user.click(within(dialog).getByLabelText(label));
      await user.paste(value);
    };

    await fill('Nombre', 'Ignimbrita');
    await user.click(within(dialog).getByRole('combobox', { name: 'Clasificación' }));
    await user.click(await screen.findByRole('option', { name: 'Ígnea' }));
    await fill('Color', 'Gris rosado');
    await fill('Composición', 'vidrio volcánico, pómez, cristales');
    await fill('Textura', 'Piroclástica soldada con fiammes aplastadas.');
    await fill('Descripción', 'Roca volcánica formada por flujos piroclásticos muy calientes.');
    await fill(
      'Formación',
      'Se deposita cuando una nube ardiente colapsa y sus fragmentos se sueldan.',
    );
    await fill('Imagen', '/rocks/ignimbrita.webp');
    await user.click(within(dialog).getByRole('button', { name: 'Agregar roca' }));

    await waitFor(() => expect(useCatalog.getState().rocks).toHaveLength(34));
    expect(useCatalog.getState().rocks.at(-1)).toMatchObject({
      id: 'ignimbrita',
      classification: 'ignea',
      status: 'activa',
    });
    expect(toast.success).toHaveBeenCalledWith('Roca agregada', expect.anything());
    expect(nav.current().get('pagina')).toBe('3');
    expect(await screen.findByRole('rowheader', { name: /Ignimbrita/ })).toBeInTheDocument();
  });

  it('muestra errores en español y enfoca el primer campo inválido', async () => {
    const { user } = await renderPage();

    await user.click(screen.getByRole('button', { name: 'Agregar roca' }));
    const dialog = await screen.findByRole('dialog', { name: 'Agregar roca' });
    await user.click(within(dialog).getByRole('button', { name: 'Agregar roca' }));

    expect(
      await within(dialog).findByText('El nombre debe tener al menos 2 caracteres.'),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Elige una clasificación.')).toBeInTheDocument();
    expect(within(dialog).getByText(/^Usa una URL https/)).toBeInTheDocument();
    const name = within(dialog).getByLabelText('Nombre');
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('El nombre debe tener al menos 2 caracteres.');
    await waitFor(() => expect(name).toHaveFocus());
    expect(useCatalog.getState().rocks).toHaveLength(33);
  });

  it('elimina una roca solo después de confirmar', async () => {
    const { user } = await renderPage();

    await user.click(screen.getByRole('button', { name: 'Eliminar Andesita' }));
    const alert = await screen.findByRole('alertdialog', { name: '¿Eliminar Andesita?' });
    expect(useCatalog.getState().rocks).toHaveLength(33);

    await user.click(within(alert).getByRole('button', { name: 'Eliminar' }));

    expect(useCatalog.getState().rocks.some((rock) => rock.id === 'andesita')).toBe(false);
    expect(useCatalog.getState().rocks).toHaveLength(32);
    expect(toast.success).toHaveBeenCalledWith('Roca eliminada', expect.anything());
    await waitFor(() =>
      expect(screen.queryByRole('rowheader', { name: /Andesita/ })).not.toBeInTheDocument(),
    );
  });

  it('activa y desactiva una roca', async () => {
    const { user } = await renderPage();
    const before = status('andesita');
    const next = before === 'activa' ? 'inactiva' : 'activa';
    const action = before === 'activa' ? 'Desactivar' : 'Activar';

    await user.click(screen.getByRole('button', { name: `${action} Andesita` }));

    expect(status('andesita')).toBe(next);
    expect(toast.success).toHaveBeenCalledWith(`Andesita ahora está ${next}`);
    expect(
      screen.getByRole('button', {
        name: `${next === 'activa' ? 'Desactivar' : 'Activar'} Andesita`,
      }),
    ).toBeInTheDocument();
  });
});
