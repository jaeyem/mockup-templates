import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { VertexMark } from "@/components/site/logo";
import { signOutAction } from "@/lib/actions/session";

const quiet = "text-muted transition-colors duration-150 hover:text-fg";

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-canvas md:grid md:grid-cols-[15rem_1fr]">
      <aside className="flex flex-col gap-4 border-line bg-surface p-4 max-md:border-b md:sticky md:top-0 md:h-dvh md:gap-8 md:border-r md:p-6">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5 text-xl font-semibold">
            <VertexMark className="h-5" />
            Admin
          </Link>
          <div className="flex gap-4 text-sm md:hidden">
            <Link href="/" className={quiet}>
              View site
            </Link>
            <form action={signOutAction}>
              <button type="submit" className={quiet}>
                Sign out
              </button>
            </form>
          </div>
        </div>
        <Suspense fallback={<div className="h-10 md:h-80" />}>
          <AdminNav />
        </Suspense>
        <div className="mt-auto hidden space-y-2 text-base md:block">
          <Link href="/" className={`block ${quiet}`}>
            View site
          </Link>
          <form action={signOutAction}>
            <button type="submit" className={quiet}>
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-5 md:p-10">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
