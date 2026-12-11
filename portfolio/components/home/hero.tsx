import Image from "next/image";
import type { CSSProperties } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { Parallax } from "@/components/motion/parallax";
import { ButtonLink } from "@/components/ui/button";
import type { PublicTestimonial } from "@/lib/db/queries";
import { site } from "@/lib/site";

const values = [
  "Fast to load, even on slow phone signal",
  "Made for phones first, where most customers look",
  "Built to bring customers to your door",
];

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/** Only real testimonials with a photo appear here. With none, the row is hidden. */
function TrustRow({ people }: { people: PublicTestimonial[] }) {
  const withPhotos = people.filter((p) => p.avatar);
  if (withPhotos.length === 0) return null;
  const shown = withPhotos.slice(0, 4);
  return (
    <div className="rise mt-8 flex items-center gap-4" style={delay(620)}>
      <ul className="flex -space-x-3">
        {shown.map((p) => (
          <li key={p.id} className="relative size-11 overflow-hidden rounded-full border-2 border-canvas bg-surface">
            <Image
              src={p.avatar!}
              alt={`${p.clientName}, ${p.businessName}`}
              fill
              sizes="44px"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">
        Trusted by {people.length === 1 ? "a business owner" : `${people.length} business owners`} who now have a
        website.
      </p>
    </div>
  );
}

/** `hasProjects`: with no client case studies yet, the first button points at the templates instead of /work. */
export function Hero({ testimonials, hasProjects }: { testimonials: PublicTestimonial[]; hasProjects: boolean }) {
  return (
    <section className="container-page pt-[clamp(2.5rem,5vw,4.5rem)] pb-[clamp(3rem,5vw,4.5rem)]">
      {/* The wordmark drifts back and dims as the page scrolls past it. */}
      <Parallax speed={0.3} fadeTo={0.35}>
        <h1 className="@container">
          {/* The wordmark is the headline. From md up it spans the full width (sized in container units, so it
            fits exactly); on phones it breaks into two lines. Each half rises out of its own line box, clipped top and bottom
            only: the tight tracking pushes the round of the "o" and the arm of the "x" past the box's sides. */}
          <span className="type-display flex flex-wrap text-[clamp(5.25rem,27vw,8rem)] md:flex-nowrap md:text-[25.8cqw]">
            <span className="overflow-x-visible overflow-y-clip pb-[0.06em]">
              <span className="rise-line">Studio</span>
            </span>
            <span className="overflow-x-visible overflow-y-clip pb-[0.06em]">
              <span className="rise-line" style={delay(90)}>
                Vertix
              </span>
            </span>
          </span>
        </h1>
      </Parallax>

      {/* Role line and buttons on the left, the three promises level with them on the right. */}
      <div className="mt-6 grid gap-10 md:mt-8 md:grid-cols-12 md:items-start">
        <div className="md:col-span-7">
          <p
            className="rise max-w-[22ch] text-[clamp(1.5rem,1.1rem+1.6vw,2.4rem)] leading-[1.15] font-medium tracking-[-0.02em] text-balance"
            style={delay(300)}
          >
            {site.role}.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center md:mt-10">
            <Magnetic className="max-sm:flex max-sm:[&>*]:flex-1">
              <ButtonLink href={hasProjects ? "/work" : "/templates"} size="lg" className="rise" style={delay(420)}>
                {hasProjects ? "View our work" : "Browse templates"}
              </ButtonLink>
            </Magnetic>
            <Magnetic className="max-sm:flex max-sm:[&>*]:flex-1">
              <ButtonLink href="/contact" size="lg" variant="secondary" className="rise" style={delay(480)}>
                Get in touch
              </ButtonLink>
            </Magnetic>
          </div>
          <TrustRow people={testimonials} />
        </div>

        <ul className="divide-y divide-line border-y border-line md:col-span-4 md:col-start-9 md:mt-1.5">
          {values.map((text, i) => (
            <li key={text} className="rise py-3.5 text-base text-muted" style={delay(560 + i * 70)}>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
