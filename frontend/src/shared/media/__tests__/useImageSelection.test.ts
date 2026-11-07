import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { type PickOutcome, useImageSelection } from '../useImageSelection';

jest.mock('expo-image-picker', () => ({
  PermissionStatus: { GRANTED: 'granted', DENIED: 'denied', UNDETERMINED: 'undetermined' },
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const picker = jest.mocked(ImagePicker);

function permission(granted: boolean): ImagePicker.PermissionResponse {
  return {
    granted,
    canAskAgain: true,
    expires: 'never',
    status: granted ? ImagePicker.PermissionStatus.GRANTED : ImagePicker.PermissionStatus.DENIED,
  };
}

async function pickWith(source: 'camera' | 'library'): Promise<{
  outcome: PickOutcome;
  picking: boolean;
}> {
  const { result } = await renderHook(() => useImageSelection());
  const outcome = await act(() => result.current.pick(source));
  return { outcome, picking: result.current.picking };
}

beforeEach(() => {
  jest.clearAllMocks();
  picker.requestCameraPermissionsAsync.mockResolvedValue(permission(true));
  picker.requestMediaLibraryPermissionsAsync.mockResolvedValue(permission(true));
});

describe('useImageSelection', () => {
  it('entrega la foto elegida', async () => {
    picker.launchCameraAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///roca.jpg', width: 3000, height: 2000, mimeType: 'image/jpeg' }],
    });
    const { outcome, picking } = await pickWith('camera');
    expect(outcome).toEqual({
      kind: 'picked',
      image: { uri: 'file:///roca.jpg', width: 3000, mimeType: 'image/jpeg' },
    });
    expect(picking).toBe(false);
  });

  it('distingue cuando la persona cierra el selector sin elegir', async () => {
    picker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null });
    const { outcome } = await pickWith('library');
    expect(outcome).toEqual({ kind: 'cancelled' });
  });

  it('no abre el selector si el permiso se niega', async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue(permission(false));
    const { outcome } = await pickWith('camera');
    expect(outcome).toEqual({ kind: 'denied', source: 'camera' });
    expect(picker.launchCameraAsync).not.toHaveBeenCalled();
  });

  it('informa el fallo del selector en vez de rechazar, y deja de cargar', async () => {
    picker.launchCameraAsync.mockRejectedValue(new Error('Camera not available on simulator'));
    const { outcome, picking } = await pickWith('camera');
    expect(outcome).toEqual({ kind: 'failed', source: 'camera' });
    expect(picking).toBe(false);
  });

  it('también informa un fallo al pedir el permiso', async () => {
    picker.requestMediaLibraryPermissionsAsync.mockRejectedValue(new Error('No activity'));
    const { outcome } = await pickWith('library');
    expect(outcome).toEqual({ kind: 'failed', source: 'library' });
  });
});
