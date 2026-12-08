import type { ReactNode } from 'react';

export type Segment = string | { label: string; href: string };

export type LegalBlock = { kind: 'p'; content: Segment[] } | { kind: 'ul'; items: Segment[][] };

export type LegalSection = {
  id: string;
  title: string;
  blocks: LegalBlock[];
  children?: ReactNode;
};

export const LAST_UPDATED = '8 de diciembre de 2026';
export const LAST_UPDATED_ISO = '2026-12-08';

export function segmentText(segment: Segment): string {
  return typeof segment === 'string' ? segment : segment.label;
}

export function sectionText(section: LegalSection): string {
  const body = section.blocks.flatMap((block) =>
    block.kind === 'p' ? block.content.map(segmentText) : block.items.flat().map(segmentText),
  );
  return [section.title, ...body].join(' ');
}
