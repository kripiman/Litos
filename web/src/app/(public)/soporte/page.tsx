import type { Metadata } from 'next';
import { ContactCard } from '@/features/support/ContactCard';
import { HelpTopics } from '@/features/support/HelpTopics';
import { SupportFaq } from '@/features/support/SupportFaq';
import { SupportForm } from '@/features/support/SupportForm';
import { publicPageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

const title = 'Soporte';
const description = `Contacto, preguntas frecuentes y formulario de ayuda para quienes usan ${site.name}.`;

export const metadata: Metadata = publicPageMetadata({ title, description, path: '/soporte' });

const SECTION_HEADING = 'font-serif text-2xl text-paper sm:text-3xl';

export default function SupportPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 lg:py-20">
      <header className="border-b border-line pb-8">
        <h1 className="font-serif text-3xl text-paper sm:text-4xl lg:text-5xl">
          Ayuda con {site.name}
        </h1>
        <p className="mt-4 max-w-[60ch] text-lg text-paper-muted">
          Busca tu duda en los temas de abajo. Si no está, escríbenos por correo o con el
          formulario.
        </p>
      </header>

      <section
        aria-labelledby="contacto-title"
        className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:items-start lg:gap-12"
      >
        <h2 id="contacto-title" className={SECTION_HEADING}>
          Contacto
        </h2>
        <ContactCard />
      </section>

      <section aria-labelledby="temas-title" className="mt-16 grid gap-6">
        <h2 id="temas-title" className={SECTION_HEADING}>
          Temas de ayuda
        </h2>
        <HelpTopics />
      </section>

      <section
        aria-labelledby="preguntas-soporte-title"
        className="mt-16 grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-12"
      >
        <h2 id="preguntas-soporte-title" className={SECTION_HEADING}>
          Preguntas de soporte
        </h2>
        <SupportFaq />
      </section>

      <section
        id="formulario"
        aria-labelledby="formulario-title"
        className="mt-16 grid scroll-mt-24 gap-6 border-t border-line pt-12 lg:grid-cols-[1fr_1.6fr] lg:gap-12"
      >
        <div>
          <h2 id="formulario-title" className={SECTION_HEADING}>
            Escríbenos
          </h2>
          <p className="mt-4 text-paper-muted">
            Cuéntanos qué hiciste, qué esperabas que pasara y qué pasó. Si escribes por una
            solicitud de eliminación, incluye el número de referencia.
          </p>
        </div>
        <SupportForm />
      </section>
    </main>
  );
}
