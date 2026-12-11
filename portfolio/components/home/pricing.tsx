import { Check } from "lucide-react";
import { MovingBorder } from "@/components/motion/moving-border";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { ButtonLink, TextLink } from "@/components/ui/button";
import type { PricingPackage } from "@/lib/db/schema";
import { ConvertedNote, Money, RegionSwitch } from "@/components/site/region";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

function Price({ p, size = "lg" }: { p: PricingPackage; size?: "lg" | "md" }) {
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-2">
        {p.isFromPrice && <span className="text-muted">From</span>}
        <span
          className={cn(
            "nums font-medium tracking-[-0.03em]",
            size === "lg" ? "text-[clamp(2.75rem,2.2rem+2vw,3.75rem)] leading-none" : "text-3xl",
          )}
        >
          <Money usd={p.priceUsd} rolling />
        </span>
        <span className="whitespace-nowrap text-muted">{p.billing === "monthly" ? "a month" : "one time"}</span>
      </p>
      <ConvertedNote usd={p.priceUsd} className="nums mt-2 text-sm text-muted" />
    </div>
  );
}

function Features({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((f) => (
        <li key={f} className="flex gap-3 text-base">
          <Check aria-hidden strokeWidth={2} className="mt-1 size-4 shrink-0 text-accent" />
          {f}
        </li>
      ))}
    </ul>
  );
}

/** Packages as cards, the monthly care plan as a separate add-on row, then payment terms. */
export function Pricing({ packages, headingLevel = 2 }: { packages: PricingPackage[]; headingLevel?: 1 | 2 }) {
  if (packages.length === 0) return null;
  const plans = packages.filter((p) => p.billing === "one_time");
  const addOns = packages.filter((p) => p.billing === "monthly");
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const CardHeading = headingLevel === 1 ? "h2" : "h3";

  return (
    <section aria-labelledby="pricing-heading" className="container-page section">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <div>
          <Heading
            id="pricing-heading"
            className={cn("type-heading", headingLevel === 1 ? "text-[clamp(3rem,2rem+5vw,6rem)]" : "text-4xl")}
          >
            Simple prices, no surprises
          </Heading>
          <p className="measure mt-4 text-muted">
            Every price is the full price for what&apos;s listed. If you need something extra, we tell you the cost
            before we start.
          </p>
        </div>
        <RegionSwitch />
      </div>

      {/* The cards arrive one after another. The recommended one has a light running round its border. */}
      <RevealGroup as="ul" gap={0.1} amount={0.2} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => (
          <RevealItem
            as="li"
            key={p.id}
            className={cn("relative rounded-card", p.isHighlighted ? "p-px" : "border border-line")}
          >
            {p.isHighlighted && <MovingBorder />}
            <div
              className={cn(
                "relative flex h-full flex-col p-6 md:p-8",
                p.isHighlighted && "rounded-[calc(var(--radius-card)-1px)] bg-surface",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <CardHeading className="text-xl font-medium">{p.name}</CardHeading>
                {p.isHighlighted && (
                  <span className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-on-accent">
                    Most popular
                  </span>
                )}
              </div>
              {p.summary && <p className="mt-2 text-base text-muted">{p.summary}</p>}
              <div className="mt-8">
                <Price p={p} />
              </div>
              <div className="mt-8 flex-1 border-t border-line pt-6">
                <Features items={p.features} />
              </div>
              <ButtonLink
                href={`/contact?package=${p.id}`}
                variant={p.isHighlighted ? "primary" : "secondary"}
                className="mt-8 w-full"
              >
                {p.ctaLabel}
              </ButtonLink>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>

      {addOns.map((p) => (
        <div
          key={p.id}
          className="mt-4 grid gap-6 rounded-card border border-line p-6 md:grid-cols-12 md:items-center md:p-8"
        >
          <div className="md:col-span-4">
            <CardHeading className="text-xl font-medium">
              {p.name} <span className="text-base font-normal text-muted">(optional add-on)</span>
            </CardHeading>
            {p.summary && <p className="mt-2 text-base text-muted">{p.summary}</p>}
            <div className="mt-5">
              <Price p={p} size="md" />
            </div>
          </div>
          <div className="md:col-span-5">
            <Features items={p.features} />
          </div>
          <div className="md:col-span-3 md:justify-self-end">
            <ButtonLink href={`/contact?package=${p.id}`} variant="secondary">
              {p.ctaLabel}
            </ButtonLink>
          </div>
        </div>
      ))}

      <div className="mt-10 flex flex-col gap-4 text-base md:flex-row md:items-center md:justify-between">
        <p className="text-muted">{site.paymentTerms}</p>
        <p>
          Not sure which fits?{" "}
          <TextLink href="/contact">Tell us about your business and we&apos;ll recommend one.</TextLink>
        </p>
      </div>
    </section>
  );
}
