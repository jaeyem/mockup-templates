import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { FinalCta } from "@/components/site/final-cta";
import { TextLink } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} is a full-stack developer who builds websites and web apps for businesses getting online for the first time.`,
  alternates: { canonical: "/about" },
};

const howIWork = [
  {
    title: "You talk to me, not a team",
    text: "The person you call is the person building your site. Nothing gets lost between a salesperson and a developer.",
  },
  {
    title: "Plain language",
    text: "I explain choices in terms of your customers and your business, not technology. If something costs extra, you'll know why before you agree to it.",
  },
  {
    title: "Built to last",
    text: "I use the same modern tools that large companies use, so your site stays fast, secure and easy to grow.",
  },
];

export default function AboutPage() {
  return (
    <PageTransition>
      <section className="container-page grid gap-12 pt-12 pb-20 md:grid-cols-12 md:pt-20 md:pb-28">
        <div className="md:col-span-7">
          <h1 className="type-display text-[clamp(3rem,8vw,5.5rem)]">Hi, I&apos;m Kennely.</h1>
          <div className="measure mt-6 space-y-5 text-lg md:text-xl">
            <p>
              I&apos;m a full-stack developer. I build websites and web apps for businesses that don&apos;t have one
              yet: the café with a loyal crowd but no menu online, the clinic still booking every appointment by phone,
              the shop that sells only through social media.
            </p>
            <p className="text-slate">
              {/* PLACEHOLDER: replace with your own story. */}
              Placeholder: tell your story here. Where you&apos;re based, how you got into building websites, and why
              you like working with small businesses. Two or three sentences is enough.
            </p>
          </div>
          <TextLink href="/work" className="mt-6">
            See what I&apos;ve built
          </TextLink>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          {/* PLACEHOLDER: swap for a real photo with next/image. A friendly, well-lit headshot builds trust. */}
          <div className="grid aspect-[4/5] place-items-center rounded-screen border-2 border-dashed border-steel bg-paper p-6 text-center text-base text-slate">
            Placeholder: your photo goes here
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="bg-paper">
        <div className="container-page py-20 md:py-28">
          <h2 id="how-heading" className="type-display text-4xl md:text-5xl">
            How I work
          </h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-3">
            {howIWork.map((item) => (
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
