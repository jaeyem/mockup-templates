import { RevealGroup, RevealLine } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/button";
import { CaseCard } from "@/components/work/case-card";
import type { Project } from "@/lib/db/schema";

/** Case cards that stack as you scroll: each one is sticky, so the next slides up over it. */
export function SelectedWork({ projects, total }: { projects: Project[]; total: number }) {
  if (projects.length === 0) return null;
  return (
    <section aria-labelledby="work-heading" className="container-page section">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <div>
          <RevealGroup>
            <h2 id="work-heading" className="type-heading text-4xl">
              <RevealLine>Selected work</RevealLine>
            </h2>
          </RevealGroup>
          <p className="measure mt-4 text-muted">
            A few projects, start to finish. Each one began with a short message.
          </p>
        </div>
        <TextLink href="/work">All projects ({total})</TextLink>
      </div>
      <ul className="space-y-6">
        {projects.map((p, i) => (
          <li key={p.id} className="lg:sticky" style={{ top: `calc(var(--header-h) + 1.5rem + ${i * 0.75}rem)` }}>
            <CaseCard project={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
