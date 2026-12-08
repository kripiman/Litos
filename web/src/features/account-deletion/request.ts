const REFERENCE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SIMULATED_DELAY_MS = 600;

/** Solo para manejadores de eventos: usa crypto, así que no puede correr durante el render. */
export function createReference(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length]);
  return `${prefix}-${code.join('')}`;
}

export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return '•••';
  return `${email[0]}•••${email.slice(at)}`;
}

export function waitForSimulatedResponse(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, SIMULATED_DELAY_MS);
  });
}
