import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { LegalPage } from "@/components/site/legal-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${site.name} handles the details you send through this website.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <PageTransition>
      <LegalPage title="Privacy" updated="December 2026">
        <blockquote>
          <p>
            <strong>Placeholder.</strong> This describes how the site works today. Have it reviewed for the laws where
            you operate before launch.
          </p>
        </blockquote>
        <h2>What we collect</h2>
        <p>
          When you send the contact form, we keep what you type: your name, email, and anything optional you add, like
          your business name, phone number, budget and message. We use it only to reply to you and to plan your project.
        </p>
        <p>
          To stop spam, we also store a one-way scrambled version of your internet address for a short time. It
          can&apos;t be turned back into the address.
        </p>
        <h2>Who sees it</h2>
        <p>
          Only {site.name}. Your message is stored in our database and sent to our inbox by our email provider. We never
          sell or share your details.
        </p>
        <h2>Analytics</h2>
        <p>
          We count page visits and measure loading speed with privacy-friendly analytics that don&apos;t use cookies or
          follow you to other sites.
        </p>
        <h2>Your choices</h2>
        <p>Email us and we&apos;ll send you a copy of what we hold about you, or delete it.</p>
      </LegalPage>
    </PageTransition>
  );
}
