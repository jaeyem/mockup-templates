import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TextLink } from "@/components/ui/button";
import type { Faq } from "@/lib/db/schema";

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <section aria-labelledby="faq-heading" className="container-page section">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="faq-heading" className="type-heading text-4xl">
            Questions, answered
          </h2>
          <p className="mt-4 text-muted">
            Something else on your mind? <TextLink href="/contact">Ask us directly.</TextLink>
          </p>
        </div>
        <Accordion type="single" collapsible className="border-t border-line lg:col-span-8">
          {faqs.map((f) => (
            <AccordionItem key={f.id} value={String(f.id)}>
              <AccordionTrigger>{f.question}</AccordionTrigger>
              <AccordionContent>
                {f.answer.split(/\n\s*\n/).map((p, i) => (
                  <p key={i} className={i > 0 ? "mt-4" : undefined}>
                    {p}
                  </p>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
