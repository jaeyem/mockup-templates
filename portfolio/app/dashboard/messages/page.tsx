import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/dashboard/skeletons";
import { Empty, PageHeader, Pill } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireClient } from "@/lib/auth/session";
import { myProjects, myUnreadByProject } from "@/lib/db/workspace";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={2} />}>
      <Messages />
    </Suspense>
  );
}

async function Messages() {
  const me = await requireClient();
  const [projects, unread] = await Promise.all([myProjects(me), myUnreadByProject(me)]);
  // One project, one thread: go straight to it.
  if (projects.length === 1) redirect(`/dashboard/messages/${projects[0].id}`);
  return (
    <div>
      <PageHeader title="Messages" description="One conversation per project, with everyone on our team." />
      {projects.length === 0 ? (
        <Empty title="No conversations yet" action={<ButtonLink href="/dashboard/start">Start a project</ButtonLink>}>
          Each project gets its own conversation with our team. Until then, a project request or an email reaches us.
        </Empty>
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line bg-surface">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/dashboard/messages/${p.id}`}
                className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-raised/50"
              >
                <span className="font-medium">{p.title}</span>
                {(unread.get(p.id) ?? 0) > 0 && <Pill tone="accent">{unread.get(p.id)} new</Pill>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
