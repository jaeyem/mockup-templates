import type { Metadata } from "next";
import Terms, { meta } from "@/content/legal/terms.mdx";
import { PageTransition } from "@/components/motion/page-transition";
import { LegalPage } from "@/components/site/legal-page";
import { legalToc } from "@/lib/legal-toc";

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: "/terms" },
};

/** The text lives in content/legal/terms.mdx; the details that change are in lib/legal.ts. */
export default async function TermsPage() {
  return (
    <PageTransition>
      <LegalPage title={meta.title} updated={meta.updated} effective={meta.effective} toc={await legalToc("terms")}>
        <Terms />
      </LegalPage>
    </PageTransition>
  );
}
