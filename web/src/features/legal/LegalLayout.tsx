import Link from 'next/link';
import { ScrollProgress } from '@/components/ui/skiper-ui/skiper89';
import {
  LAST_UPDATED,
  LAST_UPDATED_ISO,
  type LegalBlock,
  type LegalSection,
  type Segment,
  segmentText,
} from './types';

const LINK_CLASS =
  'text-amber underline decoration-amber/50 underline-offset-4 hover:decoration-amber focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber';

const TOC_LINK_CLASS =
  'block py-1 text-sm text-paper-muted hover:text-amber focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber';

function blockKey(sectionId: string, block: LegalBlock): string {
  if (block.kind === 'p') {
    const sample = block.content.map(segmentText).join('').slice(0, 48);
    return `${sectionId}-p-${sample}`;
  }
  const first = block.items[0]?.map(segmentText).join('').slice(0, 48) ?? 'list';
  return `${sectionId}-ul-${first}`;
}

function renderSegments(segments: readonly Segment[]) {
  return segments.map((segment) => {
    if (typeof segment === 'string') {
      return segment;
    }
    const key = `${segment.href}:${segment.label}`;
    if (segment.href.startsWith('/')) {
      return (
        <Link key={key} href={segment.href} className={LINK_CLASS}>
          {segment.label}
        </Link>
      );
    }
    if (segment.href.startsWith('mailto:') || segment.href.startsWith('#')) {
      return (
        <a key={key} href={segment.href} className={LINK_CLASS}>
          {segment.label}
        </a>
      );
    }
    return (
      <a
        key={key}
        href={segment.href}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK_CLASS}
      >
        {segment.label}
      </a>
    );
  });
}

function renderBlock(sectionId: string, block: LegalBlock) {
  const key = blockKey(sectionId, block);
  if (block.kind === 'p') {
    return <p key={key}>{renderSegments(block.content)}</p>;
  }
  return (
    <ul key={key} className="list-disc space-y-2 pl-5 marker:text-amber/70">
      {block.items.map((item) => (
        <li key={item.map(segmentText).join('').slice(0, 64)}>{renderSegments(item)}</li>
      ))}
    </ul>
  );
}

function TocList({ sections }: { sections: readonly LegalSection[] }) {
  return (
    <ol className="space-y-1.5">
      {sections.map((section, index) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className={TOC_LINK_CLASS}>
            <span className="mr-1.5 font-mono text-xs text-paper-muted/70">{index + 1}.</span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

type LegalLayoutProps = {
  title: string;
  sections: readonly LegalSection[];
};

export function LegalLayout({ title, sections }: LegalLayoutProps) {
  return (
    <>
      <ScrollProgress />
      <main className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <article>
          <header className="border-b border-line pb-8">
            <h1 className="font-serif text-3xl text-paper sm:text-4xl lg:text-5xl">{title}</h1>
            <p className="mt-4 text-sm text-paper-muted">
              Última actualización:{' '}
              <time dateTime={LAST_UPDATED_ISO} className="text-paper">
                {LAST_UPDATED}
              </time>
            </p>
          </header>

          <details className="mt-8 rounded-lg border border-line bg-vitrine px-4 py-3 lg:hidden">
            <summary className="cursor-pointer text-sm font-medium text-paper focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber">
              Índice
            </summary>
            <nav aria-label="Índice" className="mt-3 border-t border-line pt-3">
              <TocList sections={sections} />
            </nav>
          </details>

          <div className="mt-8 grid lg:mt-12 gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-16">
            <aside className="hidden lg:sticky lg:top-24 lg:block">
              <nav aria-label="Índice">
                <p className="mb-3 text-xs font-medium tracking-widest text-paper-muted uppercase">
                  Índice
                </p>
                <TocList sections={sections} />
              </nav>
            </aside>

            <div className="min-w-0 space-y-12">
              {sections.map((section, index) => (
                <section key={section.id} aria-labelledby={section.id} className="space-y-4">
                  <h2
                    id={section.id}
                    className="scroll-mt-24 font-serif text-2xl text-paper sm:text-3xl"
                  >
                    {index + 1}. {section.title}
                  </h2>
                  {section.blocks.length > 0 && (
                    <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-paper-muted">
                      {section.blocks.map((block) => renderBlock(section.id, block))}
                    </div>
                  )}
                  {section.children}
                </section>
              ))}
            </div>
          </div>
        </article>
      </main>
    </>
  );
}
