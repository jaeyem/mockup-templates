import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { BrandPanel } from "@/components/auth/brand-panel";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

/** Sign-in, sign-up and password pages: the form on the left, a quiet brand panel on the right (large screens). */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex min-w-0 flex-col px-[var(--gutter)] pt-6 pb-8">
        <header className="flex items-center justify-between gap-4">
          <Logo className="text-[0.95rem]" />
          <Link href="/" className="text-base text-muted transition-colors hover:text-fg">
            Back to the site
          </Link>
        </header>
        <main id="main" className="flex flex-1 items-center justify-center py-12">
          <AuthCard>{children}</AuthCard>
        </main>
        <footer className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link href="/privacy" className="transition-colors hover:text-fg">
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-fg">
            Terms of Service
          </Link>
        </footer>
      </div>
      <BrandPanel />
    </div>
  );
}
