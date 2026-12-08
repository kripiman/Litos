import { describe, expect, it } from 'vitest';
import { COMMENT_MAX, deletionRequestSchema, EMAIL_MAX } from './schema';

const valid = {
  email: 'usuario@correo.cl',
  reason: 'Ya no uso la app',
  comment: '',
  confirmed: true,
};

function firstMessage(input: unknown, field: string): string | undefined {
  const result = deletionRequestSchema.safeParse(input);
  if (result.success) return undefined;
  return result.error.issues.find((issue) => issue.path[0] === field)?.message;
}

describe('deletionRequestSchema', () => {
  it('acepta una solicitud completa', () => {
    expect(deletionRequestSchema.safeParse(valid).success).toBe(true);
  });

  it('acepta la solicitud sin motivo ni comentario', () => {
    const { reason: _reason, ...withoutReason } = valid;
    expect(deletionRequestSchema.safeParse(withoutReason).success).toBe(true);
  });

  it('normaliza el correo: quita espacios y lo pasa a minúsculas', () => {
    const parsed = deletionRequestSchema.parse({ ...valid, email: '  Usuario@Correo.CL ' });
    expect(parsed.email).toBe('usuario@correo.cl');
  });

  it('pide el correo cuando falta', () => {
    expect(firstMessage({ ...valid, email: '   ' }, 'email')).toBe(
      'Escribe el correo de tu cuenta.',
    );
  });

  it('rechaza un correo mal escrito', () => {
    expect(firstMessage({ ...valid, email: 'usuario@' }, 'email')).toBe(
      'Escribe un correo válido, por ejemplo tu@correo.cl.',
    );
  });

  it('rechaza un correo de más de 254 caracteres', () => {
    const email = `${'a'.repeat(EMAIL_MAX)}@correo.cl`;
    expect(firstMessage({ ...valid, email }, 'email')).toBe(
      'El correo puede tener hasta 254 caracteres.',
    );
  });

  it('rechaza un motivo fuera de la lista', () => {
    expect(firstMessage({ ...valid, reason: 'Porque sí' }, 'reason')).toBe(
      'Elige un motivo de la lista.',
    );
  });

  it('acepta un comentario de 500 caracteres y rechaza uno de 501', () => {
    expect(
      deletionRequestSchema.safeParse({ ...valid, comment: 'a'.repeat(COMMENT_MAX) }).success,
    ).toBe(true);
    expect(firstMessage({ ...valid, comment: 'a'.repeat(COMMENT_MAX + 1) }, 'comment')).toBe(
      'El comentario puede tener hasta 500 caracteres.',
    );
  });

  it('exige marcar la confirmación', () => {
    const message = 'Marca la casilla para confirmar que entiendes las consecuencias.';
    expect(firstMessage({ ...valid, confirmed: false }, 'confirmed')).toBe(message);
    expect(firstMessage({ ...valid, confirmed: undefined }, 'confirmed')).toBe(message);
  });
});
