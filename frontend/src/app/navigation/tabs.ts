import type { IconName } from '@/shared/ui/Icon';
import type { MainTabParamList } from './types';

interface TabConfig {
  /** Etiqueta de la pestaña. */
  title: string;
  /** Título del encabezado; también nombra el botón "atrás" de lo que se abre desde ella. */
  headerTitle: string;
  icon: IconName;
}

/** Pestañas de la app. La de administración solo existe para el rol `admin`. */
export const TAB_CONFIG = {
  Catalog: { title: 'Catálogo', headerTitle: 'Catálogo', icon: 'book-open-page-variant-outline' },
  Recognize: { title: 'Reconocer', headerTitle: 'Reconocer una roca', icon: 'camera-iris' },
  Progress: { title: 'Progreso', headerTitle: 'Mi progreso', icon: 'terrain' },
  Profile: { title: 'Perfil', headerTitle: 'Perfil', icon: 'account-circle-outline' },
  Admin: { title: 'Admin', headerTitle: 'Administración', icon: 'shield-account-outline' },
} as const satisfies Record<keyof MainTabParamList, TabConfig>;

function isTabName(name: string | undefined): name is keyof MainTabParamList {
  return name !== undefined && name in TAB_CONFIG;
}

/** Título de la pestaña activa, para nombrar la ruta `Tabs` en vez de su nombre interno. */
export function tabTitle(name: string | undefined): string {
  return TAB_CONFIG[isTabName(name) ? name : 'Catalog'].headerTitle;
}
