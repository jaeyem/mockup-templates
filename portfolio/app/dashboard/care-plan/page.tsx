import { Check } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CareRequestForm } from "@/components/dashboard/care-request";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { requestStatusLabel } from "@/components/dashboard/revisions";
import { PageSkeleton } from "@/components/dashboard/skeletons";
import { PageHeader, Panel, Pill } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireClient } from "@/lib/auth/session";
import { getPricing } from "@/lib/db/queries";
import { myCarePlan, mySupportRequests } from "@/lib/db/workspace";
import { formatDay, formatUsd } from "@/lib/format";

export const metadata: Metadata = { title: "Care plan" };

export default function CarePlanPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CarePlan />
    </Suspense>
  );
}

async function CarePlan() {
  const me = await requireClient();
  const [plan, requests, pricing] = await Promise.all([myCarePlan(me), mySupportRequests(me), getPricing()]);
  const pkg = pricing.find((p) => p.billing === "monthly");
  const active = Boolean(plan?.isActive);

  return (
    <div>
      <PageHeader
        title="Care plan"
        description="Hosting, updates and small changes after launch, so the site stays current without you touching it."
        action={<Pill tone={active ? "success" : "neutral"}>{active ? "Active" : "Not active"}</Pill>}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="What's included">
          {pkg ? (
            <>
              <p className="nums text-2xl font-semibold">
                {formatUsd(pkg.priceUsd * 100)}
                <span className="text-base font-normal text-muted"> a month</span>
              </p>
              <ul className="mt-4 space-y-2.5">
                {pkg.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-base">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-accent" />
                    {f}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-base text-muted">Ask us for the current care plan details.</p>
          )}
          {active && plan && (
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
              <div>
                <dt className="text-sm text-muted">Started</dt>
                <dd className="nums mt-1 font-medium">{formatDay(plan.startedAt)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Renews</dt>
                <dd className="nums mt-1 font-medium">{formatDay(plan.renewsAt)}</dd>
              </div>
            </dl>
          )}
        </Panel>

        <Panel title={active ? "Request a change" : "Add the care plan"}>
          {active ? (
            <CareRequestForm />
          ) : (
            <>
              <p className="text-base text-muted">
                Your account doesn&apos;t have the care plan. Add it any time after launch; cancel with 30 days&apos;
                notice.
              </p>
              <ButtonLink href={pkg ? `/dashboard/start?package=${pkg.id}` : "/dashboard/start"} className="mt-5">
                Ask about the care plan
              </ButtonLink>
            </>
          )}
        </Panel>
      </div>

      {requests.length > 0 && (
        <Panel title="Your requests" className="mt-5">
          <ul className="-my-2 divide-y divide-line">
            {requests.map((r) => (
              <li key={r.id} className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <RelativeTime date={r.createdAt} className="text-sm text-muted" />
                  <Pill tone={r.status === "done" ? "success" : r.status === "open" ? "accent" : "fg"}>
                    {requestStatusLabel[r.status]}
                  </Pill>
                </div>
                <p className="mt-1 text-base whitespace-pre-wrap">{r.description}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
