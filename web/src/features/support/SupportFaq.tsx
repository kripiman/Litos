import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { SUPPORT_FAQ } from './content';

export function SupportFaq() {
  return (
    <div className="grid gap-12">
      {SUPPORT_FAQ.map((group) => (
        <div key={group.id} className="grid gap-4">
          <h3 id={group.id} className="scroll-mt-24 font-serif text-xl text-paper sm:text-2xl">
            {group.title}
          </h3>
          <Accordion type="single" collapsible className="border-t border-line">
            {group.entries.map((entry) => (
              <AccordionItem key={entry.question} value={entry.question} className="border-line">
                <AccordionTrigger className="py-5 text-base text-paper hover:no-underline">
                  {entry.question}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-paper-muted">
                  {entry.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ))}
    </div>
  );
}
