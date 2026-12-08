import type { Metadata } from 'next';
import { ImageCredits } from '@/features/legal/ImageCredits';
import { LegalLayout } from '@/features/legal/LegalLayout';
import { termsSections } from '@/features/legal/terms';
import type { LegalSection } from '@/features/legal/types';
import { publicPageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

const title = 'Términos y condiciones';
const description = `Condiciones de uso de ${site.name}, responsabilidades, propiedad intelectual y créditos.`;

export const metadata: Metadata = publicPageMetadata({ title, description, path: '/terminos' });

const sections: LegalSection[] = [
  ...termsSections,
  {
    id: 'creditos',
    title: 'Créditos de las fotografías',
    blocks: [],
    children: <ImageCredits />,
  },
];

export default function TermsPage() {
  return <LegalLayout title={title} sections={sections} />;
}
