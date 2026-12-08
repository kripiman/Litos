import { site } from '@/lib/site';

const DELETED_DATA = [
  'Correo electrónico',
  'Nombre de usuario',
  'Teléfono',
  'Nombre visible',
  'Foto de perfil',
  'Hash de la contraseña',
];

const RETAINED_DATA = [
  'Los reconocimientos que hiciste',
  'Las fotografías de rocas que enviaste',
  'Las evaluaciones de resultados',
  'Tu colección, tus logros y tus preferencias',
  'Las estadísticas de uso',
];

const HEADING = 'font-serif text-2xl text-paper sm:text-3xl';
const BODY = 'max-w-[68ch] space-y-4 leading-relaxed text-paper-muted';
const LIST = 'mt-4 space-y-2 border-t border-line pt-4 text-paper';

export function DeletionInfo() {
  return (
    <div className="grid gap-14">
      <section aria-labelledby="app-title" className="space-y-4">
        <h2 id="app-title" className={HEADING}>
          La app
        </h2>
        <div className={BODY}>
          <p>
            {site.name} es una app móvil para reconocer rocas a partir de una fotografía, leer su
            ficha y guardar cada hallazgo en una colección personal. La desarrolla {site.owner} como
            proyecto académico. Esta página sirve para pedir la eliminación de una cuenta de{' '}
            {site.name} sin tener la app instalada.
          </p>
          <p>
            Si usaste {site.name} como invitado no tienes una cuenta que eliminar: la sesión de
            invitado vence sola.
          </p>
        </div>
      </section>

      <section aria-labelledby="procedimiento-title" className="space-y-4">
        <h2 id="procedimiento-title" className={HEADING}>
          Cómo se elimina una cuenta
        </h2>
        <ol className="max-w-[68ch] list-decimal space-y-3 pl-5 leading-relaxed text-paper-muted marker:text-paper">
          <li>
            <span className="text-paper">Desde la app.</span> Abre Perfil, toca Eliminar mi cuenta y
            confirma con Eliminar cuenta.
          </li>
          <li>
            <span className="text-paper">Desde este sitio.</span> Lee las consecuencias, escribe el
            correo con el que creaste la cuenta y envía la solicitud con el formulario de más abajo.
            Al final verás un número de referencia.
          </li>
          <li>
            Al procesarse la eliminación se borran tus datos personales y tu sesión deja de ser
            válida.
          </li>
        </ol>
      </section>

      <div className="grid gap-10 md:grid-cols-2">
        <section
          aria-labelledby="se-eliminan-title"
          className="rounded-2xl border border-line bg-vitrine p-6"
        >
          <h2 id="se-eliminan-title" className="font-serif text-xl text-paper sm:text-2xl">
            Datos que se eliminan
          </h2>
          <p className="mt-3 text-paper-muted">
            Se borran de forma permanente los datos que te identifican:
          </p>
          <ul className={LIST}>
            {DELETED_DATA.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="se-conservan-title"
          className="rounded-2xl border border-line bg-vitrine p-6"
        >
          <h2 id="se-conservan-title" className="font-serif text-xl text-paper sm:text-2xl">
            Datos que se conservan y por qué
          </h2>
          <p className="mt-3 text-paper-muted">
            Quedan asociados a la cuenta eliminada, que ya no tiene tu nombre, correo ni teléfono,
            para que las estadísticas del catálogo sigan siendo consistentes:
          </p>
          <ul className={LIST}>
            {RETAINED_DATA.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-paper-muted">
            La cuenta queda marcada como eliminada, sin correo, nombre ni contraseña.
          </p>
        </section>
      </div>
    </div>
  );
}
