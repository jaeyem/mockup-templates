import Link from "next/link";
import type { ReactNode } from "react";
import { AvailabilityBadge } from "@/components/site/availability-badge";
import { BackToTop } from "@/components/site/back-to-top";
import { CurrentYear } from "@/components/site/current-year";
import { CopyEmail, FooterWordmark } from "@/components/site/footer-parts";
import { RegionClock, RegionSwitch } from "@/components/site/region";
import { ButtonLink } from "@/components/ui/button";
import type { Socials } from "@/lib/db/schema";
import { site } from "@/lib/site";

const socialLabels: Record<keyof Socials, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
};

const columns: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Studio",
    links: [
      { href: "/work", label: "Work" },
      { href: "/templates", label: "Templates" },
      { href: "/pricing", label: "Pricing" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Services",
    links: [
      { href: "/services", label: "Websites" },
      { href: "/services", label: "Web apps" },
      { href: "/services", label: "E-commerce" },
      { href: "/pricing", label: "Care plan" },
    ],
  },
  {
    title: "Clients",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/signup", label: "Create an account" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

/** A footer link with an underline that draws in from the left on hover and focus. At least 44px tall. */
function FooterLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  const className =
    "group/link relative inline-flex min-h-11 items-center text-muted transition-colors duration-150 hover:text-fg focus-visible:text-fg md:min-h-9";
  const line = (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-2 h-px origin-left scale-x-0 bg-accent transition-[scale] duration-300 ease-[var(--ease-out)] group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100 md:bottom-1"
    />
  );
  return external ? (
    <a href={href} rel="me noopener noreferrer" target="_blank" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
      {line}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
      {line}
    </Link>
  );
}

export function Footer({
  email,
  socials,
  availability,
}: {
  email: string;
  socials: Socials;
  /** The availability badge text, or null when it's switched off in admin. */
  availability: string | null;
}) {
  const socialLinks = (Object.keys(socialLabels) as (keyof Socials)[]).filter((k) => socials[k]);
  return (
    <footer className="border-t border-line bg-[color-mix(in_oklab,var(--color-canvas)_55%,var(--color-surface))]">
      <div className="container-page">
        {/* Call to action */}
        <div className="flex flex-col gap-6 border-b border-line py-12 md:flex-row md:items-center md:justify-between md:py-14">
          <div>
            <p className="type-heading text-3xl">Have a project in mind?</p>
            <p className="mt-2 text-muted">We reply within one working day.</p>
          </div>
          <ButtonLink href="/contact" size="lg" className="w-fit">
            Start a project
          </ButtonLink>
        </div>

        {/* Links and contact */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-4 lg:grid-cols-12">
          {columns.map((col) => (
            <nav key={col.title} aria-labelledby={`footer-${col.title}`} className="lg:col-span-2">
              <h2 id={`footer-${col.title}`} className="text-sm text-muted">
                {col.title}
              </h2>
              <ul className="mt-3 md:mt-4 md:space-y-1">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <FooterLink href={l.href}>{l.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 md:col-span-4 lg:col-span-4 lg:col-start-9">
            <h2 className="text-sm text-muted">Contact</h2>
            <div className="mt-2 md:mt-3">
              {email && <CopyEmail email={email} />}
              {socialLinks.length > 0 && (
                <ul className="mt-1 flex flex-wrap gap-x-5">
                  {socialLinks.map((k) => (
                    <li key={k}>
                      <FooterLink href={socials[k]!} external>
                        {socialLabels[k]}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              )}
              {availability && <AvailabilityBadge text={availability} className="mt-4" />}
            </div>
          </div>
        </div>
      </div>

      {/* The name, very large and quiet. Decorative: the logo in the header is the real one. */}
      <div className="container-page">
        <FooterWordmark text={site.name} className="border-t border-line pt-8 md:pt-10" />
      </div>

      <div className="container-page flex flex-col gap-x-8 gap-y-1 pt-6 pb-8 text-sm text-muted max-lg:pb-28 md:flex-row md:items-center md:justify-between">
        <p>
          © <CurrentYear /> {site.name}
          <span aria-hidden className="mx-2 text-line-strong">
            ·
          </span>
          Serving clients in the US &amp; Australia
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex items-center gap-4">
            <RegionSwitch />
            <RegionClock />
          </div>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
