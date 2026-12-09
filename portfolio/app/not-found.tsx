import type { Metadata } from "next";
import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** The one page whose sign says closed. */
export default function NotFound() {
  return (
    <main id="main" className="container-page flex flex-1 flex-col py-8">
      <Logo className="w-fit text-base" />
      <div className="flex flex-1 flex-col justify-center py-20">
        <p className="inline-flex w-fit items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm">
          <span aria-hidden className="size-2 rounded-full bg-line-strong" />
          Closed: page not found
        </p>
        <h1 className="type-display mt-8 max-w-[12ch] text-[clamp(3.5rem,1.5rem+8vw,8.5rem)]">
          Nothing&apos;s open at this address.
        </h1>
        <p className="measure mt-6 text-lg text-muted">
          The page may have moved, or the address has a typo. The rest of the street is open.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/" size="lg">
            Go to the home page
          </ButtonLink>
          <ButtonLink href="/templates" variant="secondary" size="lg">
            Browse templates
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
