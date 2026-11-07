import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'litos.session-token';

/** El token vive en el llavero del sistema (Keychain en iOS, Keystore en Android). */
export async function readToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
