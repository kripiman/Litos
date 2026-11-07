import type { ReactElement } from 'react';
import { Linking } from 'react-native';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import type { ImageSource, PickProblem } from './useImageSelection';

const PERMISSION_HELP =
  'Litos necesita ese permiso para obtener la foto. Puedes darlo en los ajustes del teléfono.';

const TEXT = {
  denied: {
    camera: { title: 'Sin permiso para usar la cámara', message: PERMISSION_HELP },
    library: { title: 'Sin permiso para abrir tus fotos', message: PERMISSION_HELP },
  },
  failed: {
    camera: {
      title: 'No pudimos abrir la cámara',
      message: 'Intenta de nuevo. Si sigue fallando, elige la foto desde la galería.',
    },
    library: { title: 'No pudimos abrir tus fotos', message: 'Intenta de nuevo.' },
  },
} as const satisfies Record<
  PickProblem['kind'],
  Record<ImageSource, { title: string; message: string }>
>;

/** Explica por qué no se obtuvo la foto. Con el permiso negado, lleva a los ajustes. */
export function PickProblemBanner({ problem }: { problem: PickProblem }): ReactElement {
  const { title, message } = TEXT[problem.kind][problem.source];
  return (
    <Banner tone="danger" title={title} message={message}>
      {problem.kind === 'denied' ? (
        <Button
          label="Abrir ajustes"
          variant="secondary"
          onPress={() => void Linking.openSettings()}
        />
      ) : null}
    </Banner>
  );
}
