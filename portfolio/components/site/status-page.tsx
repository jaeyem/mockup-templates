import type { ReactNode } from "react";
import { Logo } from "@/components/site/logo";
import { cn } from "@/lib/utils";

/**
 * The frame for "not found", "something broke" and "you're offline": the shop-sign pill, a big
 * headline, one line on what to do, and the ways out. `dot` colors the sign's light.
 */
export function StatusPage({
  sign,
  dot = "off",
  title,
  children,
  actions,
}: {
  sign: string;
  dot?: "off" | "warn";
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <main id="main" className="container-page flex flex-1 flex-col py-8">
      <Logo className="w-fit text-base" />
      <div className="flex flex-1 flex-col justify-center py-20">
        <p className="inline-flex w-fit items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm">
          <span aria-hidden className={cn("size-2 rounded-full", dot === "warn" ? "bg-accent" : "bg-line-strong")} />
          {sign}
        </p>
        <h1 className="type-display mt-8 max-w-[12ch] text-[clamp(3.5rem,1.5rem+8vw,8.5rem)]">{title}</h1>
        <div className="measure mt-6 text-lg text-muted">{children}</div>
        <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
      </div>
    </main>
  );
}
