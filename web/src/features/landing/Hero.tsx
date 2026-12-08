'use client';

import { useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import RotatingText from '@/components/reactbits/RotatingText';
import SplitText from '@/components/reactbits/SplitText';
import TiltedCard from '@/components/reactbits/TiltedCard';
import { StoreButtons } from './StoreButtons';

const LightRays = dynamic(() => import('@/components/reactbits/LightRays'), { ssr: false });

const FAMILIES = ['ígneas', 'sedimentarias', 'metamórficas', 'de las tres familias'];

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate -mt-20 overflow-hidden pt-20">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <LightRays
          raysOrigin="top-center"
          raysColor="#e9a93e"
          raysSpeed={reduceMotion ? 0 : 0.6}
          lightSpread={0.7}
          rayLength={1.6}
          intensity={0.8}
          haze={0.15}
          followMouse={!reduceMotion}
          mouseInfluence={0.06}
          cursorShadow={false}
          clickPulse={false}
          intro={!reduceMotion}
        />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-16 pb-24 lg:grid-cols-[1.15fr_0.85fr] lg:pt-24">
        <div>
          <SplitText
            tag="h1"
            text="Fotografía una roca. Litos te dice cuál es y cómo se formó."
            className="font-serif text-4xl leading-[1.1] text-paper sm:text-5xl lg:text-6xl"
            splitType="words"
            effect="rise"
            delay={40}
            duration={0.7}
            trigger="load"
            textAlign="left"
          />
          <p className="mt-6 max-w-xl text-lg text-paper-muted">
            Reconoce rocas{' '}
            <RotatingText
              texts={FAMILIES}
              loop={false}
              rotationInterval={2200}
              mainClassName="inline-flex font-medium text-amber"
            />{' '}
            desde tu teléfono, lee su ficha como en un museo y guarda cada hallazgo en tu colección.
          </p>
          <div className="mt-10">
            <StoreButtons />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[300px]">
          <TiltedCard
            imageSrc="/screens/resultado.webp"
            altText="Pantalla de resultado de Litos: cuarzo identificado con 94 % de confianza"
            containerWidth={300}
            containerHeight={649}
            imageWidth={300}
            imageHeight={649}
            rotateAmplitude={8}
            scaleOnHover={1.03}
            radius={28}
            glare={0.15}
            glareColor="#e9a93e"
            shadow={0}
            showTooltip={false}
            floating={false}
            intro={!reduceMotion}
          />
        </div>
      </div>
    </section>
  );
}
