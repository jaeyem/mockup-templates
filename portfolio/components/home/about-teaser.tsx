import { TeamAvatars, type TeamCardMember } from "@/components/site/team";
import { TextLink } from "@/components/ui/button";

/** About, in short: the founders' faces, the story in one line, and the way to the full page. */
export function AboutTeaser({ team }: { team: TeamCardMember[] }) {
  return (
    <section aria-labelledby="about-heading" className="container-page section">
      <div className="grid gap-10 border-t border-line pt-12 lg:grid-cols-12 lg:items-end lg:pt-16">
        <div className="lg:col-span-7">
          <h2 id="about-heading" className="type-heading max-w-[18ch] text-4xl">
            A small team that answers its own messages.
          </h2>
        </div>
        <div className="lg:col-span-5">
          <TeamAvatars team={team} />
          <p className="measure mt-6 text-lg text-muted">
            We kept building projects nobody used, so now we only build websites that businesses actually need, and
            use every day.
          </p>
          <TextLink href="/about" className="mt-6 inline-block">
            Meet the team
          </TextLink>
        </div>
      </div>
    </section>
  );
}
