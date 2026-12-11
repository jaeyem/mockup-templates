import type { Metadata } from "next";
import { StatusPage } from "@/components/site/status-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** The one page whose sign says closed. */
export default function NotFound() {
  return (
    <StatusPage
      sign="Closed: page not found"
      title="Nothing's open at this address."
      actions={
        <>
          <ButtonLink href="/" size="lg">
            Go to the home page
          </ButtonLink>
          <ButtonLink href="/templates" variant="secondary" size="lg">
            Browse templates
          </ButtonLink>
        </>
      }
    >
      The page may have moved, or the address has a typo. The rest of the street is open.
    </StatusPage>
  );
}
