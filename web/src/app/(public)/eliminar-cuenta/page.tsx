import type { Metadata } from 'next';
import { DeletionFlow } from '@/features/account-deletion/DeletionFlow';
import { DeletionInfo } from '@/features/account-deletion/DeletionInfo';
import { publicPageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

const title = 'Eliminar tu cuenta';
const description = `Solicita la eliminación de tu cuenta de ${site.name} sin instalar la app: qué se borra, qué se conserva y por qué.`;

export const metadata: Metadata = publicPageMetadata({
  title,
  description,
  path: '/eliminar-cuenta',
});

export default function DeleteAccountPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 lg:py-20">
      <header className="border-b border-line pb-8">
        <h1 className="font-serif text-3xl text-paper sm:text-4xl lg:text-5xl">
          Eliminar tu cuenta de {site.name}
        </h1>
        <p className="mt-4 max-w-[60ch] text-lg text-paper-muted">
          Antes de pedirlo, revisa qué datos se borran, cuáles se conservan y qué pierdes al
          eliminar la cuenta.
        </p>
      </header>

      <div className="mt-12">
        <DeletionInfo />
      </div>

      <section
        aria-labelledby="solicitud-title"
        className="mt-16 grid gap-8 border-t border-line pt-12 lg:grid-cols-[1fr_1.6fr] lg:gap-12"
      >
        <div>
          <h2 id="solicitud-title" className="font-serif text-2xl text-paper sm:text-3xl">
            Solicitar la eliminación
          </h2>
          <p className="mt-4 text-paper-muted">
            Son tres pasos: lees las consecuencias, completas el formulario y recibes un número de
            referencia.
          </p>
          <p className="mt-4 text-sm text-paper-muted">
            ¿Tienes la app a mano? La opción Eliminar mi cuenta está en Perfil.
          </p>
        </div>
        <div className="min-w-0">
          <DeletionFlow />
        </div>
      </section>
    </main>
  );
}
