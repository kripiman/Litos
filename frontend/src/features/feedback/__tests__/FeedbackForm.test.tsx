import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { createFeedback, fetchFeedback, updateFeedback } from '../api';
import { FeedbackForm } from '../components/FeedbackForm';
import type { Feedback } from '../schemas';

jest.mock('../api', () => ({
  fetchFeedback: jest.fn(),
  createFeedback: jest.fn(),
  updateFeedback: jest.fn(),
  fetchMyFeedback: jest.fn(),
}));

jest.mock('@/features/catalog', () => ({
  useSpecimenOptions: () => ({
    isPending: false,
    isError: false,
    data: [
      { id: 'quartz', name: 'Cuarzo' },
      { id: 'calcite', name: 'Calcita' },
    ],
  }),
}));

const fetchFeedbackMock = jest.mocked(fetchFeedback);
const createFeedbackMock = jest.mocked(createFeedback);
const updateFeedbackMock = jest.mocked(updateFeedback);

const savedFeedback: Feedback = {
  id: 'f1',
  analysis_id: 'a1',
  user_id: 'u1',
  rating: 'correct',
  suggested_specimen_id: null,
  comments: null,
  createdAt: '2026-11-03T18:50:36.270Z',
  updatedAt: '2026-11-03T18:50:36.270Z',
};

// Sin reintentos ni recolección diferida: cada prueba termina sin temporizadores pendientes.
const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, gcTime: Number.POSITIVE_INFINITY },
    mutations: { retry: false, gcTime: Number.POSITIVE_INFINITY },
  },
});

async function renderForm(): Promise<void> {
  const tree: ReactElement = (
    <QueryClientProvider client={client}>
      <FeedbackForm analysisId="a1" identifiedSpecimenId="quartz" />
    </QueryClientProvider>
  );
  await render(tree);
}

beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  client.clear();
});

it('no envía una evaluación sin calificación', async () => {
  fetchFeedbackMock.mockResolvedValue(null);
  await renderForm();
  await fireEvent.press(await screen.findByRole('button', { name: 'Enviar evaluación' }));
  expect(await screen.findByText(/Elige si el resultado fue correcto/)).toBeTruthy();
  expect(createFeedbackMock).not.toHaveBeenCalled();
});

it('envía una evaluación incorrecta con la roca sugerida', async () => {
  fetchFeedbackMock.mockResolvedValue(null);
  createFeedbackMock.mockResolvedValue({
    ...savedFeedback,
    rating: 'incorrect',
    suggested_specimen_id: 'calcite',
  });
  await renderForm();

  await fireEvent.press(await screen.findByRole('radio', { name: 'Incorrecto' }));
  // La roca identificada (cuarzo) no se ofrece como sugerencia: sería contradictorio.
  expect(screen.queryByRole('radio', { name: 'Cuarzo' })).toBeNull();
  await fireEvent.press(screen.getByRole('radio', { name: 'Calcita' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Enviar evaluación' }));

  await waitFor(() =>
    expect(createFeedbackMock).toHaveBeenCalledWith('a1', {
      rating: 'incorrect',
      comments: null,
      suggested_specimen_id: 'calcite',
    }),
  );
  expect(await screen.findByText(/Guardamos tu evaluación/)).toBeTruthy();
});

it('edita una evaluación existente solo cuando hay cambios', async () => {
  fetchFeedbackMock.mockResolvedValue(savedFeedback);
  updateFeedbackMock.mockResolvedValue({ ...savedFeedback, rating: 'uncertain' });
  await renderForm();

  const save = await screen.findByRole('button', { name: 'Guardar cambios' });
  expect(save).toBeDisabled();

  await fireEvent.press(screen.getByRole('radio', { name: 'No estoy seguro' }));
  expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeEnabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Guardar cambios' }));

  await waitFor(() =>
    expect(updateFeedbackMock).toHaveBeenCalledWith('a1', {
      rating: 'uncertain',
      comments: null,
      suggested_specimen_id: null,
    }),
  );
});
