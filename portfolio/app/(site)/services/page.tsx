import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { Process } from "@/components/home/process";
import { ServicesList } from "@/components/home/services-list";
import { PageIntro } from "@/components/site/page-intro";
import { getServices, getSettings } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Business websites, ready-made templates, online booking, online shops and custom web apps, built for phones first.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  return (
    <PageTransition>
      <PageIntro title="Services">
        Everything we build is made for phones first, loads fast and makes it easy for customers to call, book or buy.
      </PageIntro>
      <ServicesList services={services} className="pt-0" />
      <Process />
      <ClosingCta email={settings.contactEmail} />
    </PageTransition>
  );
}
