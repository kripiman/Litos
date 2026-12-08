import type { Metadata } from 'next';
import { DownloadCta } from '@/features/landing/DownloadCta';
import { Faq } from '@/features/landing/Faq';
import { Features } from '@/features/landing/Features';
import { Hero } from '@/features/landing/Hero';
import { Screens } from '@/features/landing/Screens';
import { Showcase } from '@/features/landing/Showcase';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Showcase />
      <Features />
      <Screens />
      <Faq />
      <DownloadCta />
    </main>
  );
}
