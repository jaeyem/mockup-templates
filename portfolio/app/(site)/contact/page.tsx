import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { ContactForm } from "@/components/site/contact-form";
import { site } from "@/lib/site";
import { getTemplate, templateName } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Get a free quote",
  description:
    "Tell us about your business and what you need. We'll reply with a clear price and timeline, free and with no obligation.",
  alternates: { canonical: "/contact" },
};

const next = [
  "We read your message and look up your business.",
  "We reply by email with a few questions, or a price and timeline if we have enough to go on.",
  "If it's a fit, we book a short call to agree the details. Nothing is built until you say yes.",
];

/** Reads ?template= so "Use this design" arrives with the design filled in. */
async function PrefilledForm({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const { template: slug } = await searchParams;
  const template = typeof slug === "string" ? getTemplate(slug) : undefined;
  return <ContactForm template={template ? { slug: template.slug, name: templateName(template) } : undefined} />;
}

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <PageTransition>
      <section className="container-page grid gap-12 pt-12 pb-20 md:grid-cols-12 md:pt-20 md:pb-28">
        <div className="md:col-span-7">
          <h1 className="type-display text-[clamp(3rem,8vw,5.5rem)]">Get a free quote</h1>
          <p className="measure mt-4 text-lg text-slate md:text-xl">
            A few questions about your business. It takes about two minutes.
          </p>
          <div className="mt-10">
            <Suspense fallback={<ContactForm />}>
              <PrefilledForm searchParams={searchParams} />
            </Suspense>
          </div>
        </div>

        <aside className="md:col-span-4 md:col-start-9" aria-labelledby="next-heading">
          <div className="border-t-2 border-ink pt-6 md:sticky md:top-28">
            <h2 id="next-heading" className="type-heading text-2xl">
              What happens next
            </h2>
            <ol className="mt-5 space-y-5">
              {next.map((step, i) => (
                <li key={step} className="flex gap-4 text-base">
                  <span
                    aria-hidden
                    className="type-display grid size-8 shrink-0 place-items-center rounded-full bg-ink text-lg text-paper"
                  >
                    {i + 1}
                  </span>
                  <span className="pt-1">{step}</span>
                </li>
              ))}
            </ol>
            {site.publicEmail && (
              <p className="mt-8 text-base text-slate">
                Prefer email? Write to{" "}
                <a href={`mailto:${site.publicEmail}`} className="font-semibold text-ink underline underline-offset-4">
                  {site.publicEmail}
                </a>
                .
              </p>
            )}
          </div>
        </aside>
      </section>
    </PageTransition>
  );
}
