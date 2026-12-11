"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/site/status-page";
import { Button, ButtonLink } from "@/components/ui/button";

/** Any page that fails to render. Says what to try, and gives the reference our logs know it by. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      sign="Back in a moment"
      dot="warn"
      title="This page didn't load."
      actions={
        <>
          <Button size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <ButtonLink href="/" variant="secondary" size="lg">
            Go to the home page
          </ButtonLink>
        </>
      }
    >
      <p>Something went wrong on our side. Trying again usually fixes it; if it doesn&apos;t, let us know.</p>
      {digest && <p className="mt-3 text-sm">Reference: {digest}</p>}
    </StatusPage>
  );
}
