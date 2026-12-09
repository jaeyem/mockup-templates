import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { FinalCta } from "@/components/site/final-cta";
import { JsonLd } from "@/components/site/json-ld";
import { Markdown } from "@/components/site/markdown";
import { ProjectCover } from "@/components/site/project-card";
import { ButtonLink } from "@/components/ui/button";
import { getPublishedProject, getPublishedProjects } from "@/lib/db/queries";
import { site } from "@/lib/site";

/** Placeholder slug for builds with no published projects (Cache Components needs at least one). */
const EMPTY_SLUG = "__none__";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  if (projects.length === 0) return [{ slug: EMPTY_SLUG }];
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { type: "article", title: project.title, description: project.summary },
  };
}

export default function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <PageTransition>
      <Suspense fallback={<CaseStudySkeleton />}>
        <CaseStudy params={params} />
      </Suspense>
      <FinalCta
        heading="Want something like this?"
        text="Tell us what your business needs. We'll reply with a clear price and timeline, free and with no obligation."
      />
    </PageTransition>
  );
}

function CaseStudySkeleton() {
  return (
    <div className="container-page pt-8 pb-16 md:pt-12" aria-busy="true" aria-label="Loading project">
      <div className="h-6 w-24 rounded bg-steel-light" />
      <div className="mt-8 h-16 w-2/3 rounded bg-steel-light" />
      <div className="mt-4 h-6 w-1/2 rounded bg-steel-light" />
      <div className="mt-10 aspect-[16/10] rounded-screen bg-steel-light" />
    </div>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  if (slug === EMPTY_SLUG) notFound();
  const [project, all] = await Promise.all([getPublishedProject(slug), getPublishedProjects()]);
  if (!project) notFound();

  const index = all.findIndex((p) => p.slug === project.slug);
  const next = all.length > 1 ? all[(index + 1) % all.length] : null;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary,
          url: `${site.url}/work/${project.slug}`,
          creator: { "@type": "Organization", "@id": `${site.url}/#business`, name: site.name, url: site.url },
          ...(project.coverImage ? { image: new URL(project.coverImage, site.url).toString() } : {}),
          keywords: project.techStack.join(", "),
        }}
      />

      <article>
        <header className="container-page pt-8 md:pt-12">
          <Link href="/work" className="inline-block py-1 text-base font-semibold text-slate hover:text-ink">
            <span aria-hidden>‹ </span>All work
          </Link>
          <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <h1 className="type-display text-[clamp(2.75rem,7vw,5rem)]">{project.title}</h1>
              <p className="measure mt-4 text-lg text-slate md:text-xl">{project.summary}</p>
            </div>
            {project.liveUrl && (
              <div className="md:col-span-4 md:justify-self-end">
                <ButtonLink href={project.liveUrl} target="_blank" rel="noopener noreferrer" variant="dark">
                  Visit the live site
                  <span className="sr-only"> (opens in a new tab)</span>
                </ButtonLink>
              </div>
            )}
          </div>
          <div className="mt-10">
            <ProjectCover project={project} priority sizes="(min-width: 1200px) 1200px, 100vw" />
          </div>
        </header>

        <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
          <aside className="md:order-2 md:col-span-4 md:col-start-9">
            <dl className="space-y-6 border-t-2 border-ink pt-6 md:sticky md:top-28">
              <div>
                <dt className="text-sm font-semibold text-slate">Type of project</dt>
                <dd className="mt-1 font-semibold">{project.category}</dd>
              </div>
              {project.techStack.length > 0 && (
                <div>
                  <dt className="text-sm font-semibold text-slate">Built with</dt>
                  <dd className="mt-2">
                    <ul className="flex flex-wrap gap-2">
                      {project.techStack.map((t) => (
                        <li key={t} className="rounded-control border border-steel px-2.5 py-1 text-sm font-semibold">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {project.liveUrl && (
                <div>
                  <dt className="text-sm font-semibold text-slate">Live site</dt>
                  <dd className="mt-1">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold break-all underline underline-offset-4"
                    >
                      {project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </aside>

          <div className="md:order-1 md:col-span-8">
            <Markdown>{project.content}</Markdown>
          </div>
        </div>

        {project.gallery.length > 0 && (
          <section aria-labelledby="gallery-heading" className="container-page pb-16 md:pb-24">
            <h2 id="gallery-heading" className="type-heading text-3xl">
              Screens
            </h2>
            <ul className="mt-8 grid gap-8 md:grid-cols-2">
              {project.gallery.map((img) => (
                <li key={img.url}>
                  <figure>
                    <a href={img.url} className="block" target="_blank" rel="noopener noreferrer">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-screen border border-steel-light bg-steel-light">
                        <Image
                          src={img.url}
                          alt={img.alt}
                          fill
                          sizes="(min-width: 768px) 50vw, 100vw"
                          className="object-cover object-top"
                        />
                      </div>
                      <span className="sr-only"> (open full size in a new tab)</span>
                    </a>
                    {img.alt && <figcaption className="mt-2 text-base text-slate">{img.alt}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        )}

        {next && (
          <nav aria-label="Next project" className="container-page pb-16 md:pb-24">
            <Link href={`/work/${next.slug}`} className="group block border-t-2 border-ink pt-6">
              <span className="text-base font-semibold text-slate">Next project</span>
              <span className="type-display mt-1 block text-4xl group-hover:underline group-hover:decoration-signal-deep group-hover:decoration-4 group-hover:underline-offset-8 md:text-5xl">
                {next.title}
              </span>
            </Link>
          </nav>
        )}
      </article>
    </>
  );
}
