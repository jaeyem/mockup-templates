import type { Metadata } from "next";
import Privacy, { meta } from "@/content/legal/privacy.mdx";
import { PageTransition } from "@/components/motion/page-transition";
import { LegalPage } from "@/components/site/legal-page";
import { legalToc } from "@/lib/legal-toc";

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: "/privacy" },
};

/** The text lives in content/legal/privacy.mdx; the details that change are in lib/legal.ts. */
export default async function PrivacyPage() {
  return (
    <PageTransition>
      <LegalPage title={meta.title} updated={meta.updated} effective={meta.effective} toc={await legalToc("privacy")}>
        <Privacy />
      </LegalPage>
    </PageTransition>
  );
}
