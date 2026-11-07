import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps, ReactElement } from 'react';
import { palette } from '@/shared/theme/tokens';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

/** Ícono decorativo: siempre acompaña a un texto, por eso se oculta a los lectores de pantalla. */
export function Icon({ name, size = 20, color = palette.text }: IconProps): ReactElement {
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={color}
      accessible={false}
      importantForAccessibility="no"
      aria-hidden
    />
  );
}
