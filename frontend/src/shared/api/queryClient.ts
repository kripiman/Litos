import { QueryClient } from '@tanstack/react-query';
import { isTransientError } from './errorMessages';

/** Caché del estado del servidor. Solo reintenta errores de red o del servidor, nunca un 4xx. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => isTransientError(error) && failureCount < 2,
    },
    mutations: {
      retry: false,
    },
  },
});
