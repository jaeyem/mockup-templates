import Image from "next/image";
import type { TeamMember } from "@/lib/db/schema";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export type TeamCardMember = TeamMember & { blur?: string };

const alt = (m: TeamMember) => `${m.name}, ${m.role} at ${site.name}`;

/**
 * One founder: a small 4:5 portrait with a 1px border, then name, role and an optional note.
 * On hover the photo eases up to 103% inside its frame and the border warms toward the accent.
 */
export function FounderCard({ member, priority = false }: { member: TeamCardMember; priority?: boolean }) {
  return (
    <figure className="group">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card border border-line bg-surface transition-colors duration-300 ease-[var(--ease-out)] group-hover:border-accent/60">
        {member.photo ? (
          <Image
            src={member.photo}
            alt={alt(member)}
            fill
            sizes="(min-width: 1024px) 15rem, (min-width: 640px) 40vw, 80vw"
            placeholder={member.blur ? "blur" : "empty"}
            blurDataURL={member.blur}
            priority={priority}
            className="object-cover transition-[scale] duration-600 ease-[var(--ease-out)] group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <div aria-hidden className="absolute inset-0 grid place-items-center text-4xl text-muted">
            {member.name.slice(0, 1)}
          </div>
        )}
      </div>
      <figcaption className="mt-4">
        <p className="text-lg font-medium">{member.name}</p>
        <p className="text-base text-muted">{member.role}</p>
        {member.shortBio && <p className="mt-2 text-base text-muted">{member.shortBio}</p>}
      </figcaption>
    </figure>
  );
}

/** The team as small overlapping round photos, for the home page. Names are in the alt text. */
export function TeamAvatars({ team, className }: { team: TeamCardMember[]; className?: string }) {
  const shown = team.filter((m) => m.photo);
  if (shown.length === 0) return null;
  return (
    <ul className={cn("flex", className)}>
      {shown.map((m, i) => (
        <li
          key={m.id}
          className={cn(
            "relative size-16 overflow-hidden rounded-full border-2 border-canvas bg-surface md:size-[4.5rem]",
            i > 0 && "-ml-4",
          )}
        >
          <Image
            src={m.photo!}
            alt={alt(m)}
            fill
            sizes="72px"
            placeholder={m.blur ? "blur" : "empty"}
            blurDataURL={m.blur}
            className="object-cover object-[50%_25%]"
          />
        </li>
      ))}
    </ul>
  );
}
