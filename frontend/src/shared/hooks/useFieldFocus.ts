import { useCallback, useRef } from 'react';
import type { TextInputInstance } from 'react-native';
import { announce, focusElement } from '@/shared/a11y/announce';
import type { FieldErrors } from '@/shared/lib/formErrors';

type InputRef = (node: TextInputInstance | null) => void;

export interface FieldFocus<Field extends string> {
  /** Ref para el `TextField` de un campo. */
  refFor: (field: Field) => InputRef;
  focusField: (field: Field) => void;
  /** Enfoca el primer campo con error; si no es un campo de texto, lee su mensaje. */
  focusFirstError: (errors: FieldErrors<Field>) => void;
}

/**
 * Tras un envío con errores, el foco va al primer campo marcado en el orden de la pantalla. Así el
 * lector de pantalla lee su nombre junto con el error, en vez de un aviso genérico.
 */
export function useFieldFocus<Field extends string>(order: readonly Field[]): FieldFocus<Field> {
  const inputs = useRef(new Map<Field, TextInputInstance>());
  const refs = useRef(new Map<Field, InputRef>());

  const refFor = useCallback((field: Field): InputRef => {
    let ref = refs.current.get(field);
    if (!ref) {
      ref = (node) => {
        if (node) inputs.current.set(field, node);
        else inputs.current.delete(field);
      };
      refs.current.set(field, ref);
    }
    return ref;
  }, []);

  const focusField = useCallback((field: Field): void => {
    inputs.current.get(field)?.focus();
  }, []);

  const focusFirstError = useCallback(
    (errors: FieldErrors<Field>): void => {
      const field = order.find((name) => errors[name]);
      const input = field === undefined ? undefined : inputs.current.get(field);
      if (input) {
        input.focus();
        focusElement(input);
        return;
      }
      const message =
        (field === undefined ? undefined : errors[field]) ??
        Object.values(errors).find((value): value is string => typeof value === 'string');
      if (message) announce(message);
    },
    [order],
  );

  return { refFor, focusField, focusFirstError };
}
