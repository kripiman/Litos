import { act, render, screen, within } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCatalog } from '@/features/catalog/store';
import { Dashboard } from './Dashboard';

// El texto animado de CountUp va con aria-hidden; lo que cuenta es lo que lee un lector de pantalla.
const ACCESSIBLE_ONLY = { ignore: '[aria-hidden="true"], [aria-hidden="true"] *, script, style' };

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', NoopObserver);
  vi.stubGlobal('IntersectionObserver', NoopObserver);
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query.includes('reduce'),
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
});

beforeEach(() => {
  useCatalog.getState().reset();
  localStorage.clear();
});

function kpiValue(label: string): HTMLElement {
  const term = screen.getByText(label, { selector: 'dt' });
  const value = term.nextElementSibling;
  if (!(value instanceof HTMLElement)) throw new Error(`Sin valor para ${label}`);
  return value;
}

function donutRow(label: string): HTMLElement {
  const figure = screen.getByRole('figure', { name: /clasificación/ });
  const row = within(figure).getByText(label).closest('li');
  if (!row) throw new Error(`Sin fila para ${label}`);
  return row;
}

describe('Dashboard', () => {
  it('muestra el total del catálogo después de hidratar', async () => {
    render(<Dashboard />);
    await screen.findByText('Rocas en el catálogo');

    expect(
      within(kpiValue('Rocas en el catálogo')).getByText('33', ACCESSIBLE_ONLY),
    ).toBeInTheDocument();
    expect(within(donutRow('Ígneas')).getByText('11')).toBeInTheDocument();
  });

  it('recalcula indicadores y gráficos al eliminar una roca', async () => {
    render(<Dashboard />);
    await screen.findByText('Rocas en el catálogo');
    const barTable = screen.getByRole('table', { name: 'Rocas más descubiertas' });
    expect(within(barTable).getByRole('rowheader', { name: 'Granito' })).toBeInTheDocument();

    act(() => {
      useCatalog.getState().remove('granito');
    });

    expect(
      within(kpiValue('Rocas en el catálogo')).getByText('32', ACCESSIBLE_ONLY),
    ).toBeInTheDocument();
    expect(within(donutRow('Ígneas')).getByText('10')).toBeInTheDocument();
    expect(within(barTable).queryByRole('rowheader', { name: 'Granito' })).not.toBeInTheDocument();
  });

  it('muestra el estado vacío cuando no quedan rocas', async () => {
    render(<Dashboard />);
    await screen.findByText('Rocas en el catálogo');

    act(() => {
      for (const { id } of useCatalog.getState().rocks) useCatalog.getState().remove(id);
    });

    expect(screen.getAllByText('El catálogo está vacío.', { exact: false })).toHaveLength(2);
    expect(
      screen.getAllByRole('link', { name: 'Agrega una roca en Administración de rocas.' })[0],
    ).toHaveAttribute('href', '/admin/rocas');
  });
});
