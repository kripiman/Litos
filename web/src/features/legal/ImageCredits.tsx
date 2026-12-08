import { site } from '@/lib/site';
import { creditRows } from './credits';

const LINK_CLASS =
  'text-amber underline decoration-amber/50 underline-offset-4 hover:decoration-amber focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber';

export function ImageCredits() {
  return (
    <div className="space-y-6">
      <p className="max-w-[70ch] text-base leading-relaxed text-paper-muted">
        Las fotografías de rocas del catálogo de {site.name} son de James St. John y se publican
        bajo la licencia Creative Commons Atribución 2.0 (CC BY 2.0) en Wikimedia Commons.
      </p>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Créditos de las fotografías de rocas del catálogo de {site.name}
          </caption>
          <thead className="border-b border-line bg-vitrine text-xs tracking-wider text-paper-muted uppercase">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                Roca
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Fotografía
              </th>
              <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                Autor
              </th>
              <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                Licencia
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {creditRows.map((row) => (
              <tr key={row.rockId}>
                <th
                  scope="row"
                  className="px-4 py-3 align-top font-medium whitespace-nowrap text-paper"
                >
                  {row.rockName}
                </th>
                <td className="min-w-64 px-4 py-3 align-top text-paper-muted">
                  <a
                    href={row.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK_CLASS}
                  >
                    {row.title}
                  </a>
                </td>
                <td className="px-4 py-3 align-top whitespace-nowrap text-paper-muted">
                  {row.author}
                </td>
                <td className="px-4 py-3 align-top whitespace-nowrap">
                  <a
                    href={row.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK_CLASS}
                  >
                    {row.license}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
