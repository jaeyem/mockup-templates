"use client";

import { Laptop } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { Pill } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { revokeSessionById } from "@/lib/actions/sessions";
import { authClient } from "@/lib/auth/client";

export type Device = { id: string; label: string; signedInAt: string; lastActiveAt: string; current: boolean };

export function DeviceList({ devices }: { devices: Device[] }) {
  const router = useRouter();
  const [shown, removeShown] = useOptimistic(devices, (list, id: string | "others") =>
    id === "others" ? list.filter((d) => d.current) : list.filter((d) => d.id !== id),
  );
  const [, startTransition] = useTransition();
  const [everywhere, setEverywhere] = useState(false);
  const others = shown.filter((d) => !d.current).length;

  function revoke(device: Device) {
    startTransition(async () => {
      removeShown(device.id);
      const result = await revokeSessionById(device.id);
      if (!result.ok) toast.error(result.message ?? "That device couldn't be signed out.");
      else toast.success(`Signed out of ${device.label}`);
      router.refresh();
    });
  }

  function revokeOthers() {
    startTransition(async () => {
      removeShown("others");
      const { error } = await authClient.revokeOtherSessions();
      if (error) toast.error("Your other devices couldn't be signed out. Try again.");
      else toast.success("Signed out of your other devices");
      router.refresh();
    });
  }

  async function signOutEverywhere() {
    setEverywhere(true);
    await authClient.revokeSessions();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {shown.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <Laptop aria-hidden className="size-5 shrink-0 text-muted" />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-base font-medium">
                {d.label}
                {d.current && <Pill tone="accent">This device</Pill>}
              </p>
              <p className="text-sm text-muted">
                {d.current ? (
                  <>
                    Signed in <RelativeTime date={d.signedInAt} />
                  </>
                ) : (
                  <>
                    Last active <RelativeTime date={d.lastActiveAt} />
                  </>
                )}
              </p>
            </div>
            {!d.current && (
              <Button type="button" variant="secondary" onClick={() => revoke(d)} aria-label={`Sign out of ${d.label}`}>
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        {others > 0 && (
          <Button type="button" variant="secondary" onClick={revokeOthers}>
            Sign out of other devices
          </Button>
        )}
        <Button type="button" variant="ghost" loading={everywhere} onClick={signOutEverywhere}>
          Sign out everywhere, including here
        </Button>
      </div>
    </div>
  );
}
