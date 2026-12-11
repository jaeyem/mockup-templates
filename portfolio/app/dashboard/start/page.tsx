import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/ui";
import { PageSkeleton } from "@/components/dashboard/skeletons";
import { ContactForm, type ContactPrefill } from "@/components/site/contact-form";
import { requireClient } from "@/lib/auth/session";
import { getPricing, getPublishedTemplate } from "@/lib/db/queries";

export const metadata: Metadata = { title: "Start a project" };

const next = [
  "We read your request and look up your business.",
  "We reply within one working day with a few questions, or a price and timeline if we have enough to go on.",
  "If it's a fit, we book a short call to agree the details. Nothing is built until you say yes.",
];

/** "Start a project" on the site leads here once signed in, carrying ?template= or ?package= along. */
export default function StartProjectPage({ searchParams }: PageProps<"/dashboard/start">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StartProject searchParams={searchParams} />
    </Suspense>
  );
}

async function StartProject({ searchParams }: { searchParams: PageProps<"/dashboard/start">["searchParams"] }) {
  const me = await requireClient("/dashboard/start");
  const [params, pricing] = await Promise.all([searchParams, getPricing()]);
  const packages = pricing.map((p) => ({ id: p.id, name: p.name }));

  const prefill: ContactPrefill = {};
  if (typeof params.template === "string") {
    const t = await getPublishedTemplate(params.template);
    if (t) prefill.template = { id: t.id, slug: t.slug, name: t.name };
  }
  if (typeof params.package === "string") {
    const id = Number(params.package);
    if (packages.some((p) => p.id === id)) prefill.packageId = id;
  }

  return (
    <div>
      <PageHeader
        title="Start a project"
        description="Tell us what your business does and what you need. A few lines is enough, and we'll take it from there."
      />
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ContactForm account={{ name: me.name, email: me.email }} packages={packages} prefill={prefill} />
        </div>
        <aside className="lg:col-span-4" aria-labelledby="start-next-heading">
          <div className="rounded-card border border-line bg-surface p-6">
            <h2 id="start-next-heading" className="text-lg font-medium">
              What happens next
            </h2>
            <ol className="mt-5 space-y-4">
              {next.map((step, i) => (
                <li key={step} className="flex gap-4 text-base">
                  <span aria-hidden className="nums w-6 shrink-0 pt-0.5 text-sm text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
