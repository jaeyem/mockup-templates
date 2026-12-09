import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { VertexMark } from "@/components/site/logo";
import { signOutAction } from "@/lib/actions/session";

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-concrete md:grid md:grid-cols-[15rem_1fr]">
      <aside className="on-dark flex flex-col gap-4 bg-ink p-4 text-paper md:sticky md:top-0 md:h-dvh md:gap-8 md:p-6">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="type-heading flex items-center gap-2.5 text-2xl">
            <VertexMark className="h-5" />
            Admin
          </Link>
          <div className="flex gap-4 text-sm md:hidden">
            <Link href="/" className="text-steel-light hover:text-paper">
              View site
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="text-steel-light hover:text-paper">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <Suspense fallback={<div className="h-10 md:h-52" />}>
          <AdminNav />
        </Suspense>
        <div className="mt-auto hidden space-y-2 text-base md:block">
          <Link href="/" className="block text-steel-light hover:text-paper">
            View site
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="text-steel-light hover:text-paper">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-5 md:p-10">
        <Suspense fallback={<p className="text-slate">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
