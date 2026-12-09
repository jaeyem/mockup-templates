import Image from "next/image";
import Link from "next/link";
import type { PublicTestimonial } from "@/lib/db/queries";

/** Renders nothing until there is at least one real, visible testimonial. Never seeded, never invented. */
export function Testimonials({ items }: { items: PublicTestimonial[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="testimonials-heading" className="container-page section">
      <h2 id="testimonials-heading" className="type-heading text-4xl">
        What clients say
      </h2>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {items.map((t) => (
          <figure key={t.id} className="flex flex-col rounded-card border border-line p-6 md:p-8">
            <blockquote className="text-xl leading-relaxed">
              <p>&ldquo;{t.quote}&rdquo;</p>
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-3 text-base">
              {t.avatar && (
                <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-surface">
                  <Image src={t.avatar} alt="" fill sizes="40px" className="object-cover" />
                </span>
              )}
              <span>
                <span className="font-medium">{t.clientName}</span>
                <span className="text-muted">, {t.businessName}</span>
                {t.projectSlug && (
                  <>
                    {" "}
                    <Link href={`/work/${t.projectSlug}`} className="text-muted underline underline-offset-4">
                      See the project
                    </Link>
                  </>
                )}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
