import { Tag } from "@/components/ui/tag";
import type { TechCount } from "@/lib/db/queries";

/** The one big sentence, then what the work is built with and how many live projects use each. */
export function Statement({ tech }: { tech: TechCount[] }) {
  return (
    <section aria-labelledby="statement-heading" className="container-page section">
      <h2 id="statement-heading" className="type-heading max-w-[22ch] text-4xl">
        When someone hears about your business, they look you up. If nothing comes up, they call the next one.
      </h2>
      {tech.length > 0 && (
        <div className="mt-10 md:mt-14">
          <p className="text-sm text-muted">What our live projects are built with</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {tech.map((t) => (
              <li key={t.name}>
                <Tag count={t.count} className="py-1.5 text-base">
                  {t.name}
                </Tag>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
