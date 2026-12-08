'use client';

import Image from 'next/image';
import MagicBento, { type MagicBentoItem } from '@/components/reactbits/MagicBento';
import { GUEST_RECOGNITIONS } from './content';

const thumbs = ['basalto', 'marmol', 'arenisca'];

const ITEMS: MagicBentoItem[] = [
  {
    id: 'reconocer',
    title: 'Reconoce una roca con una foto',
    description:
      'Toma una foto o elige una de tu galería. Litos compara la muestra con el catálogo, te muestra la roca más probable y qué tan seguro está del resultado.',
    image: '/rocks/granito.webp',
    colSpan: 2,
    rowSpan: 2,
  },
  {
    id: 'fichas',
    title: 'Fichas de museo',
    description:
      'Composición, color, textura y formación de cada roca, escritas para leerse en terreno.',
    visual: (
      <div className="flex gap-2">
        {thumbs.map((id) => (
          <Image
            key={id}
            src={`/rocks/${id}.webp`}
            alt=""
            width={72}
            height={54}
            className="h-14 w-18 rounded-md object-cover"
          />
        ))}
      </div>
    ),
    colSpan: 2,
  },
  {
    id: 'coleccion',
    title: 'Tu colección',
    description:
      'Cada roca que reconoces queda en tu colección. Las que faltan aparecen por descubrir.',
  },
  {
    id: 'logros',
    title: 'Logros y nivel',
    description:
      'Reconocer, coleccionar y evaluar resultados te da experiencia y desbloquea logros.',
  },
  {
    id: 'invitado',
    title: 'Pruébala sin registrarte',
    description: `Entra como invitado y haz ${GUEST_RECOGNITIONS} reconocimientos. Si te gusta, crea una cuenta y tu avance se conserva.`,
    colSpan: 2,
  },
  {
    id: 'accesible',
    title: 'Pensada para lector de pantalla',
    description:
      'Funciona con TalkBack y VoiceOver, con texto grande y en horizontal. Los botones son grandes y fáciles de tocar.',
    colSpan: 2,
  },
];

export function Features() {
  return (
    <section id="funciones" aria-labelledby="funciones-title" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <h2 id="funciones-title" className="max-w-2xl font-serif text-3xl text-paper sm:text-4xl">
          Lo que hace Litos cuando encuentras una roca
        </h2>
        <MagicBento
          className="mt-12"
          items={ITEMS}
          columns={4}
          rowHeight={210}
          radius={16}
          theme="dark"
          glowColor="#e9a93e"
          textAutoHide={false}
          enableSpotlight={false}
          enableStars={false}
          enableTilt={false}
          enableMagnetism={false}
          clickEffect={false}
        />
      </div>
    </section>
  );
}
