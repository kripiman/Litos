'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { SCREENS } from './content';

/** Swiper lee la hora al montarse, así que el carrusel solo existe en el cliente. */
function StaticScreens() {
  return (
    <ul className="mx-auto mt-12 flex max-w-6xl gap-6 overflow-x-auto px-6 pb-12">
      {SCREENS.map((screen) => (
        <li key={screen.src} className="w-56 flex-none">
          <Image
            src={screen.src}
            alt={screen.alt}
            width={screen.width}
            height={screen.height}
            className="h-auto w-full rounded-2xl border border-line"
            sizes="224px"
          />
        </li>
      ))}
    </ul>
  );
}

const Carousel = dynamic(
  () => import('@/components/ui/skiper-ui/skiper47').then((module) => module.Carousel_001),
  { ssr: false, loading: StaticScreens },
);

export function Screens() {
  return (
    <section
      id="capturas"
      aria-labelledby="capturas-title"
      className="scroll-mt-24 overflow-hidden py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 id="capturas-title" className="font-serif text-3xl text-paper sm:text-4xl">
          La app por dentro
        </h2>
        <p className="mt-3 max-w-xl text-paper-muted">
          Capturas de la versión actual de Litos en Android. Arrastra o usa las flechas del teclado.
        </p>
      </div>
      <Carousel className="mx-auto mt-12 max-w-6xl" images={SCREENS} />
    </section>
  );
}
