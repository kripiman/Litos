import type { PreparedImage } from './prepareImage';

/** Archivo local tal como lo acepta el `FormData` de React Native. */
interface NativeFilePart {
  uri: string;
  name: string;
  type: string;
}

declare global {
  interface FormData {
    // React Native sube un archivo local a partir de su URI; los tipos del DOM no lo contemplan.
    append(name: string, value: NativeFilePart): void;
  }
}

/** En Android e iOS, `fetch` sube el archivo local a partir de su URI. */
export async function appendImage(form: FormData, image: PreparedImage): Promise<void> {
  form.append('image', { uri: image.uri, name: image.fileName, type: image.mimeType });
  return Promise.resolve();
}
