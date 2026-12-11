import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";

/** The one fully lit surface on the page: the "open" sign. It settles into place as it comes into view. */
export function ClosingCta({
  email,
  heading = "Let's get your business open online.",
  text = "Tell us about your business in a few lines. We reply within one working day with a clear price.",
}: {
  email: string;
  heading?: string;
  text?: string;
}) {
  return (
    <section aria-labelledby="closing-heading" className="container-page pb-[var(--section)]">
      <Reveal
        kind="settle"
        amount={0.2}
        className="on-accent rounded-panel bg-accent px-6 py-20 text-center text-on-accent md:px-12 md:py-28"
      >
        <h2 id="closing-heading" className="type-display mx-auto max-w-[14ch] text-[clamp(3rem,1.6rem+6vw,7.5rem)]">
          {heading}
        </h2>
        <p className="mx-auto mt-6 max-w-[44ch] text-lg">{text}</p>
        <div className="mt-10 flex flex-col items-center gap-5">
          <Magnetic>
            <ButtonLink href="/contact" size="lg" className="bg-on-accent text-fg hover:bg-raised">
              Start a project
            </ButtonLink>
          </Magnetic>
          {email && (
            <a href={`mailto:${email}`} className="text-lg font-medium underline underline-offset-[6px]">
              {email}
            </a>
          )}
        </div>
      </Reveal>
    </section>
  );
}
