import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PreviewShell } from "@/components/preview/preview-shell";
import { getPublishedTemplate, getPublishedTemplates } from "@/lib/db/queries";
import { previewTarget } from "@/lib/previews";
import { getHostedTemplateInfo } from "@/lib/template-host-manifest";

const EMPTY_SLUG = "__none__";

export async function generateStaticParams() {
  const templates = await getPublishedTemplates();
  const slugs = templates.filter((t) => previewTarget(t).kind === "internal").map((t) => ({ slug: t.slug }));
  return slugs.length ? slugs : [{ slug: EMPTY_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/preview/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const template = await getPublishedTemplate(slug);
  if (!template) return { title: "Preview not found", robots: { index: false } };
  return {
    title: `${template.name} template, live preview`,
    description: template.description,
    // The template page is the one to find in search; this is its full-screen demo.
    alternates: { canonical: `/templates/${template.slug}` },
    robots: { index: false, follow: true },
  };
}

export default function PreviewPage({ params }: PageProps<"/preview/[slug]">) {
  return (
    <Suspense fallback={<div className="h-dvh bg-canvas" aria-busy="true" aria-label="Loading the preview" />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: PageProps<"/preview/[slug]">["params"] }) {
  const { slug } = await params;
  if (slug === EMPTY_SLUG) notFound();
  const template = await getPublishedTemplate(slug);
  if (!template) notFound();
  const target = previewTarget(template);
  if (target.kind === "external") redirect(target.href);
  if (target.kind === "missing") notFound();
  // A template on the template host: its manifest names the fictional business for the address bars.
  const hostSlug = target.hosted ? new URL(target.src).pathname.split("/")[2] : undefined;
  const info = hostSlug ? await getHostedTemplateInfo(hostSlug) : null;
  return (
    <PreviewShell
      slug={template.slug}
      name={template.name}
      businessType={template.businessType}
      src={target.src}
      business={info?.business}
      themeColor={info?.themeColor}
    />
  );
}
