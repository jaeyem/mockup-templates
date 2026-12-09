import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { FinalCta } from "@/components/site/final-cta";
import { WorkGrid } from "@/components/site/work-grid";
import { getPublishedProjects } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Websites and web apps StudioVertix has built, from booking systems to online shops. See the problem, the build and the result.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const projects = await getPublishedProjects();
  return (
    <PageTransition>
      <section className="container-page pt-12 pb-20 md:pt-20 md:pb-28">
        <h1 className="type-display text-[clamp(3rem,8vw,5.5rem)]">Work</h1>
        <p className="measure mt-4 text-lg text-slate md:text-xl">
          Sites and apps we&apos;ve built. Each one starts with the problem the business had and ends with what changed.
        </p>
        <div className="mt-10">
          <WorkGrid projects={projects} />
        </div>
      </section>
      <FinalCta heading="Have a project in mind?" />
    </PageTransition>
  );
}
