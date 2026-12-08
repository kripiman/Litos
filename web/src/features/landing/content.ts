import { CLASSIFICATION_LABELS, CLASSIFICATIONS } from '@/features/catalog/rock';
import { seedRocks } from '@/features/catalog/seed';

export const NAV_ITEMS = [
  { label: 'Funciones', href: '/#funciones' },
  { label: 'La app', href: '/#capturas' },
  { label: 'Preguntas', href: '/#preguntas' },
  { label: 'Soporte', href: '/soporte' },
];

export const catalogFigures = {
  total: seedRocks.length,
  byClassification: CLASSIFICATIONS.map((classification) => ({
    classification,
    label: CLASSIFICATION_LABELS[classification],
    count: seedRocks.filter((rock) => rock.classification === classification).length,
  })),
};

/** Las piezas que se exhiben en la landing: una por familia y algunas reconocibles. */
const SHOWCASE_IDS = [
  'obsidiana',
  'granito',
  'travertino',
  'arenisca',
  'marmol',
  'gneis',
  'piedra-pomez',
  'serpentinita',
];

export const showcaseRocks = SHOWCASE_IDS.map((id) => {
  const rock = seedRocks.find((candidate) => candidate.id === id);
  if (!rock) throw new Error(`La roca ${id} de la vitrina no está en el catálogo.`);
  return rock;
});

export const SCREENS = [
  {
    src: '/screens/bienvenida.webp',
    alt: 'Pantalla de bienvenida de Litos con las opciones de probar sin cuenta, crear cuenta e iniciar sesión',
  },
  {
    src: '/screens/catalogo.webp',
    alt: 'Catálogo de Litos con buscador, filtros por categoría y tipo, y fichas de arenisca y basalto',
  },
  {
    src: '/screens/ficha-roca.webp',
    alt: 'Ficha del cuarzo con su fotografía, nombre científico y características',
  },
  {
    src: '/screens/resultado.webp',
    alt: 'Resultado de un reconocimiento: cuarzo identificado con 94 % de confianza',
  },
  {
    src: '/screens/coleccion.webp',
    alt: 'Colección personal con la primera especie descubierta y las rocas que faltan',
  },
  {
    src: '/screens/logros.webp',
    alt: 'Lista de logros con el primer descubrimiento obtenido y los siguientes por desbloquear',
  },
].map((screen) => ({ ...screen, width: 390, height: 844 }));

export const GUEST_RECOGNITIONS = 10;

export const FAQ = [
  {
    question: '¿Necesito crear una cuenta para usar Litos?',
    answer: `No. Puedes entrar como invitado y hacer ${GUEST_RECOGNITIONS} reconocimientos. Tu avance dura mientras la sesión siga activa; si creas una cuenta, la colección y los logros quedan guardados.`,
  },
  {
    question: '¿Qué tan confiable es el reconocimiento?',
    answer:
      'Cada resultado muestra el porcentaje de confianza. Cuando es bajo, la app lo advierte y te sugiere revisar la ficha antes de darlo por bueno. Después puedes marcar si acertó, y esa evaluación nos sirve para revisar el catálogo.',
  },
  {
    question: '¿Qué rocas puede identificar?',
    answer:
      'Rocas ígneas, sedimentarias y metamórficas, y minerales comunes como el cuarzo. Reconoce solo las especies de su catálogo, cada una con una ficha que explica cómo se formó y cómo distinguirla. El catálogo crece con nuevas fichas.',
  },
  {
    question: '¿Qué pasa con las fotos que subo?',
    answer:
      'La foto se envía a nuestro servidor para analizarla y queda guardada junto al reconocimiento en tu historial. No la publicamos ni la compartimos con otras personas. Si eliminas tu cuenta, borramos tus datos personales y los reconocimientos quedan asociados a una cuenta eliminada, sin nombre, correo ni teléfono.',
  },
  {
    question: '¿Puedo usar Litos con lector de pantalla?',
    answer:
      'Sí. La app funciona con TalkBack y VoiceOver: anuncia el avance de cada análisis, lleva el foco al primer campo con error y respeta el tamaño de letra y la orientación de tu teléfono.',
  },
  {
    question: '¿Cuándo llega a Google Play y App Store?',
    answer:
      'Litos todavía no está publicado en las tiendas. Los botones de descarga de esta página son de demostración y avisan que la app aún no está disponible.',
  },
];
