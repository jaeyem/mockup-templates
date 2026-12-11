import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/dashboard/skeletons";
import { Empty, PageHeader } from "@/components/dashboard/ui";
import { SaveTemplateButton } from "@/components/site/save-template-button";
import { ButtonLink } from "@/components/ui/button";
import { requireClient } from "@/lib/auth/session";
import { mySavedTemplates } from "@/lib/db/workspace";

export const metadata: Metadata = { title: "Saved templates" };

export default function SavedPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={2} />}>
      <Saved />
    </Suspense>
  );
}

async function Saved() {
  const me = await requireClient();
  const saved = await mySavedTemplates(me);
  return (
    <div>
      <PageHeader title="Saved templates" description="Templates you hearted on the site. Pick one to start from." />
      {saved.length === 0 ? (
        <Empty title="Nothing saved yet" action={<ButtonLink href="/templates">Browse templates</ButtonLink>}>
          Tap the heart on any template to keep it here while you decide.
        </Empty>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map(({ template: t }) => (
            <li key={t.id} className="overflow-hidden rounded-card border border-line bg-surface">
              <Link href={`/templates/${t.slug}`} className="block aspect-[16/10] overflow-hidden bg-raised">
                <Image
                  src={t.previewImage}
                  alt={`${t.name} template`}
                  width={640}
                  height={400}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  className="size-full object-cover object-top"
                />
              </Link>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{t.name}</h2>
                    <p className="text-sm text-muted">{t.businessType}</p>
                  </div>
                  <SaveTemplateButton templateId={t.id} name={t.name} />
                </div>
                <ButtonLink href={`/dashboard/start?template=${t.slug}`} className="mt-4 w-full">
                  Use this template
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
