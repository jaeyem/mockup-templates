import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { InquiryEditor } from "@/components/admin/inquiry-editor";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deleteInquiry } from "@/lib/actions/inquiries";
import { requireAdminPage } from "@/lib/auth";
import { getInquiryById } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Inquiry" };

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const q = await getInquiryById(id);
  if (!q) notFound();

  const details: [string, React.ReactNode][] = [
    ["Name", q.name],
    [
      "Email",
      <a key="e" href={`mailto:${q.email}`} className="underline underline-offset-4">
        {q.email}
      </a>,
    ],
    [
      "Phone",
      q.phone ? (
        <a key="p" href={`tel:${q.phone}`} className="underline underline-offset-4">
          {q.phone}
        </a>
      ) : (
        "Not given"
      ),
    ],
    ["Type of business", q.businessType],
    ["Needs", q.needs.join(", ")],
    ["Budget", q.budgetRange],
    ["Timeline", q.timeline],
    ["Received", <LocalTime key="t" iso={q.createdAt.toISOString()} />],
  ];

  return (
    <>
      <BackLink href="/admin/inquiries">All inquiries</BackLink>
      <AdminPageHeader
        title={q.businessName}
        action={
          <a
            href={`mailto:${q.email}?subject=${encodeURIComponent(`Your website for ${q.businessName}`)}`}
            className="rounded-control bg-ink px-4 py-2.5 text-base font-semibold text-paper"
          >
            Reply by email
          </a>
        }
      />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
            {details.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-base text-slate">{k}</dt>
                <dd className="text-base font-semibold break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <h2 className="type-heading mt-8 text-2xl">Message</h2>
          <p className="mt-2 rounded-control bg-paper p-4 text-base whitespace-pre-wrap">{q.message}</p>
        </div>
        <div className="lg:col-span-5">
          <InquiryEditor id={q.id} status={q.status} notes={q.notes} isRead={q.isRead} />
          <div className="mt-10 border-t border-steel-light pt-4">
            <DeleteButton label="Delete as spam" action={deleteInquiry.bind(null, q.id)} />
          </div>
        </div>
      </div>
    </>
  );
}
