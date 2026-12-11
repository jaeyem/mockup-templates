"use client";

import { useRouter } from "next/navigation";
import { TwoFactorSetup } from "@/components/auth/two-factor-setup";
import { ButtonLink } from "@/components/ui/button";

export function AdminTwoFactor({ alreadyOn }: { alreadyOn: boolean }) {
  const router = useRouter();
  if (alreadyOn) {
    return (
      <div className="space-y-5">
        <p className="text-lg">Two-factor is on for this account.</p>
        <ButtonLink href="/admin">Go to the admin</ButtonLink>
      </div>
    );
  }
  return (
    <TwoFactorSetup
      onDone={() => {
        router.replace("/admin");
        router.refresh();
      }}
    />
  );
}
