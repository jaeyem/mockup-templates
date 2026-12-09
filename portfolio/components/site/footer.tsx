import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { CurrentYear } from "@/components/site/current-year";
import { BackToTop } from "@/components/site/back-to-top";
import type { Socials } from "@/lib/db/schema";
import { navItems } from "@/lib/nav";
import { site } from "@/lib/site";

const socialLabels: Record<keyof Socials, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
};

export function Footer({ email, socials }: { email: string; socials: Socials }) {
  const socialLinks = (Object.keys(socialLabels) as (keyof Socials)[]).filter((k) => socials[k]);
  return (
    <footer className="border-t border-line">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="w-fit text-lg" />
          <p className="mt-4 max-w-xs text-muted">{site.role}.</p>
          {email && (
            <a
              href={`mailto:${email}`}
              className="mt-6 inline-block text-lg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
            >
              {email}
            </a>
          )}
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <ul className="space-y-2.5">
            {navItems.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted transition-colors hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          {socialLinks.length > 0 && (
            <ul className="space-y-2.5">
              {socialLinks.map((k) => (
                <li key={k}>
                  <a href={socials[k]} rel="me noopener" className="text-muted transition-colors hover:text-fg">
                    {socialLabels[k]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line py-6 text-sm text-muted max-lg:pb-28">
        <p>
          © <CurrentYear /> {site.name}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <Link href="/privacy" className="hover:text-fg">
              Privacy
            </Link>
          </li>
          <li>
            <Link href="/terms" className="hover:text-fg">
              Terms
            </Link>
          </li>
          <li>
            <BackToTop />
          </li>
        </ul>
      </div>
    </footer>
  );
}
