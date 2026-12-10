import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";

/** An unknown or unpublished template, or one whose demo page doesn't exist yet. */
export default function PreviewNotFound() {
  return (
    <div className="container-page flex flex-1 flex-col py-8">
      <Logo className="w-fit text-base" />
      <div className="flex flex-1 flex-col justify-center py-20">
        <p className="inline-flex w-fit items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm">
          <span aria-hidden className="size-2 rounded-full bg-line-strong" />
          Closed: no preview here
        </p>
        <h1 className="type-display mt-8 max-w-[13ch] text-[clamp(3.5rem,1.5rem+8vw,8rem)]">
          There&apos;s no template at this address.
        </h1>
        <p className="measure mt-6 text-lg text-muted">
          It may have been renamed, or its demo page isn&apos;t ready yet. Every published template has a live preview
          on the templates page.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/templates" size="lg">
            Browse templates
          </ButtonLink>
          <ButtonLink href="/" variant="secondary" size="lg">
            Go to the home page
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
