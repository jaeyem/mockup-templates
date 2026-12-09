import { ButtonLink } from "@/components/ui/button";

export function FinalCta({
  heading = "Let's get your business online.",
  text = "Tell us a little about your business. We'll reply with a clear price and timeline, free and with no obligation.",
  cta = "Get a free quote",
}: {
  heading?: string;
  text?: string;
  cta?: string;
}) {
  return (
    <section aria-labelledby="final-cta-heading" className="on-dark bg-ink text-paper">
      <div className="container-page grid gap-8 py-20 md:grid-cols-12 md:items-end md:py-28">
        <div className="md:col-span-8">
          <h2 id="final-cta-heading" className="type-display text-5xl md:text-[4.5rem]">
            {heading}
          </h2>
          <p className="measure mt-5 text-steel-light">{text}</p>
        </div>
        <div className="md:col-span-4 md:justify-self-end">
          <ButtonLink href="/contact" size="lg" onDark>
            {cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
