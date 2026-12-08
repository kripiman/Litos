import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FAQ } from './content';

export function Faq() {
  return (
    <section id="preguntas" aria-labelledby="preguntas-title" className="scroll-mt-24 py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[1fr_2fr]">
        <h2 id="preguntas-title" className="font-serif text-3xl text-paper sm:text-4xl">
          Preguntas frecuentes
        </h2>
        <Accordion type="single" collapsible className="border-t border-line">
          {FAQ.map((item) => (
            <AccordionItem key={item.question} value={item.question} className="border-line">
              <AccordionTrigger className="py-5 text-base text-paper hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-paper-muted">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
