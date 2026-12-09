import type { Service } from "@/lib/db/schema";
import { formatPrice } from "@/lib/site";

/**
 * Services laid out like the price board over a shop counter:
 * name, dotted leader, price. Descriptions sit underneath.
 */
export function PriceBoard({
  services,
  showFeatures = false,
  headingLevel = 3,
}: {
  services: Service[];
  showFeatures?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  if (services.length === 0) {
    return (
      <p className="text-slate">
        Services will be listed here soon. For now, tell us what you need and we&apos;ll quote it.
      </p>
    );
  }
  return (
    <ul className="border-t-2 border-ink">
      {services.map((s) => (
        <li key={s.id} className="border-b border-steel-light py-6 md:py-7">
          <div className="flex items-baseline gap-3">
            <Heading className="type-heading text-2xl md:text-3xl">{s.name}</Heading>
            <span aria-hidden className="mb-1.5 min-w-6 flex-1 border-b-2 border-dotted border-steel" />
            <p className="type-heading shrink-0 text-2xl md:text-3xl">
              {s.startingPrice != null ? (
                <>
                  <span className="text-base font-semibold text-slate" style={{ fontStretch: "100%" }}>
                    from{" "}
                  </span>
                  {formatPrice(s.startingPrice)}
                </>
              ) : (
                <span className="text-xl">Quoted per project</span>
              )}
            </p>
          </div>
          <div className="mt-2 grid gap-x-8 gap-y-2 md:grid-cols-12">
            <p className="text-base text-slate md:col-span-8">{s.description}</p>
            <p className="text-base font-semibold md:col-span-4 md:text-right">
              <span className="sr-only">Typical timeline: </span>
              {s.timeline}
            </p>
          </div>
          {showFeatures && s.features.length > 0 && (
            <ul className="mt-4 grid gap-x-8 gap-y-1.5 text-base sm:grid-cols-2">
              {s.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <svg
                    viewBox="0 0 16 16"
                    className="mt-1 size-4 shrink-0 fill-none stroke-awning stroke-[2.5]"
                    aria-hidden
                  >
                    <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
