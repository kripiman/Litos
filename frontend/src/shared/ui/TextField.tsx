import { type ReactElement, type Ref, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from 'react-native';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { MIN_TOUCH, palette, radius, space, typeScale } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { Icon } from './Icon';

interface TextFieldProps
  extends Omit<TextInputProps, 'style' | 'placeholderTextColor' | 'secureTextEntry'> {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string | null | undefined;
  hint?: string | undefined;
  /** Campo de contraseña con botón para mostrarla u ocultarla. */
  secret?: boolean;
  /** Muestra un contador `n / max` cuando se define `maxLength`. */
  showCounter?: boolean;
  ref?: Ref<TextInputInstance>;
}

/**
 * Sin mayúscula automática ni autocorrector: en Android el teclado puede cambiar la primera letra
 * o una palabra de la contraseña, sobre todo al mostrarla, y luego no coincide al iniciar sesión.
 */
const SECRET_INPUT = {
  autoCapitalize: 'none',
  autoCorrect: false,
  spellCheck: false,
} as const satisfies Partial<TextInputProps>;

export function TextField({
  label,
  value,
  onChangeText,
  error,
  hint,
  secret = false,
  showCounter = false,
  maxLength,
  multiline,
  ref,
  ...inputProps
}: TextFieldProps): ReactElement {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const hasError = Boolean(error);

  // El campo lleva su nombre, su error y su ayuda; los textos visibles se ocultan al lector para que
  // no se lean dos veces.
  return (
    <View style={styles.wrapper}>
      <AppText variant="small" tone="text" {...HIDDEN_FROM_READER}>
        {label}
      </AppText>
      <View
        style={[
          styles.field,
          multiline && styles.multiline,
          focused && styles.focused,
          hasError && styles.invalid,
        ]}
      >
        <TextInput
          {...(secret ? SECRET_INPUT : {})}
          {...inputProps}
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          maxLength={maxLength}
          multiline={multiline}
          secureTextEntry={secret && !revealed}
          placeholderTextColor={palette.textMuted}
          selectionColor={palette.amber}
          cursorColor={palette.amber}
          onFocus={(event) => {
            setFocused(true);
            inputProps.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            inputProps.onBlur?.(event);
          }}
          accessibilityLabel={hasError ? `${label}. Error: ${error}` : label}
          accessibilityHint={hint}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
        {secret ? (
          <Pressable
            onPress={() => setRevealed((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            hitSlop={8}
            style={styles.reveal}
          >
            <Icon name={revealed ? 'eye-off-outline' : 'eye-outline'} color={palette.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {hint && !hasError ? (
        <AppText variant="caption" tone="textMuted" {...HIDDEN_FROM_READER}>
          {hint}
        </AppText>
      ) : null}
      {hasError ? (
        <View style={styles.errorRow} {...HIDDEN_FROM_READER}>
          <Icon name="alert-circle-outline" size={16} color={palette.danger} />
          <AppText variant="caption" tone="danger" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
      {showCounter && maxLength ? (
        <AppText variant="caption" tone="textMuted" style={styles.counter}>
          {`${value.length} / ${maxLength}`}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: space.xxs + 2 },
  field: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: palette.controlBorder,
    borderRadius: radius.sm,
    backgroundColor: palette.vitrine,
  },
  multiline: { alignItems: 'flex-start', minHeight: 112 },
  focused: { borderColor: palette.amber, borderWidth: 2 },
  invalid: { borderColor: palette.danger },
  input: {
    flex: 1,
    ...typeScale.body,
    color: palette.text,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  inputMultiline: { minHeight: 108, textAlignVertical: 'top' },
  reveal: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: { flexDirection: 'row', gap: space.xxs, alignItems: 'flex-start' },
  errorText: { flex: 1 },
  counter: { alignSelf: 'flex-end' },
});
