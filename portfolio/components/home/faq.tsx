import { RevealGroup, RevealLine } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/button";
import type { Faq } from "@/lib/db/schema";
import { FaqList } from "./faq-list";

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <section aria-labelledby="faq-heading" className="container-page section">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <RevealGroup>
            <h2 id="faq-heading" className="type-heading text-4xl">
              <RevealLine>Questions, answered</RevealLine>
            </h2>
          </RevealGroup>
          <p className="mt-4 text-muted">
            Something else on your mind? <TextLink href="/contact">Ask us directly.</TextLink>
          </p>
        </div>
        <div className="lg:col-span-8">
          <FaqList faqs={faqs.map(({ id, question, answer }) => ({ id, question, answer }))} />
        </div>
      </div>
    </section>
  );
}
