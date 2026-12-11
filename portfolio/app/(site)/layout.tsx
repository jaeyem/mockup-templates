import { ScrollProgress } from "@/components/motion/scroll-progress";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MobileCta } from "@/components/site/mobile-cta";
import { RateProvider } from "@/components/site/region";
import { getSettings } from "@/lib/db/queries";
import { getUsdToAud } from "@/lib/exchange-rate";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, audRate] = await Promise.all([getSettings(), getUsdToAud()]);
  return (
    <RateProvider rate={audRate}>
      <SmoothScroll>
        <ScrollProgress />
        <a
          id="top"
          href="#main"
          className="sr-only z-50 rounded-full bg-accent px-5 py-2.5 font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Header
          availability={settings.availabilityOn ? settings.availabilityText : null}
          email={settings.contactEmail}
        />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer
          email={settings.contactEmail}
          socials={settings.socials}
          availability={settings.availabilityOn ? settings.availabilityText : null}
        />
        <MobileCta />
      </SmoothScroll>
    </RateProvider>
  );
}
