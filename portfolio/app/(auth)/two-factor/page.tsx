import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthSkeleton } from "@/components/auth/redirect-if-signed-in";
import { TwoFactorForm } from "@/components/auth/two-factor-form";

export const metadata: Metadata = { title: "Two-step check" };

export default function TwoFactorPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <TwoFactorForm />
    </Suspense>
  );
}
