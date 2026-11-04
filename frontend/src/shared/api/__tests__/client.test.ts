import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { z } from 'zod';
import { ApiError } from '../ApiError';
import { apiRequest, buildUrl, configureApiClient } from '../client';

const itemSchema = z.object({ id: z.string(), name: z.string() });

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const fetchMock = jest.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  configureApiClient({ getToken: () => null, onUnauthorized: () => undefined });
});

describe('buildUrl', () => {
  it('omite los parámetros vacíos y codifica los valores', () => {
    const url = buildUrl('/specimen', {
      q: 'cuarzo rosa',
      page: 2,
      category_id: null,
      type_id: undefined,
      x: '',
    });
    expect(url).toMatch(/\/specimen\?q=cuarzo%20rosa&page=2$/);
  });
});

describe('apiRequest', () => {
  it('devuelve `data` validado por el esquema', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { success: true, data: { id: 'quartz', name: 'Cuarzo', extra: 1 } }),
    );
    await expect(apiRequest('/x', itemSchema)).resolves.toEqual({ id: 'quartz', name: 'Cuarzo' });
  });

  it('rechaza datos que no cumplen el contrato', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: { id: 3 } }));
    await expect(apiRequest('/x', itemSchema)).rejects.toMatchObject({ kind: 'invalid_response' });
  });

  it('convierte el sobre de error del backend en un ApiError con código y detalles', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(403, {
        success: false,
        statusCode: 403,
        errorCode: 'GUEST_LIMIT_REACHED',
        message: 'Guest recognition limit reached',
        details: { limit: 10, used: 10, remaining: 0 },
      }),
    );
    const error: unknown = await apiRequest('/analysis', itemSchema).catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ kind: 'http', status: 403, code: 'GUEST_LIMIT_REACHED' });
  });

  it('envía el token y avisa a la sesión cuando el servidor lo rechaza', async () => {
    const onUnauthorized = jest.fn();
    configureApiClient({ getToken: () => 'token-de-prueba', onUnauthorized });
    fetchMock.mockResolvedValue(
      jsonResponse(401, {
        success: false,
        errorCode: '401_UNAUTHORIZED',
        message: 'expired',
        details: null,
      }),
    );
    await expect(apiRequest('/user/profile', itemSchema)).rejects.toMatchObject({ status: 401 });
    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer token-de-prueba' });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('no avisa a la sesión cuando el 401 viene de un login sin token', async () => {
    const onUnauthorized = jest.fn();
    configureApiClient({ getToken: () => null, onUnauthorized });
    fetchMock.mockResolvedValue(
      jsonResponse(401, {
        success: false,
        errorCode: '401_UNAUTHORIZED',
        message: 'Invalid',
        details: null,
      }),
    );
    await expect(
      apiRequest('/auth/login', itemSchema, { method: 'POST', json: {} }),
    ).rejects.toMatchObject({
      status: 401,
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('las rutas que abren sesión no envían el token actual ni cierran la sesión con su 401', async () => {
    const onUnauthorized = jest.fn();
    configureApiClient({ getToken: () => 'token-invitado', onUnauthorized });
    fetchMock.mockResolvedValue(
      jsonResponse(401, {
        success: false,
        errorCode: '401_UNAUTHORIZED',
        message: 'Invalid',
        details: null,
      }),
    );
    await expect(
      apiRequest('/auth/login', itemSchema, { method: 'POST', json: {}, auth: false }),
    ).rejects.toMatchObject({ status: 401 });
    expect(fetchMock.mock.calls[0]?.[1]?.headers).not.toHaveProperty('Authorization');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('informa el token rechazado para que la sesión decida si le corresponde', async () => {
    const onUnauthorized = jest.fn();
    configureApiClient({ getToken: () => 'token-viejo', onUnauthorized });
    fetchMock.mockResolvedValue(
      jsonResponse(401, {
        success: false,
        errorCode: '401_UNAUTHORIZED',
        message: 'expired',
        details: null,
      }),
    );
    await expect(apiRequest('/collection', itemSchema)).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledWith('token-viejo');
  });

  it('no envía la petición si ya se canceló', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      apiRequest('/analysis', itemSchema, { method: 'POST', signal: controller.signal }),
    ).rejects.toMatchObject({ kind: 'aborted' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('distingue un fallo de red', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(apiRequest('/x', itemSchema)).rejects.toMatchObject({ kind: 'network' });
  });
});
