import Link from "next/link";
import { cacheLife } from "next/cache";
import { site } from "@/lib/site";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  const links = [
    { href: "/work", label: "Work" },
    { href: "/services", label: "Services" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Get a free quote" },
  ];
  return (
    <footer className="on-dark bg-ink text-paper">
      <div className="container-page grid gap-10 border-t border-ink-soft py-12 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="type-heading text-2xl">{site.name}</p>
          <p className="mt-2 max-w-sm text-base text-steel-light">
            Websites and web apps for businesses getting online for the first time.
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
          <ul className="space-y-2">
            {site.social.github && (
              <li>
                <a href={site.social.github} className="hover:underline hover:underline-offset-4" rel="me">
                  GitHub
                </a>
              </li>
            )}
            {site.social.linkedin && (
              <li>
                <a href={site.social.linkedin} className="hover:underline hover:underline-offset-4" rel="me">
                  LinkedIn
                </a>
              </li>
            )}
          </ul>
          <p className="mt-6 text-sm text-steel">
            © <CurrentYear /> {site.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
