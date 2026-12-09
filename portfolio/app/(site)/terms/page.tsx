import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { LegalPage } from "@/components/site/legal-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: `The terms ${site.name} works on.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PageTransition>
      <LegalPage title="Terms" updated="December 2026">
        <blockquote>
          <p>
            <strong>Placeholder.</strong> A plain summary of how we work. Have proper terms written for the laws where
            you operate before launch.
          </p>
        </blockquote>
        <h2>Quotes and prices</h2>
        <p>
          Every project starts with a written quote listing exactly what&apos;s included, the price and the timeline.
          The price doesn&apos;t change unless you ask for something that isn&apos;t on the list.
        </p>
        <h2>Payment</h2>
        <p>{site.paymentTerms}</p>
        <h2>Changes</h2>
        <p>
          Each package includes a set number of rounds of changes, listed on the pricing page. Extra rounds are quoted
          before we do them.
        </p>
        <h2>Ownership</h2>
        <p>
          Once the final payment is made, the website, its content and its domain are yours. Templates stay ours to
          offer to other businesses, but your version, with your content, is yours.
        </p>
        <h2>Care plan</h2>
        <p>The care plan is billed monthly and you can cancel any month.</p>
      </LegalPage>
    </PageTransition>
  );
}
