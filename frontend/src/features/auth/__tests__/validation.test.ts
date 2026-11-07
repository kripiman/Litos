import { describe, expect, it } from '@jest/globals';
import { collectFieldErrors } from '@/shared/lib/formErrors';
import { loginFormSchema, registerFormSchema } from '../validation';

describe('loginFormSchema', () => {
  it('pide correo y contraseña', () => {
    const result = loginFormSchema.safeParse({ email: '', password: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(collectFieldErrors(result.error)).toMatchObject({
        email: 'Escribe tu correo.',
        password: 'Escribe tu contraseña.',
      });
    }
  });

  it('acepta un correo con espacios alrededor', () => {
    expect(loginFormSchema.safeParse({ email: '  ana@dominio.cl ', password: 'x' }).success).toBe(
      true,
    );
  });
});

describe('registerFormSchema', () => {
  const valid = {
    displayName: '',
    userName: '',
    email: 'ana@dominio.cl',
    password: 'secreta1',
    passwordConfirm: 'secreta1',
  };

  it('acepta los campos opcionales vacíos', () => {
    expect(registerFormSchema.safeParse(valid).success).toBe(true);
  });

  it('exige que las contraseñas coincidan', () => {
    const result = registerFormSchema.safeParse({ ...valid, passwordConfirm: 'otra' });
    expect(result.success).toBe(false);
    if (!result.success) expect(collectFieldErrors(result.error)).toHaveProperty('passwordConfirm');
  });

  it('aplica el mínimo de 6 caracteres del backend', () => {
    const result = registerFormSchema.safeParse({
      ...valid,
      password: '123',
      passwordConfirm: '123',
    });
    expect(result.success).toBe(false);
  });

  it('aplica el mínimo de 2 caracteres al nombre de usuario', () => {
    expect(registerFormSchema.safeParse({ ...valid, userName: 'a' }).success).toBe(false);
  });
});
