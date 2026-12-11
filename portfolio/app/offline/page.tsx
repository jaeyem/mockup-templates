import type { Metadata } from "next";
import { StatusPage } from "@/components/site/status-page";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = { title: "You're offline", robots: { index: false } };

/**
 * Served by public/sw.js in place of any page that can't load because the device has no connection.
 * It may be shown at another page's address, so "Try again" reloads whatever address that is. Plain
 * links only: the page has to work from the cache, without scripts.
 */
export default function OfflinePage() {
  return (
    <StatusPage
      sign="No connection"
      dot="warn"
      title="You're offline."
      actions={
        <a href="" className={buttonClasses({ size: "lg" })}>
          Try again
        </a>
      }
    >
      This page needs the internet, and your device isn&apos;t connected right now. Check your Wi-Fi or mobile signal,
      then try again.
    </StatusPage>
  );
}
