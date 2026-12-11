import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { InquiryEditor } from "@/components/admin/inquiry-editor";
import { ConvertInquiry } from "@/components/admin/workspace/convert-inquiry";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { deleteInquiry } from "@/lib/actions/inquiries";
import { requireAdminPage } from "@/lib/auth/session";
import { getInquiryById } from "@/lib/db/admin-queries";
import { projectForInquiry } from "@/lib/db/admin-workspace";
import { getDb, hasDatabase } from "@/lib/db/client";
import { pricingPackages, user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { site } from "@/lib/site";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Inquiry" };

const link = "underline decoration-line-strong underline-offset-4 hover:decoration-accent";

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const row = await getInquiryById(id);
  if (!row) notFound();
  const { inquiry: q, packageName, templateName, templateSlug } = row;
  const who = q.businessName ?? q.name;
  const db = await getDb();
  const [project, packages, [existingUser]] = await Promise.all([
    projectForInquiry(q.id),
    db.select({ id: pricingPackages.id, name: pricingPackages.name }).from(pricingPackages),
    db.select({ id: user.id, role: user.role }).from(user).where(eq(user.email, q.email.trim().toLowerCase())),
  ]);

  // Only the answers the person gave; optional fields left empty are skipped.
  const details = (
    [
      ["Name", q.name],
      [
        "Email",
        <a key="e" href={`mailto:${q.email}`} className={link}>
          {q.email}
        </a>,
      ],
      [
        "Phone",
        q.phone && (
          <a key="p" href={`tel:${q.phone}`} className={link}>
            {q.phone}
          </a>
        ),
      ],
      ["Business", q.businessName],
      ["Type of business", q.businessType],
      [
        "Template",
        templateName && templateSlug && (
          <Link key="t" href={`/templates/${templateSlug}`} className={link}>
            {templateName}
          </Link>
        ),
      ],
      ["Package", packageName],
      ["Needs", q.needs.length > 0 && q.needs.join(", ")],
      ["Budget", q.budgetRange],
      ["Timeline", q.timeline],
      ["Received", <LocalTime key="r" iso={q.createdAt.toISOString()} />],
    ] as [string, React.ReactNode][]
  ).filter(([, v]) => Boolean(v));

  const subject = q.businessName ? `Your website for ${q.businessName}` : `Your project with ${site.name}`;

  return (
    <>
      <BackLink href="/admin/inquiries">All inquiries</BackLink>
      <AdminPageHeader
        title={who}
        action={
          <a href={`mailto:${q.email}?subject=${encodeURIComponent(subject)}`} className={buttonClasses()}>
            Reply by email
          </a>
        }
      />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
            {details.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-base text-muted">{k}</dt>
                <dd className="text-base break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-10 text-xl font-medium">Message</h2>
          <p className="mt-3 rounded-card border border-line bg-surface p-5 text-base whitespace-pre-wrap">
            {q.message}
          </p>
        </div>
        <div className="space-y-8 lg:col-span-5">
          {project ? (
            <div className="rounded-card border border-line bg-surface p-5">
              <h2 className="text-xl font-medium">Project</h2>
              <p className="mt-1 text-base">
                This inquiry became{" "}
                <Link href={`/admin/client-projects/${project.id}`} className={link}>
                  {project.title}
                </Link>
                .
              </p>
            </div>
          ) : existingUser?.role === "admin" ? null : (
            <ConvertInquiry
              inquiryId={q.id}
              defaultTitle={`${q.businessName ?? q.name} website`}
              packageId={q.packageId}
              packages={packages}
              hasAccount={Boolean(existingUser)}
            />
          )}
          <InquiryEditor id={q.id} status={q.status} notes={q.notes} isRead={q.isRead} />
          <div className="mt-10 border-t border-line pt-4">
            <DeleteButton label="Delete as spam" action={deleteInquiry.bind(null, q.id)} />
          </div>
        </div>
      </div>
    </>
  );
}
