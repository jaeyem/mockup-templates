import { VertexMark } from "@/components/site/logo";
import { TextLink } from "@/components/ui/button";

/**
 * About, in short. PLACEHOLDER: the photo frame waits for a real photo of the studio or team
 * (put it in public/ and swap the frame for an <Image>).
 */
export function AboutTeaser() {
  return (
    <section aria-labelledby="about-heading" className="container-page section">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div
          className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-card border border-line bg-surface lg:col-span-5"
          role="img"
          aria-label="Photo placeholder for the StudioVertix team"
        >
          <VertexMark className="h-16 opacity-80" />
          <p className="absolute bottom-4 left-4 text-sm text-muted">Team photo goes here (placeholder)</p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="about-heading" className="type-heading text-4xl">
            A small studio that answers its own messages.
          </h2>
          <div className="measure mt-6 space-y-4 text-muted">
            <p>
              StudioVertix started with a simple idea: plenty of good businesses still can&apos;t be found online, and
              most web agencies are too expensive or too slow for them.
            </p>
            <p>
              So we keep it small and direct. You talk to the people building your site, the price is fixed before we
              start, and you own everything when we&apos;re done.
            </p>
          </div>
          <TextLink href="/about" className="mt-8 inline-block">
            More about the studio
          </TextLink>
        </div>
      </div>
    </section>
  );
}
