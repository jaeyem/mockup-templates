import type { ReactNode } from "react";

/** The top of an inner page: a big title and a short intro, left-aligned. */
export function PageIntro({ title, children, aside }: { title: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <header className="container-page pt-[clamp(3rem,7vw,6rem)] pb-[clamp(3rem,6vw,5rem)]">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <h1 className="type-display text-[clamp(3.5rem,1.5rem+8vw,8.5rem)]">{title}</h1>
          {children && <div className="measure mt-6 text-lg text-muted md:text-xl">{children}</div>}
        </div>
        {aside && <div className="lg:col-span-4 lg:justify-self-end">{aside}</div>}
      </div>
    </header>
  );
}
