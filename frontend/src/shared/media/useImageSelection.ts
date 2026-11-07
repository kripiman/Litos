import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';

export type ImageSource = 'camera' | 'library';

export interface PickedImage {
  uri: string;
  width: number;
  /** Tipo que informa el selector; se usa si la foto no se puede recomprimir. */
  mimeType?: string | undefined;
}

export type PickOutcome =
  | { kind: 'picked'; image: PickedImage }
  | { kind: 'cancelled' }
  | { kind: 'denied'; source: ImageSource }
  | { kind: 'failed'; source: ImageSource };

/** Lo que impidió obtener la foto: un permiso negado o un selector que no se pudo abrir. */
export type PickProblem = Extract<PickOutcome, { kind: 'denied' | 'failed' }>;

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.9,
  allowsEditing: false,
  exif: false,
};

async function ensurePermission(source: ImageSource): Promise<boolean> {
  const response =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  return response.granted;
}

/**
 * Abre la cámara o la galería pidiendo el permiso solo en el momento en que se necesita.
 * Nunca rechaza: si el selector falla (por ejemplo, un simulador sin cámara) devuelve `failed`.
 */
export function useImageSelection(): {
  pick: (source: ImageSource) => Promise<PickOutcome>;
  picking: boolean;
} {
  const [picking, setPicking] = useState(false);

  const pick = useCallback(async (source: ImageSource): Promise<PickOutcome> => {
    setPicking(true);
    try {
      if (!(await ensurePermission(source))) return { kind: 'denied', source };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
          : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
      const asset = result.canceled ? undefined : result.assets[0];
      return asset
        ? {
            kind: 'picked',
            image: { uri: asset.uri, width: asset.width, mimeType: asset.mimeType },
          }
        : { kind: 'cancelled' };
    } catch {
      return { kind: 'failed', source };
    } finally {
      setPicking(false);
    }
  }, []);

  return { pick, picking };
}
