import { GUEST_RECOGNITIONS } from '@/features/landing/content';
import { site } from '@/lib/site';
import { LAST_UPDATED, type LegalSection } from './types';

export const privacySections: LegalSection[] = [
  {
    id: 'responsable',
    title: 'Identificación del responsable',
    blocks: [
      {
        kind: 'p',
        content: [
          `El responsable del tratamiento de los datos es ${site.owner}. ${site.name} es un proyecto académico de la asignatura Desarrollo de Soluciones Móviles en la Universidad Católica del Norte, Chile.`,
        ],
      },
      {
        kind: 'p',
        content: [
          'Para consultas relacionadas con privacidad, escribe a ',
          { label: site.privacyEmail, href: `mailto:${site.privacyEmail}` },
          '.',
        ],
      },
    ],
  },
  {
    id: 'informacion',
    title: 'Información que recopilamos',
    blocks: [
      {
        kind: 'p',
        content: [`Al usar ${site.name}, recopilamos los siguientes datos:`],
      },
      {
        kind: 'ul',
        items: [
          [
            'Cuenta: correo electrónico, nombre de usuario, teléfono (opcional), nombre visible, foto de perfil (opcional) y contraseña. La contraseña se guarda solo como hash bcrypt, nunca en texto legible.',
          ],
          [
            `Modo invitado: puedes usar la aplicación sin cuenta, con un límite de ${GUEST_RECOGNITIONS} reconocimientos. La sesión de invitado vence sola, pero sus reconocimientos y fotografías quedan guardados en el servidor; si creas una cuenta, pasan a ella.`,
          ],
          [
            `Fotografías: las fotografías que tomas o eliges desde tu dispositivo se suben al servidor de ${site.name} para analizarlas y se guardan junto con el reconocimiento en tu historial.`,
          ],
          [
            'Actividad y uso: colección de rocas descubiertas, logros y puntos de experiencia, tus evaluaciones de los resultados (correcto o incorrecto, con comentario opcional) y eventos de uso (por ejemplo, cada reconocimiento realizado) para estadísticas.',
          ],
        ],
      },
    ],
  },
  {
    id: 'uso',
    title: 'Para qué usamos los datos',
    blocks: [
      {
        kind: 'p',
        content: ['Usamos la información recopilada para:'],
      },
      {
        kind: 'ul',
        items: [
          ['Crear tu cuenta y mantener tu sesión iniciada en el teléfono.'],
          ['Identificar rocas a partir de las fotografías que subes.'],
          ['Mostrar tu historial de reconocimientos y tu colección de rocas descubiertas.'],
          ['Registrar tu progreso con logros y puntos de experiencia.'],
          ['Guardar tus evaluaciones de cada resultado, con su comentario si lo escribes.'],
          ['Calcular estadísticas de uso del catálogo a partir de los eventos registrados.'],
        ],
      },
    ],
  },
  {
    id: 'servicios-externos',
    title: 'Servicios externos',
    blocks: [
      {
        kind: 'p',
        content: [
          'Para identificar una roca, el servidor envía la fotografía a GeoDex, una API externa de reconocimiento de rocas. Luego, OpenAI recibe únicamente texto (la lista de rocas candidatas y sus características visuales), nunca la fotografía, para elegir y explicar la roca más probable.',
        ],
      },
      {
        kind: 'p',
        content: [
          'Este sitio web está alojado en Vercel y no utiliza cookies de analítica. El panel de administración de esta demostración guarda el catálogo de rocas solo en el almacenamiento local (localStorage) del navegador de quien lo usa.',
        ],
      },
    ],
  },
  {
    id: 'almacenamiento',
    title: 'Almacenamiento y protección',
    blocks: [
      {
        kind: 'p',
        content: [
          'En tu teléfono, la aplicación guarda el token de sesión en el almacenamiento seguro del sistema (Keychain en iOS y Keystore en Android, mediante SecureStore). Al cerrar sesión, el token se borra del teléfono; deja de ser válido en el servidor cuando vence o cuando eliminas la cuenta.',
        ],
      },
      {
        kind: 'p',
        content: [
          'La base de datos es SQLite y está alojada en el servidor del proyecto. Los datos viajan entre la aplicación y el servidor cifrados mediante HTTPS.',
        ],
      },
    ],
  },
  {
    id: 'conservacion',
    title: 'Cuánto tiempo guardamos los datos',
    blocks: [
      {
        kind: 'p',
        content: [
          'Conservamos los datos de tu cuenta, tus fotografías y tu historial mientras la cuenta esté activa. Los datos de una sesión de invitado no se borran automáticamente cuando la sesión vence: si quieres que se eliminen, escríbenos indicando la fecha aproximada en que usaste la app.',
        ],
      },
      {
        kind: 'p',
        content: [
          'Cuando se elimina una cuenta, los datos personales se borran y el resto de la información queda asociada a una cuenta eliminada que ya no te identifica, como se explica en la sección «Cómo eliminar tu información».',
        ],
      },
    ],
  },
  {
    id: 'eliminacion',
    title: 'Cómo eliminar tu información',
    blocks: [
      {
        kind: 'p',
        content: [
          'Puedes eliminar tu cuenta desde la aplicación, en tu perfil, con la opción «Eliminar mi cuenta». En este sitio también está la ',
          { label: 'página de eliminación de cuenta', href: '/eliminar-cuenta' },
          ', que explica el proceso.',
        ],
      },
      {
        kind: 'p',
        content: [
          'Al eliminar la cuenta se borran de inmediato el correo electrónico, el nombre de usuario, el teléfono, el nombre visible, la foto de perfil y el hash de la contraseña, y la sesión queda invalidada. El registro de la cuenta se mantiene marcado como eliminado.',
        ],
      },
      {
        kind: 'p',
        content: [
          'Los reconocimientos, las fotografías de rocas, las evaluaciones, la colección, los logros y las estadísticas de uso se conservan asociados a esa cuenta eliminada, que ya no tiene nombre, correo ni teléfono. Así las estadísticas del catálogo siguen siendo consistentes. Estos datos están seudonimizados: no te nombran, pero siguen unidos al mismo identificador interno.',
        ],
      },
      {
        kind: 'p',
        content: [
          'En esta versión académica, el formulario de esa página es una simulación: no envía la solicitud ni borra datos del servidor. La eliminación real se hace desde la aplicación. Si no tienes acceso a ella, escribe a ',
          { label: site.privacyEmail, href: `mailto:${site.privacyEmail}` },
          '.',
        ],
      },
    ],
  },
  {
    id: 'derechos',
    title: 'Tus derechos',
    blocks: [
      {
        kind: 'p',
        content: [
          'Puedes solicitar el acceso a tus datos personales, su rectificación, su eliminación y oponerte a su tratamiento. En Chile, el tratamiento de datos personales está regulado por la Ley 19.628 sobre protección de la vida privada, modificada por la Ley 21.719, que además reconoce el derecho a la portabilidad de tus datos.',
        ],
      },
      {
        kind: 'p',
        content: [
          'Para enviar una solicitud, escribe a ',
          { label: site.privacyEmail, href: `mailto:${site.privacyEmail}` },
          '.',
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
          `Si tienes consultas sobre esta política o sobre tus datos en ${site.name}, escribe a `,
          { label: site.privacyEmail, href: `mailto:${site.privacyEmail}` },
          '.',
        ],
      },
    ],
  },
  {
    id: 'actualizacion',
    title: 'Fecha de última actualización',
    blocks: [
      {
        kind: 'p',
        content: [
          `Esta política se actualizó por última vez el ${LAST_UPDATED}. Si cambia, publicaremos la nueva versión en esta página con su fecha.`,
        ],
      },
    ],
  },
];
