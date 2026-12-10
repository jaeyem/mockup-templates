import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { Process } from "@/components/home/process";
import { JsonLd, aboutJsonLd } from "@/components/site/json-ld";
import { PageIntro } from "@/components/site/page-intro";
import { FounderCard } from "@/components/site/team";
import { Testimonials } from "@/components/site/testimonials";
import { topBlur } from "@/lib/blur";
import { getSettings, getTeam, getVisibleTestimonials } from "@/lib/db/queries";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} is a small team of developers building websites and web apps for small businesses in the US and Australia.`,
  alternates: { canonical: "/about" },
};

const principles = [
  {
    title: "You talk to the builders",
    text: "The people you message are the people building your site. Nothing gets lost between a salesperson and a developer.",
  },
  {
    title: "Plain language, fixed prices",
    text: "We explain choices in terms of your customers, not technology. The price is fixed in writing before we start.",
  },
  {
    title: "You own your site",
    text: "Your domain, your hosting account, your content. Once it's paid for, the finished site is yours to keep or move.",
  },
  {
    title: "Made to last",
    text: "We build with the same modern tools large companies use, so your site stays fast, secure and easy to grow.",
  },
];

export default async function AboutPage() {
  const [settings, testimonials, members] = await Promise.all([getSettings(), getVisibleTestimonials(), getTeam()]);
  const team = await Promise.all(members.map(async (m) => ({ ...m, blur: await topBlur(m.photo, 0.8) })));

  return (
    <PageTransition>
      <JsonLd data={aboutJsonLd(members)} />
      <PageIntro title="About">
        {site.name} is a small team of developers. We build websites for small businesses in the United States and
        Australia.
      </PageIntro>

      <section aria-labelledby="story-heading" className="container-page pb-[var(--section)]">
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-12 lg:items-start">
          {team.length > 0 && (
            <div className="lg:col-span-5">
              <h2 className="sr-only">The team</h2>
              <ul className="grid max-w-[34rem] grid-cols-1 gap-8 min-[460px]:grid-cols-2 min-[460px]:gap-5">
                {team.map((m, i) => (
                  <li key={m.id} className="max-w-[17rem]">
                    <FounderCard member={m} priority={i < 2} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={team.length > 0 ? "lg:col-span-6 lg:col-start-7 lg:pt-2" : "lg:col-span-8"}>
            <h2 id="story-heading" className="type-heading text-4xl">
              Why we started {site.name}
            </h2>
            <div className="measure mt-6 space-y-5 text-lg text-muted">
              <p>
                We&apos;ve always loved building websites and web apps. But we noticed something: a lot of what we built
                just sat there, unused. Building for the sake of building wasn&apos;t productive, and it wasn&apos;t
                helping anyone.
              </p>
              <p>
                So we turned it around. Now we build websites for businesses that actually need them: real sites for
                real customers, doing real work every day. Every project we take on gets used, and that&apos;s what
                keeps us building.
              </p>
            </div>
            <p className="measure mt-10 border-t border-line pt-6 text-lg">
              <span className="font-medium">How we work: </span>
              <span className="text-muted">
                we&apos;re a small team, so you talk directly to the developers building your site. The price is clear
                and agreed in writing before we start, with no surprises later.
              </span>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles-heading" className="container-page pb-[var(--section)]">
        <h2 id="principles-heading" className="type-heading text-4xl">
          What you can count on
        </h2>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-2">
          {principles.map((p) => (
            <li key={p.title} className="bg-canvas p-6 md:p-8">
              <h3 className="text-xl font-medium">{p.title}</h3>
              <p className="mt-3 text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <Testimonials items={testimonials} />
      <Process />
      <ClosingCta email={settings.contactEmail} />
    </PageTransition>
  );
}
