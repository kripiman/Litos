import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { PickedImage } from './useImageSelection';

export interface PreparedImage {
  uri: string;
  fileName: string;
  mimeType: string;
}

// El backend acepta hasta 8 MB. A 1600 px de ancho y calidad 0.8 una foto pesa
// alrededor de medio megabyte y sigue mostrando la textura de la roca.
const MAX_WIDTH = 1600;
const JPEG_QUALITY = 0.8;

const EXTENSIONS: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/**
 * Reduce y recomprime la foto a JPEG antes de subirla. El nombre del archivo es neutro a
 * propósito: el backend usa el nombre como una de sus señales para descartar imágenes que
 * no son rocas.
 */
export async function prepareImage(image: PickedImage): Promise<PreparedImage> {
  const stamp = Date.now();
  try {
    const context = ImageManipulator.manipulate(image.uri);
    if (image.width > MAX_WIDTH) context.resize({ width: MAX_WIDTH });
    const rendered = await context.renderAsync();
    const saved = await rendered.saveAsync({ compress: JPEG_QUALITY, format: SaveFormat.JPEG });
    return { uri: saved.uri, fileName: `roca_${stamp}.jpg`, mimeType: 'image/jpeg' };
  } catch {
    // Si no se puede recomprimir se envía el original con su tipo real: el backend guarda la
    // extensión según el tipo declarado y rechaza los formatos que no acepta.
    const mimeType = image.mimeType ?? 'image/jpeg';
    return { uri: image.uri, fileName: `roca_${stamp}.${EXTENSIONS[mimeType] ?? 'jpg'}`, mimeType };
  }
}
