'use client';

import { motion } from 'motion/react';
import Image from 'next/image';
import { A11y, EffectCoverflow, Keyboard, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';

import { cn } from '@/lib/utils';

export type CarouselImage = { src: string; alt: string; width: number; height: number };

// Ajustes respecto del original: diapositivas con proporción de teléfono,
// next/image, módulos de teclado y A11y en español, y ancho fluido.
export const Carousel_001 = ({
  images,
  className,
  loop = false,
}: {
  images: CarouselImage[];
  className?: string;
  loop?: boolean;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, translateY: 20 }}
      whileInView={{ opacity: 1, translateY: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className={cn('relative w-full', className)}
    >
      <Swiper
        effect="coverflow"
        grabCursor
        centeredSlides
        loop={loop}
        initialSlide={Math.floor(images.length / 2)}
        slidesPerView={1.4}
        spaceBetween={24}
        breakpoints={{ 640: { slidesPerView: 2.2 }, 1024: { slidesPerView: 3.2, spaceBetween: 40 } }}
        coverflowEffect={{ rotate: 0, slideShadows: false, stretch: 0, depth: 100, modifier: 2.5 }}
        pagination={{ clickable: true }}
        keyboard={{ enabled: true, onlyInViewport: true }}
        a11y={{
          prevSlideMessage: 'Captura anterior',
          nextSlideMessage: 'Captura siguiente',
          paginationBulletMessage: 'Ir a la captura {{index}}',
          slideLabelMessage: 'Captura {{index}} de {{slidesLength}}',
        }}
        className="!pb-12"
        style={
          {
            '--swiper-pagination-bullet-size': '10px',
            '--swiper-pagination-bullet-horizontal-gap': '8px',
            '--swiper-pagination-color': 'var(--color-amber)',
            '--swiper-pagination-bullet-inactive-color': 'var(--color-paper-muted)',
          } as React.CSSProperties
        }
        modules={[EffectCoverflow, Pagination, Keyboard, A11y]}
      >
        {images.map((image) => (
          <SwiperSlide key={image.src}>
            <Image
              className="h-auto w-full rounded-2xl border border-line"
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 70vw"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </motion.div>
  );
};

/**
 * Skiper 47 Carousel_001 — React + Swiper
 * Built with Swiper.js - Read docs to learn more https://swiperjs.com/
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.me
 * Twitter: https://x.com/gxuri__
 */
