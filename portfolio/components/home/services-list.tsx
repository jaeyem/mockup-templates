"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { TextLink } from "@/components/ui/button";
import type { Service } from "@/lib/db/schema";
import { duration, easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * What we build: big words on the left, and on desktop an image panel on the right that follows
 * the service under the pointer (decorative, so it is hidden from screen readers). On phones each service shows its own image.
 */
export function ServicesList({
  services,
  headingLevel = 2,
  className,
}: {
  services: Service[];
  headingLevel?: 2 | 3;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  if (services.length === 0) return null;
  const current = services[Math.min(active, services.length - 1)];
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const ItemHeading = headingLevel === 2 ? "h3" : "h4";

  return (
    <section aria-labelledby="services-heading" className={cn("container-page section", className)}>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <div>
          <Heading id="services-heading" className="type-heading text-4xl">
            What we build
          </Heading>
          <p className="measure mt-4 text-muted">
            From a one-page site to a booking system. Everything is built to work on phones first.
          </p>
        </div>
        <TextLink href="/pricing">See prices</TextLink>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <ul className="border-t border-line lg:col-span-7">
          {services.map((s, i) => (
            <li key={s.id} className="border-b border-line" onMouseEnter={() => setActive(i)}>
              <div className="grid gap-3 py-6 md:grid-cols-[1fr_minmax(0,18rem)] md:items-center md:gap-8 md:py-8">
                <ItemHeading
                  className={cn(
                    "type-heading text-[clamp(2rem,1.4rem+2.4vw,3.5rem)] transition-colors duration-300",
                    i === active ? "text-fg" : "lg:text-muted",
                  )}
                >
                  {s.name}
                </ItemHeading>
                <p className="text-base text-muted">{s.description}</p>
              </div>
              {s.image && (
                <div className="relative mb-6 aspect-[16/10] overflow-hidden rounded-card border border-line lg:hidden">
                  <Image src={s.image} alt="" fill sizes="100vw" className="object-cover object-top" />
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="hidden lg:col-span-5 lg:block" aria-hidden>
          <div className="sticky top-[calc(var(--header-h)+2rem)] aspect-[4/5] overflow-hidden rounded-card border border-line bg-surface">
            <AnimatePresence initial={false}>
              {current.image && (
                <motion.div
                  key={current.id}
                  className="absolute inset-0"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : duration.slow, ease: easeOut }}
                >
                  <Image src={current.image} alt="" fill sizes="480px" className="object-cover object-top" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
