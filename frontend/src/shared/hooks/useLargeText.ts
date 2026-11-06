import { useWindowDimensions } from 'react-native';

/** Texto del sistema al 130 % o más: las grillas pasan a una columna y no se recortan líneas. */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= 1.3;
}
