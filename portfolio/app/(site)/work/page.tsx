import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { PageIntro } from "@/components/site/page-intro";
import { WorkGrid } from "@/components/site/work-grid";
import { getPublishedProjects, getSettings } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Websites and web apps StudioVertix has built, from booking systems to online shops. See the problem, the build and the result.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const [projects, settings] = await Promise.all([getPublishedProjects(), getSettings()]);
  return (
    <PageTransition>
      <PageIntro title="Work">
        Sites and apps we&apos;ve built. Each one starts with the problem the business had and ends with what changed.
      </PageIntro>
      <section aria-label="Projects" className="container-page pb-[var(--section)]">
        <WorkGrid projects={projects} />
      </section>
      <ClosingCta email={settings.contactEmail} heading="Have a project in mind?" />
    </PageTransition>
  );
}
