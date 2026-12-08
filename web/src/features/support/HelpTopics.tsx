import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { HELP_TOPICS } from './content';

export function HelpTopics() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {HELP_TOPICS.map((topic) => (
        <li key={topic.title}>
          <SpotlightCard className="h-full" spotlightSize={220} intensity={0.12}>
            <Link
              href={topic.href}
              className="group flex h-full flex-col after:absolute after:inset-0 after:z-[2] after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-amber"
            >
              <span className="flex items-center justify-between gap-3 font-serif text-xl text-paper">
                {topic.title}
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-paper-muted transition-transform group-hover:translate-x-1 group-hover:text-amber"
                />
              </span>
              <span className="mt-2 text-paper-muted">{topic.description}</span>
            </Link>
          </SpotlightCard>
        </li>
      ))}
    </ul>
  );
}
