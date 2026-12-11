import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { JsonLd } from "@/components/site/json-ld";
import { Markdown } from "@/components/site/markdown";
import { ShareButton } from "@/components/site/share-button";
import { ButtonLink } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { ProjectCover } from "@/components/work/project-cover";
import { RevealImage } from "@/components/work/reveal-image";
import { getPublishedProject, getPublishedProjects, getSettings } from "@/lib/db/queries";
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

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const settings = await getSettings();
  return (
    <PageTransition>
      <Suspense fallback={<CaseStudySkeleton />}>
        <CaseStudy params={params} />
      </Suspense>
      <ClosingCta
        email={settings.contactEmail}
        heading="Want something like this?"
        text="Tell us what your business needs. We'll reply within one working day with a clear price and timeline."
      />
    </PageTransition>
  );
}

/**
 * Shaped like the real page: back link, title, summary, then the big cover. At least a screen tall, so the
 * closing panel below stays out of view and nothing visible shifts when the case study streams in.
 */
function CaseStudySkeleton() {
  return (
    <div className="container-page min-h-svh pt-10 pb-16 md:pt-14" aria-busy="true" aria-label="Loading project">
      <div className="h-5 w-24 rounded-full bg-surface" />
      <div className="mt-10 h-5 w-32 rounded-full bg-surface" />
      <div className="mt-4 h-20 w-3/4 rounded-field bg-surface" />
      <div className="mt-6 h-6 w-1/2 rounded-full bg-surface" />
      <div className="mt-12 aspect-[16/9] rounded-card bg-surface" />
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
        <header className="container-page pt-10 md:pt-14">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 py-1 text-base text-muted transition-colors hover:text-fg"
          >
            <ArrowLeft aria-hidden strokeWidth={2} className="size-4" />
            All work
          </Link>
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-muted">{project.category}</p>
              <h1 className="type-display mt-3 text-[clamp(3rem,1.6rem+6vw,7rem)]">{project.title}</h1>
              <p className="measure mt-6 text-lg text-muted md:text-xl">{project.summary}</p>
            </div>
            <div className="flex flex-col gap-5 lg:col-span-4 lg:items-end lg:text-right">
              {project.resultStat && (
                <p className="max-w-[18ch] text-2xl leading-snug font-medium text-accent">{project.resultStat}</p>
              )}
              {project.liveUrl && (
                <ButtonLink href={project.liveUrl} target="_blank" rel="noopener noreferrer" variant="secondary">
                  Visit the live site
                  <ArrowUpRight aria-hidden strokeWidth={2} className="size-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </ButtonLink>
              )}
              <ShareButton
                title={`${project.title}: a case study by ${site.name}`}
                className="self-start lg:self-end"
              />
            </div>
          </div>
          <div className="mt-12 overflow-hidden rounded-card border border-line">
            <ProjectCover
              project={project}
              priority
              sizes="(min-width: 1280px) 1184px, 100vw"
              className="rounded-none"
            />
          </div>
        </header>

        <div className="container-page grid gap-12 py-[var(--section)] lg:grid-cols-12">
          <aside className="lg:order-2 lg:col-span-4 lg:col-start-9">
            <dl className="space-y-6 border-t border-line pt-6 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <div>
                <dt className="text-sm text-muted">Type of project</dt>
                <dd className="mt-1">{project.category}</dd>
              </div>
              {project.platform && (
                <div>
                  <dt className="text-sm text-muted">Built on</dt>
                  <dd className="mt-1">{project.platform}</dd>
                </div>
              )}
              {project.techStack.length > 0 && (
                <div>
                  <dt className="text-sm text-muted">Built with</dt>
                  <dd className="mt-2">
                    <ul className="flex flex-wrap gap-2">
                      {project.techStack.map((t) => (
                        <li key={t}>
                          <Tag>{t}</Tag>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </aside>
          <div className="lg:order-1 lg:col-span-8">
            <Markdown>{project.content}</Markdown>
          </div>
        </div>

        {project.gallery.length > 0 && (
          <section aria-labelledby="gallery-heading" className="container-page pb-[var(--section)]">
            <h2 id="gallery-heading" className="type-heading text-3xl">
              Gallery
            </h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {project.gallery.map((img) => (
                <li key={img.url}>
                  <figure>
                    <RevealImage className="overflow-hidden rounded-card border border-line">
                      <a href={img.url} className="block" target="_blank" rel="noopener noreferrer">
                        <div className="relative aspect-[16/10] bg-surface">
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
                    </RevealImage>
                    {img.alt && <figcaption className="mt-3 text-base text-muted">{img.alt}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        )}

        {next && (
          <nav aria-label="Next project" className="container-page pb-[var(--section)]">
            <Link href={`/work/${next.slug}`} className="group block border-t border-line pt-8">
              <span className="text-muted">Next project</span>
              <span className="type-heading mt-2 block text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] transition-colors duration-300 group-hover:text-accent">
                {next.title}
              </span>
            </Link>
          </nav>
        )}
      </article>
    </>
  );
}
