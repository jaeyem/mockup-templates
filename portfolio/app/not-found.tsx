import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="container-page flex flex-1 flex-col justify-center py-24">
      <Link href="/" className="type-heading text-xl">
        {site.name}
      </Link>
      <h1 className="type-display mt-10 text-[clamp(3rem,9vw,5.5rem)]">This page isn&apos;t here.</h1>
      <p className="measure mt-4 text-lg text-slate">
        It may have moved, or the address has a typo. Try one of these instead.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <ButtonLink href="/">Go to the home page</ButtonLink>
        <TextLink href="/templates">Browse the designs</TextLink>
      </div>
    </main>
  );
}
