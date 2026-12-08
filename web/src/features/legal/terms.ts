import { GUEST_RECOGNITIONS } from '@/features/landing/content';
import { site } from '@/lib/site';
import { LAST_UPDATED, type LegalSection } from './types';

export const termsSections: LegalSection[] = [
  {
    id: 'aceptacion',
    title: 'Aceptación y uso del servicio',
    blocks: [
      {
        kind: 'p',
        content: [
          `Al usar ${site.name} (la aplicación móvil o este sitio web), aceptas estos términos y condiciones. ${site.name} es un proyecto académico de la asignatura Desarrollo de Soluciones Móviles, Universidad Católica del Norte, que reconoce rocas a partir de una fotografía. Si no estás de acuerdo con estos términos, no uses el servicio.`,
        ],
      },
    ],
  },
  {
    id: 'cuentas',
    title: 'Cuentas y modo invitado',
    blocks: [
      {
        kind: 'p',
        content: [
          `Puedes crear una cuenta o usar el modo invitado, que permite hasta ${GUEST_RECOGNITIONS} reconocimientos sin cuenta. Si creas una cuenta, debes ingresar datos veraces y cuidar tu contraseña: eres responsable de lo que se haga con tu sesión.`,
        ],
      },
    ],
  },
  {
    id: 'responsabilidades',
    title: 'Responsabilidades de quien usa la app',
    blocks: [
      {
        kind: 'p',
        content: [
          'Al fotografiar rocas en terreno, cuida tu seguridad: no traspases propiedad ajena sin permiso, no escales afloramientos peligrosos ni laderas inestables y no te expongas a riesgos para tomar una fotografía.',
        ],
      },
      {
        kind: 'p',
        content: [
          `${site.name} no reemplaza a un geólogo ni a una evaluación profesional en terreno. Cada resultado es una estimación acompañada de un porcentaje de confianza. Si un resultado es importante para ti, confírmalo con una persona especialista.`,
        ],
      },
    ],
  },
  {
    id: 'usos-prohibidos',
    title: 'Usos prohibidos',
    blocks: [
      {
        kind: 'p',
        content: [`Al usar ${site.name}, no puedes:`],
      },
      {
        kind: 'ul',
        items: [
          ['Subir fotografías de personas o contenido ilegal.'],
          ['Extraer datos del servicio o del catálogo de forma automatizada (scraping).'],
          ['Atacar el servicio o intentar interrumpirlo, sobrecargarlo o vulnerarlo.'],
          ['Suplantar la identidad de otra persona o entidad.'],
        ],
      },
    ],
  },
  {
    id: 'propiedad-intelectual',
    title: 'Propiedad intelectual',
    blocks: [
      {
        kind: 'p',
        content: [
          `El código de la aplicación y de este sitio web es obra de ${site.owner}. Los textos del catálogo de rocas forman parte del proyecto ${site.name}.`,
        ],
      },
      {
        kind: 'p',
        content: [
          'Las fotografías de rocas son de James St. John y se usan bajo la licencia CC BY 2.0. El detalle de cada imagen está en los ',
          { label: 'créditos de las fotografías', href: '#creditos' },
          '.',
        ],
      },
      {
        kind: 'p',
        content: [
          'Algunos componentes de interfaz provienen de ',
          { label: 'React Bits', href: 'https://reactbits.dev' },
          ' y ',
          { label: 'Skiper UI', href: 'https://skiper-ui.com' },
          ' y se usan con la atribución que piden sus autores.',
        ],
      },
    ],
  },
  {
    id: 'eliminacion-cuentas',
    title: 'Eliminación de cuentas',
    blocks: [
      {
        kind: 'p',
        content: [
          'Puedes solicitar la eliminación de tu cuenta desde ',
          { label: 'la página de eliminación de cuenta', href: '/eliminar-cuenta' },
          '. En esta versión académica esa página solo simula la solicitud; la eliminación real se hace en la app, desde Perfil, con la opción «Eliminar mi cuenta». Al eliminarla se borran de inmediato tu correo, nombre de usuario, teléfono, nombre visible, foto de perfil y contraseña, y tu sesión se cierra. Los reconocimientos, las fotografías de rocas, las evaluaciones, la colección, los logros y las estadísticas quedan asociados a la cuenta eliminada, que ya no te identifica.',
        ],
      },
      {
        kind: 'p',
        content: [
          'Consulta los detalles en la ',
          {
            label: 'sección «Cómo eliminar tu información» de la política de privacidad',
            href: '/privacidad#eliminacion',
          },
          '.',
        ],
      },
    ],
  },
  {
    id: 'limitacion',
    title: 'Limitación de responsabilidad',
    blocks: [
      {
        kind: 'p',
        content: [
          `La identificación automática puede equivocarse. No uses los resultados para tomar decisiones comerciales, mineras ni de seguridad. ${site.name} es un proyecto académico y se ofrece tal como está, sin garantías de ningún tipo.`,
        ],
      },
    ],
  },
  {
    id: 'modificaciones',
    title: 'Modificaciones',
    blocks: [
      {
        kind: 'p',
        content: [
          `El servicio y estos términos pueden cambiar. Cada nueva versión se publicará en esta página con su fecha. La versión vigente es del ${LAST_UPDATED}.`,
        ],
      },
    ],
  },
  {
    id: 'contacto',
    title: 'Contacto',
    blocks: [
      {
        kind: 'p',
        content: [
          `Para consultas sobre estos términos o sobre ${site.name}, escribe a `,
          { label: site.contactEmail, href: `mailto:${site.contactEmail}` },
          '.',
        ],
      },
    ],
  },
];
