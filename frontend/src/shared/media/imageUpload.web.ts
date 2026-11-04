import type { PreparedImage } from './prepareImage';

/** En el navegador la imagen elegida es una URL `blob:` o `data:`; se sube como Blob. */
export async function appendImage(form: FormData, image: PreparedImage): Promise<void> {
  const response = await fetch(image.uri);
  const blob = await response.blob();
  form.append('image', blob, image.fileName);
}
