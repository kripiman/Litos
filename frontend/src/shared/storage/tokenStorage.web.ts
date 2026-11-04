// En el navegador no hay un almacén seguro equivalente al llavero del teléfono y
// `localStorage` queda expuesto a cualquier script de la página. La versión web solo
// sirve para revisar la app en desarrollo, así que el token se guarda en memoria y la
// sesión termina al recargar la pestaña.
let memoryToken: string | null = null;

export async function readToken(): Promise<string | null> {
  return Promise.resolve(memoryToken);
}

export async function saveToken(token: string): Promise<void> {
  memoryToken = token;
  return Promise.resolve();
}

export async function clearToken(): Promise<void> {
  memoryToken = null;
  return Promise.resolve();
}
