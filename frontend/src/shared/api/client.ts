import { z } from 'zod';
import { API_URL, DEFAULT_TIMEOUT_MS } from '@/shared/config/env';
import { ApiError } from './ApiError';

// Hermes no permite generar funciones con `new Function`; Zod usa entonces su modo interpretado.
z.config({ jitless: true });

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  method?: HttpMethod;
  query?: Readonly<Record<string, QueryValue>>;
  json?: unknown;
  form?: FormData;
  signal?: AbortSignal | undefined;
  timeoutMs?: number;
  /**
   * `false` para las rutas que abren una sesión (login, registro, invitado): no deben llevar
   * el token actual, porque su 401 habla de las credenciales y no de la sesión abierta.
   */
  auth?: boolean;
  /** Token explícito, para validar una sesión guardada antes de activarla. */
  authToken?: string;
}

interface ClientHooks {
  getToken: () => string | null;
  /** Recibe el token rechazado: la sesión solo se cierra si sigue siendo el activo. */
  onUnauthorized: (rejectedToken: string) => void;
}

let hooks: ClientHooks = {
  getToken: () => null,
  onUnauthorized: () => undefined,
};

/** La sesión registra aquí cómo leer el token y qué hacer ante un 401. */
export function configureApiClient(next: ClientHooks): void {
  hooks = next;
}

const successEnvelopeSchema = z.object({
  success: z.literal(true),
  data: z.unknown().optional(),
});

const errorEnvelopeSchema = z.object({
  success: z.literal(false),
  errorCode: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});

export function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  if (!query) return url;
  const params = Object.entries(query)
    .filter((entry): entry is [string, string | number | boolean] => {
      const value = entry[1];
      return value !== undefined && value !== null && value !== '';
    })
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return params.length > 0 ? `${url}?${params.join('&')}` : url;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === '') return null;
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed;
  } catch {
    return null;
  }
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const {
    method = 'GET',
    query,
    json,
    form,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    auth = true,
    authToken,
  } = options;
  if (signal?.aborted) throw new ApiError({ kind: 'aborted', message: 'Request cancelled' });
  const token = auth ? (authToken ?? hooks.getToken()) : null;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: string | FormData | undefined;
  if (form) {
    body = form;
  } else if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const forwardAbort = (): void => controller.abort();
  signal?.addEventListener('abort', forwardAbort);

  try {
    const init: RequestInit = { method, headers, signal: controller.signal };
    if (body !== undefined) init.body = body;
    const response = await fetch(buildUrl(path, query), init);
    if (response.status === 401 && token && !authToken) hooks.onUnauthorized(token);
    return response;
  } catch (cause) {
    if (timedOut) {
      throw new ApiError({ kind: 'timeout', message: 'Request timed out' });
    }
    if (signal?.aborted) {
      throw new ApiError({ kind: 'aborted', message: 'Request cancelled' });
    }
    throw new ApiError({
      kind: 'network',
      message: cause instanceof Error ? cause.message : 'Network request failed',
    });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

function toHttpError(response: Response, body: unknown): ApiError {
  const parsed = errorEnvelopeSchema.safeParse(body);
  if (parsed.success) {
    return new ApiError({
      kind: 'http',
      status: response.status,
      code: parsed.data.errorCode,
      message: parsed.data.message,
      details: parsed.data.details,
    });
  }
  return new ApiError({
    kind: 'http',
    status: response.status,
    message: `HTTP ${response.status}`,
  });
}

/**
 * Llama al backend y valida `data` con el esquema dado. Toda respuesta que no
 * cumpla el contrato se convierte en un `ApiError` de tipo `invalid_response`.
 */
export async function apiRequest<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  options: RequestOptions = {},
): Promise<z.infer<Schema>> {
  const response = await send(path, options);
  const body = await readBody(response);
  if (!response.ok) throw toHttpError(response, body);

  const envelope = successEnvelopeSchema.safeParse(body);
  if (!envelope.success) {
    throw new ApiError({
      kind: 'invalid_response',
      status: response.status,
      message: 'Unexpected envelope',
    });
  }
  const data = schema.safeParse(envelope.data.data);
  if (!data.success) {
    if (__DEV__) console.warn(`[api] ${path} no cumple el contrato`, z.prettifyError(data.error));
    throw new ApiError({
      kind: 'invalid_response',
      status: response.status,
      message: 'Unexpected data',
    });
  }
  return data.data;
}

/** Descarga un archivo protegido (foto de un reconocimiento) con el token de la sesión. */
export async function fetchProtectedBlob(path: string, signal?: AbortSignal): Promise<Blob> {
  const response = await send(path, { signal });
  if (!response.ok) throw toHttpError(response, await readBody(response));
  return response.blob();
}
