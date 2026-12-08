import { describe, expect, it } from 'vitest';
import { supportRequestSchema } from './schema';

const valid = {
  name: 'Camila',
  email: 'camila@correo.cl',
  subject: 'Problema con la cámara',
  message: 'La app no abre la cámara después de dar el permiso en los ajustes.',
};

function firstMessage(input: unknown, field: string): string | undefined {
  const result = supportRequestSchema.safeParse(input);
  if (result.success) return undefined;
  return result.error.issues.find((issue) => issue.path[0] === field)?.message;
}

describe('supportRequestSchema', () => {
  it('acepta una consulta completa', () => {
    expect(supportRequestSchema.safeParse(valid).success).toBe(true);
  });

  it('normaliza el correo y quita espacios de los textos', () => {
    const parsed = supportRequestSchema.parse({
      ...valid,
      name: '  Camila ',
      email: ' Camila@Correo.CL ',
    });
    expect(parsed.name).toBe('Camila');
    expect(parsed.email).toBe('camila@correo.cl');
  });

  it.each([
    ['name', 'Escribe tu nombre.'],
    ['email', 'Escribe tu correo.'],
    ['subject', 'Escribe el asunto.'],
    ['message', 'Describe tu consulta.'],
  ])('pide %s cuando falta', (field, message) => {
    expect(firstMessage({ ...valid, [field]: '  ' }, field)).toBe(message);
  });

  it('rechaza un correo mal escrito', () => {
    expect(firstMessage({ ...valid, email: 'camila.correo.cl' }, 'email')).toBe(
      'Escribe un correo válido, por ejemplo tu@correo.cl.',
    );
  });

  it.each([
    ['name', 'C', 'El nombre debe tener al menos 2 caracteres.'],
    ['name', 'C'.repeat(81), 'El nombre puede tener hasta 80 caracteres.'],
    ['subject', 'App', 'El asunto debe tener al menos 4 caracteres.'],
    ['subject', 'a'.repeat(121), 'El asunto puede tener hasta 120 caracteres.'],
    ['message', 'Muy corto', 'La descripción debe tener al menos 20 caracteres.'],
    ['message', 'a'.repeat(2001), 'La descripción puede tener hasta 2000 caracteres.'],
    ['email', `${'a'.repeat(250)}@correo.cl`, 'El correo puede tener hasta 254 caracteres.'],
  ])('respeta el límite de %s', (field, value, message) => {
    expect(firstMessage({ ...valid, [field]: value }, field)).toBe(message);
  });

  it('acepta los valores justo en los límites', () => {
    const result = supportRequestSchema.safeParse({
      name: 'Al',
      email: valid.email,
      subject: 'a'.repeat(120),
      message: 'a'.repeat(2000),
    });
    expect(result.success).toBe(true);
  });
});
