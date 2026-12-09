import type { ReactNode } from "react";
import { PageIntro } from "@/components/site/page-intro";

/** Plain text pages (privacy, terms) with comfortable reading width. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <PageIntro title={title}>Last updated {updated}.</PageIntro>
      <div className="container-page pb-[var(--section)]">
        <div className="prose-case">{children}</div>
      </div>
    </>
  );
}
