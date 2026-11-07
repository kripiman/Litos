import { z } from 'zod';
import { displayNameField, userNameField } from '@/shared/model/user';

// Las reglas replican las del backend para avisar antes de enviar.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const email = z
  .string()
  .trim()
  .min(1, 'Escribe tu correo.')
  .max(254, 'El correo no puede superar los 254 caracteres.')
  .regex(EMAIL_PATTERN, 'Revisa el correo: debe tener el formato nombre@dominio.cl.');

export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, 'Escribe tu contraseña.'),
});

export const registerFormSchema = z
  .object({
    displayName: displayNameField,
    userName: userNameField,
    email,
    password: z
      .string()
      .min(6, 'La contraseña debe tener al menos 6 caracteres.')
      .max(72, 'La contraseña puede tener hasta 72 caracteres.'),
    passwordConfirm: z.string(),
  })
  .refine((form) => form.password === form.passwordConfirm, {
    path: ['passwordConfirm'],
    message: 'Las contraseñas no coinciden.',
  });

export type LoginForm = z.input<typeof loginFormSchema>;
export type RegisterForm = z.input<typeof registerFormSchema>;
export type RegisterFormField = keyof RegisterForm;
export type LoginFormField = keyof LoginForm;
