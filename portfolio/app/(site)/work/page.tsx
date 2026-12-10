import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { PageIntro } from "@/components/site/page-intro";
import { WorkGrid } from "@/components/site/work-grid";
import { getPublishedProjects, getSettings } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Work",
  description: "Client projects by StudioVertix: the problem each business had, what we built and what changed.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const [projects, settings] = await Promise.all([getPublishedProjects(), getSettings()]);
  return (
    <PageTransition>
      <PageIntro title="Work">
        {projects.length > 0
          ? "Sites and apps we've built. Each one starts with the problem the business had and ends with what changed."
          : "We're taking on our first client projects now. Each one gets a case study here when it goes live."}
      </PageIntro>
      <section aria-label="Projects" className="container-page pb-[var(--section)]">
        <WorkGrid projects={projects} />
      </section>
      <ClosingCta email={settings.contactEmail} heading="Have a project in mind?" />
    </PageTransition>
  );
}
