const REFERENCE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SIMULATED_DELAY_MS = 600;

/** Solo para manejadores de eventos: usa crypto, así que no puede correr durante el render. */
export function createSupportReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length]);
  return `SOP-${code.join('')}`;
}

export function waitForSimulatedResponse(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, SIMULATED_DELAY_MS);
  });
}
