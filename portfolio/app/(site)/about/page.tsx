import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { FinalCta } from "@/components/site/final-cta";
import { TextLink } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} is a web studio that builds websites for local businesses getting online for the first time.`,
  alternates: { canonical: "/about" },
};

const howWeWork = [
  {
    title: "One point of contact",
    text: "The people you talk to are the people building your site. Nothing gets lost between a salesperson and a developer.",
  },
  {
    title: "Plain language",
    text: "We explain choices in terms of your customers and your business, not technology. If something costs extra, you'll know why before you agree to it.",
  },
  {
    title: "Built to last",
    text: "Your site is built with the same modern tools that large companies use, so it stays fast, secure and easy to grow.",
  },
];

export default function AboutPage() {
  return (
    <PageTransition>
      <section className="container-page grid gap-12 pt-12 pb-20 md:grid-cols-12 md:pt-20 md:pb-28">
        <div className="md:col-span-7">
          <h1 className="type-display text-[clamp(3rem,8vw,5.5rem)]">About {site.name}</h1>
          <div className="measure mt-6 space-y-5 text-lg md:text-xl">
            <p>
              {site.name} is a small web studio. We build websites for businesses that don&apos;t have one yet: the
              plumber everyone recommends but nobody can find online, the cleaner still taking every booking by text,
              the shop that sells only through social media.
            </p>
            <p className="text-slate">
              {/* PLACEHOLDER: replace with the studio's own story. */}
              Placeholder: tell the studio&apos;s story here. Where you&apos;re based, who&apos;s behind it, and why you
              like working with local businesses. Two or three sentences is enough.
            </p>
          </div>
          <TextLink href="/work" className="mt-6">
            See what we&apos;ve built
          </TextLink>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          {/* PLACEHOLDER: swap for a real photo with next/image: the team, the workspace, or you at work. */}
          <div className="grid aspect-[4/5] place-items-center rounded-screen border-2 border-dashed border-steel bg-concrete p-6 text-center text-base text-slate">
            Placeholder: a photo of the team or the studio goes here
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="bg-concrete">
        <div className="container-page py-20 md:py-28">
          <h2 id="how-heading" className="type-display text-4xl md:text-5xl">
            How we work
          </h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-3">
            {howWeWork.map((item) => (
              <li key={item.title} className="border-t-2 border-ink pt-4">
                <h3 className="type-heading text-2xl">{item.title}</h3>
                <p className="mt-2 text-base text-slate">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta heading="Let's talk about your business." />
    </PageTransition>
  );
}
