import { GUEST_RECOGNITIONS } from '@/features/landing/content';
import { site } from '@/lib/site';

export const LOW_CONFIDENCE_PERCENT = 40;

export type HelpTopic = {
  title: string;
  description: string;
  href: string;
};

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: 'Reconocimiento',
    description: 'Confianza baja, resultados equivocados, cámara y lector de pantalla.',
    href: '#ayuda-reconocimiento',
  },
  {
    title: 'Cuenta y sesión',
    description: 'Límite de invitado, contraseña olvidada y sesiones que se cierran.',
    href: '#ayuda-cuenta',
  },
  {
    title: 'Eliminar cuenta',
    description: 'Qué datos se borran, cuáles se conservan y cómo pedirlo.',
    href: '/eliminar-cuenta',
  },
  {
    title: 'Privacidad',
    description: `Qué datos recopila ${site.name}, para qué los usa y cuánto tiempo los guarda.`,
    href: '/privacidad',
  },
];

export type FaqEntry = { question: string; answer: string };

export type FaqGroup = { id: string; title: string; entries: FaqEntry[] };

export const SUPPORT_FAQ: FaqGroup[] = [
  {
    id: 'ayuda-reconocimiento',
    title: 'Reconocimiento',
    entries: [
      {
        question: 'El resultado dice «Confianza baja». ¿Qué hago?',
        answer: `El aviso aparece cuando la confianza es menor a ${LOW_CONFIDENCE_PERCENT} %. Vuelve a tomar la foto un poco más cerca, con la roca ocupando la mayor parte de la imagen, y compara el resultado con la ficha antes de darlo por bueno.`,
      },
      {
        question: '¿Cómo aviso que la app se equivocó de roca?',
        answer:
          'En la pantalla del resultado toca Evaluar este resultado y elige Incorrecto. Si sabes qué roca es, puedes sugerirla. Para evaluar necesitas una cuenta.',
      },
      {
        question: 'Negué el permiso de la cámara. ¿Cómo lo activo?',
        answer:
          'La app muestra el aviso Sin permiso para usar la cámara con el botón Abrir ajustes. Activa ahí el permiso de cámara para Litos y vuelve a la app. Mientras tanto puedes elegir una foto de tu galería, si diste permiso para abrir tus fotos.',
      },
      {
        question: 'Uso TalkBack o VoiceOver y una pantalla no se anuncia bien',
        answer:
          'Cuéntanos con el formulario de esta página en qué pantalla ocurre, qué lector de pantalla usas y el modelo y la versión del sistema de tu teléfono. Con eso podemos reproducir el problema.',
      },
    ],
  },
  {
    id: 'ayuda-cuenta',
    title: 'Cuenta y sesión',
    entries: [
      {
        question: `Usé los ${GUEST_RECOGNITIONS} reconocimientos de invitado. ¿Y ahora?`,
        answer:
          'Crea una cuenta desde la app para seguir reconociendo sin límite. Los reconocimientos, la colección y los logros de tu sesión de invitado pasan a la cuenta.',
      },
      {
        question: 'Olvidé mi contraseña',
        answer: `La app todavía no tiene una opción para restablecerla. Escríbenos a ${site.contactEmail} desde el correo de tu cuenta. Nunca te pediremos tu contraseña.`,
      },
      {
        question: 'La app me pide iniciar sesión otra vez',
        answer:
          'Pasa cuando cierras sesión o cuando la sesión deja de ser válida. Entra con tu correo y contraseña: tu colección sigue guardada en la cuenta. Una sesión de invitado que venció no se puede recuperar.',
      },
    ],
  },
];
