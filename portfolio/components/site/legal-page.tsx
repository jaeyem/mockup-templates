import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { formatLegalDate, legal } from "@/lib/legal";
import type { TocItem } from "@/lib/legal-toc";

function TocList({ toc }: { toc: TocItem[] }) {
  return (
    <ol className="space-y-0.5">
      {toc.map((item, i) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className="flex gap-3 rounded-field py-1.5 text-base text-muted transition-colors hover:text-fg"
          >
            <span className="nums w-5 shrink-0 text-right text-sm leading-[1.6rem] text-line-strong">{i + 1}</span>
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * The privacy policy and terms: a sticky table of contents on large screens (a collapsible list on small
 * ones), a reading column about 70 characters wide, and the effective date and contact at the end.
 */
export function LegalPage({
  title,
  updated,
  effective,
  toc,
  children,
}: {
  title: string;
  /** ISO dates, like 2026-12-11. */
  updated: string;
  effective: string;
  toc: TocItem[];
  children: ReactNode;
}) {
  return (
    <>
      <header className="container-page pt-[clamp(3rem,7vw,6rem)] pb-[clamp(2.5rem,5vw,4rem)]">
        {legal.draft && (
          <p
            role="note"
            className="mb-8 flex w-fit max-w-full items-start gap-2.5 rounded-field border border-accent/60 bg-accent/10 px-4 py-2.5 text-base"
          >
            <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-accent" />
            <span>
              <strong className="font-medium">Draft: review before launch.</strong> Details in [brackets] still need
              filling in.
            </span>
          </p>
        )}
        <h1 className="type-display text-[clamp(3.25rem,1.5rem+7vw,7.5rem)]">{title}</h1>
        <p className="mt-6 text-lg text-muted">
          Last updated: <time dateTime={updated}>{formatLegalDate(updated)}</time>
        </p>
      </header>

      <div className="container-page pb-[var(--section)]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <nav aria-label="On this page" className="lg:col-span-4 xl:col-span-3">
            <details className="group rounded-card border border-line lg:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-medium [&::-webkit-details-marker]:hidden">
                On this page
                <ChevronDown
                  aria-hidden
                  strokeWidth={2}
                  className="size-5 text-muted transition-transform duration-300 group-open:rotate-180"
                />
              </summary>
              <div className="border-t border-line px-3 py-3">
                <TocList toc={toc} />
              </div>
            </details>
            <div className="sticky top-[calc(var(--header-h)+2rem)] hidden lg:block">
              <p className="mb-3 text-sm text-muted">On this page</p>
              <TocList toc={toc} />
            </div>
          </nav>

          <div className="lg:col-span-8 xl:col-span-8 xl:col-start-5">
            <article className="prose-case">{children}</article>
            <footer className="mt-16 max-w-[68ch] border-t border-line pt-6 text-base text-muted">
              <p>
                Effective <time dateTime={effective}>{formatLegalDate(effective)}</time>.
              </p>
              <p className="mt-2">
                Questions? Email{" "}
                <a
                  href={`mailto:${legal.contactEmail}`}
                  className="text-fg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
                >
                  {legal.contactEmail}
                </a>
                .
              </p>
            </footer>
          </div>
        </div>
      </div>
    </>
  );
}
