import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { AvailabilityBadge } from "@/components/site/availability-badge";
import { StartSignup } from "@/components/site/start-signup";
import { StudioStatus } from "@/components/site/studio-status";
import { googleCredentials } from "@/lib/auth/server";
import { getSettings } from "@/lib/db/queries";
import { bookingUrl } from "@/lib/studio-hours";

export const metadata: Metadata = {
  title: "Start a project",
  description:
    "Create a free account and tell us about your business in a few lines. We'll reply within one working day with a clear price and timeline.",
  alternates: { canonical: "/contact" },
};

const next = [
  "Create your account and confirm your email.",
  "Tell us what your business does and what you need, from your dashboard. A few lines is enough.",
  "We reply within one working day with a few questions, or a price and timeline if we have enough to go on.",
  "If it's a fit, we book a short call to agree the details. Nothing is built until you say yes.",
];

/**
 * Start a project, for visitors who aren't signed in (the proxy sends anyone signed in straight to the form in
 * their dashboard). The project form itself lives in the dashboard, so the request, our reply and the project
 * after it stay in one place.
 */
export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <PageTransition>
      <section className="container-page grid gap-14 pt-[clamp(3rem,7vw,6rem)] pb-[var(--section)] lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="type-display text-[clamp(3.5rem,1.5rem+8vw,8.5rem)]">Start a project</h1>
          <p className="measure mt-6 text-lg text-muted md:text-xl">
            First, a free account. Then tell us what your business does and what you need, and follow everything from
            our reply to launch in one place.
          </p>
          <div className="mt-12 max-w-[30rem]">
            <StartSignup googleEnabled={Boolean(googleCredentials())} />
          </div>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9" aria-labelledby="next-heading">
          <div className="space-y-10 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <div className="space-y-4">
              {settings.availabilityOn && <AvailabilityBadge text={settings.availabilityText} />}
              <StudioStatus />
            </div>
            <div className="border-t border-line pt-6">
              <h2 id="next-heading" className="text-xl font-medium">
                What happens next
              </h2>
              <ol className="mt-6 space-y-5">
                {next.map((step, i) => (
                  <li key={step} className="flex gap-4 text-base">
                    <span aria-hidden className="nums w-6 shrink-0 pt-0.5 text-sm text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            {bookingUrl && (
              <div className="border-t border-line pt-6">
                <h2 className="text-xl font-medium">Rather talk it through?</h2>
                <p className="mt-2 text-base text-muted">Pick a time that suits you for a 20-minute video call.</p>
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-lg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
                >
                  Book a call<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            )}
            {settings.contactEmail && (
              <div className="border-t border-line pt-6">
                <h2 className="text-xl font-medium">Just have a question?</h2>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="mt-3 inline-block text-lg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
                >
                  Write to us at {settings.contactEmail}
                </a>
              </div>
            )}
          </div>
        </aside>
      </section>
    </PageTransition>
  );
}
