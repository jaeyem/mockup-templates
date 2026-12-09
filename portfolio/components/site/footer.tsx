import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/site/logo";
import { site } from "@/lib/site";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const links = [
  { href: "/templates", label: "Templates" },
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Get a free quote" },
];

const socialLabels: Record<keyof typeof site.social, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
};

export function Footer() {
  const social = (Object.keys(site.social) as (keyof typeof site.social)[]).filter((k) => site.social[k]);
  return (
    <footer className="on-dark bg-ink text-paper">
      <div className="container-page grid gap-10 pt-12 pb-28 md:grid-cols-12 md:py-16">
        <div className="md:col-span-6">
          <Logo className="w-fit text-lg" />
          <p className="mt-3 max-w-sm text-base text-steel-light">
            Websites for local businesses getting online for the first time.
          </p>
          {site.publicEmail && (
            <p className="mt-4 text-base">
              <a href={`mailto:${site.publicEmail}`} className="underline underline-offset-4">
                {site.publicEmail}
              </a>
            </p>
          )}
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <ul className="space-y-2 text-base">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:underline hover:underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="text-base md:col-span-3">
          {social.length > 0 && (
            <ul className="mb-6 space-y-2">
              {social.map((k) => (
                <li key={k}>
                  <a href={site.social[k]} className="hover:underline hover:underline-offset-4" rel="me">
                    {socialLabels[k]}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm text-steel-light">
            © <CurrentYear /> {site.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
