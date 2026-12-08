import Link from 'next/link';
import { LitosMark } from '@/components/brand/LitosMark';
import { site } from '@/lib/site';

const LINKS = [
  { href: '/soporte', label: 'Soporte' },
  { href: '/privacidad', label: 'Política de privacidad' },
  { href: '/terminos', label: 'Términos y condiciones' },
  { href: '/eliminar-cuenta', label: 'Eliminar mi cuenta' },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-wall">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-serif text-xl text-paper">
            <LitosMark className="size-6 text-amber" />
            Litos
          </Link>
          <p className="mt-3 max-w-sm text-sm text-paper-muted">{site.description}</p>
          <p className="mt-6 text-sm text-paper-muted">
            ¿Dudas o problemas con la app? Escríbenos a{' '}
            <a
              className="text-paper underline underline-offset-4 hover:text-amber"
              href={`mailto:${site.contactEmail}`}
            >
              {site.contactEmail}
            </a>
            .
          </p>
        </div>
        <nav aria-label="Ayuda y documentos legales">
          <ul className="grid gap-3 text-sm">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link className="text-paper hover:text-amber" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-paper-muted sm:flex-row sm:justify-between">
          <p>© 2026 {site.owner}. Proyecto académico de Desarrollo de Soluciones Móviles, UCN.</p>
          <p>
            Fotografías de rocas: James St. John, CC BY 2.0 (
            <Link
              className="underline underline-offset-4 hover:text-amber"
              href="/terminos#creditos"
            >
              créditos
            </Link>
            ). Componentes de interfaz: React Bits y Skiper UI.
          </p>
        </div>
      </div>
    </footer>
  );
}
