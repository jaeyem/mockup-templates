import Link from "next/link";
import { getVisibleTestimonials } from "@/lib/db/queries";

/** Renders nothing until there is at least one real, visible testimonial. */
export async function Testimonials() {
  const items = await getVisibleTestimonials();
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="testimonials-heading" className="container-page py-20 md:py-28">
      <h2 id="testimonials-heading" className="type-display text-4xl md:text-5xl">
        What clients say
      </h2>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {items.map((t) => (
          <figure key={t.id} className="border-l-4 border-signal pl-6">
            <blockquote className="text-xl leading-relaxed">
              <p>&ldquo;{t.quote}&rdquo;</p>
            </blockquote>
            <figcaption className="mt-4 text-base">
              <span className="font-semibold">{t.clientName}</span>, {t.businessName}
              {t.projectSlug && t.projectTitle && (
                <>
                  {" "}
                  <Link href={`/work/${t.projectSlug}`} className="text-slate underline underline-offset-4">
                    See the project
                  </Link>
                </>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
