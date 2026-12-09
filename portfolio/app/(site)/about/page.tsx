import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { Process } from "@/components/home/process";
import { VertexMark } from "@/components/site/logo";
import { PageIntro } from "@/components/site/page-intro";
import { Testimonials } from "@/components/site/testimonials";
import { getSettings, getVisibleTestimonials } from "@/lib/db/queries";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} is a small web studio that builds websites and web apps for businesses getting online for the first time.`,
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
    title: "You own everything",
    text: "Your domain, your hosting account, your content. If you ever leave, you take it all with you.",
  },
  {
    title: "Made to last",
    text: "We build with the same modern tools large companies use, so your site stays fast, secure and easy to grow.",
  },
];

export default async function AboutPage() {
  const [settings, testimonials] = await Promise.all([getSettings(), getVisibleTestimonials()]);
  return (
    <PageTransition>
      <PageIntro title="About">
        {site.name} is a small web studio for businesses that don&apos;t have a website yet, or have one that no longer
        works for them.
      </PageIntro>

      <section aria-labelledby="story-heading" className="container-page pb-[var(--section)]">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* PLACEHOLDER: swap this frame for a real photo of the studio or team. */}
          <div
            className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-card border border-line bg-surface lg:col-span-5"
            role="img"
            aria-label="Photo placeholder for the StudioVertix team"
          >
            <VertexMark className="h-16 opacity-80" />
            <p className="absolute bottom-4 left-4 text-sm text-muted">Team photo goes here (placeholder)</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 id="story-heading" className="type-heading text-4xl">
              Why we started
            </h2>
            {/* PLACEHOLDER story: replace with the studio's real one. */}
            <div className="measure mt-6 space-y-4 text-lg text-muted">
              <p>
                Walk down any main street and you&apos;ll find great businesses that are almost invisible online: a café
                with a queue out the door and no menu on Google, a salon booked through text messages, a repair shop
                that only exists on a flyer.
              </p>
              <p>
                Most of them aren&apos;t short of customers who&apos;d find them. They&apos;re short of a website that
                was quick to make, cheap to run and easy to change. That&apos;s what we build.
              </p>
              <p className="text-sm">(Placeholder story: replace it with your own.)</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles-heading" className="container-page pb-[var(--section)]">
        <h2 id="principles-heading" className="type-heading text-4xl">
          How we work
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
