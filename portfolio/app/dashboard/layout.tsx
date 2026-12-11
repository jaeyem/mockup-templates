import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { DashboardSkeleton } from "@/components/dashboard/skeletons";
import { requireClient } from "@/lib/auth/session";
import { myBadgeCounts, myNotifications, myUnreadNotificationCount } from "@/lib/db/workspace";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Dashboard" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const me = await requireClient();
  const [badges, notifications, unread] = await Promise.all([
    myBadgeCounts(me),
    myNotifications(me.id),
    myUnreadNotificationCount(me.id),
  ]);
  return (
    <DashboardShell
      user={{ name: me.name, email: me.email, image: me.image, businessName: me.businessName }}
      badges={{ unreadMessages: badges.unreadMessages, unpaidInvoices: badges.unpaidInvoices }}
      notifications={notifications.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        href: n.href,
        readAt: n.readAt?.toISOString() ?? null,
        createdAt: n.createdAt.toISOString(),
      }))}
      unreadNotifications={unread}
    >
      {children}
    </DashboardShell>
  );
}
