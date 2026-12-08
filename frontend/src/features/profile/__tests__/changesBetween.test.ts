import { describe, expect, it } from '@jest/globals';
import type { Profile } from '@/features/auth';
import { changesBetween } from '../profileForm';

const baseProfile: Profile = {
  id: 'u1',
  email: 'ana@litos.cl',
  display_name: 'Ana',
  userName: 'ana',
  phone: '+56912345678',
  is_anonymous: false,
  role: 'user',
  status: 'active',
  current_level: 1,
  experience_points: 0,
  collection_count: 0,
  guest_quota: null,
};

describe('changesBetween', () => {
  it('envía phone: null al vaciar un teléfono guardado', () => {
    expect(
      changesBetween({ displayName: 'Ana', userName: 'ana', phone: '   ' }, baseProfile),
    ).toEqual({ phone: null });
  });

  it('no envía phone si ya estaba vacío', () => {
    const withoutPhone: Profile = { ...baseProfile, phone: null };
    expect(
      changesBetween({ displayName: 'Ana', userName: 'ana', phone: '' }, withoutPhone),
    ).toEqual({});
  });

  it('envía el teléfono recortado cuando cambia a un valor nuevo', () => {
    const form = { displayName: 'Ana', userName: 'ana', phone: ' +56900001111 ' };
    expect(changesBetween(form, baseProfile)).toEqual({ phone: '+56900001111' });
  });

  it('omite campos sin cambios o vacíos que no se pueden borrar', () => {
    expect(
      changesBetween({ displayName: '', userName: '  ', phone: '+56912345678' }, baseProfile),
    ).toEqual({});
  });
});
