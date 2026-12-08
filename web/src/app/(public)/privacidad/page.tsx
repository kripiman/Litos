import type { Metadata } from 'next';
import { LegalLayout } from '@/features/legal/LegalLayout';
import { privacySections } from '@/features/legal/privacy';
import { publicPageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

const title = 'Política de privacidad';
const description = `Qué datos recopila ${site.name}, cómo los usa, cuánto los guarda y cómo puedes eliminarlos.`;

export const metadata: Metadata = publicPageMetadata({ title, description, path: '/privacidad' });

export default function PrivacyPage() {
  return <LegalLayout title={title} sections={privacySections} />;
}
