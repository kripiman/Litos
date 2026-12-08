'use client';

import Image from 'next/image';
import CountUp from '@/components/reactbits/CountUp';
import { CLASSIFICATION_LABELS } from '@/features/catalog/rock';
import { catalogFigures, showcaseRocks } from './content';

const FAMILY_TEXT = {
  ignea: 'text-igneous',
  sedimentaria: 'text-sedimentary',
  metamorfica: 'text-metamorphic',
} as const;

export function Showcase() {
  return (
    <section aria-labelledby="sala-title" className="border-y border-line bg-vitrine/40 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-md">
            <h2 id="sala-title" className="font-serif text-3xl text-paper sm:text-4xl">
              La sala de exhibición
            </h2>
            <p className="mt-3 text-paper-muted">
              Cada roca del catálogo tiene una ficha con su composición, color, textura y la
              historia de cómo se formó.
            </p>
          </div>
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <dt className="text-sm text-paper-muted">Rocas en el catálogo</dt>
              <dd className="font-serif text-5xl text-amber">
                <span aria-hidden="true">
                  <CountUp to={catalogFigures.total} duration={1.2} />
                </span>
                <span className="sr-only">{catalogFigures.total}</span>
              </dd>
            </div>
            {catalogFigures.byClassification.map((family) => (
              <div key={family.classification}>
                <dt className="text-sm text-paper-muted">{family.label}s</dt>
                <dd className={`font-serif text-5xl ${FAMILY_TEXT[family.classification]}`}>
                  <span aria-hidden="true">
                    <CountUp to={family.count} duration={1.2} />
                  </span>
                  <span className="sr-only">{family.count}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {showcaseRocks.map((rock) => (
            <li key={rock.id}>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-wall">
                  <Image
                    src={rock.image}
                    alt={`Muestra de ${rock.name.toLowerCase()}`}
                    fill
                    sizes="(min-width: 640px) 25vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3">
                  <span className="block font-serif text-lg text-paper">{rock.name}</span>
                  <span className="mt-1 block border-t border-line pt-1 text-sm text-paper-muted">
                    Roca {CLASSIFICATION_LABELS[rock.classification].toLowerCase()}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
