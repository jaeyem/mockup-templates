"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { adminInput } from "@/components/admin/ui";
import { uploadHandlersFor } from "@/components/admin/workspace/upload-handlers";
import { Thread, type ThreadMessage } from "@/components/dashboard/thread";
import { Button } from "@/components/ui/button";
import {
  markClientMessagesRead,
  resendInvite,
  setCarePlan,
  setInvoiceStatus,
  teamSendMessage,
  updateRequestStatus,
} from "@/lib/actions/admin-workspace";
import type { StorageInfo } from "@/lib/upload-client";

type RequestStatus = "open" | "in_progress" | "done";

/** Changes a revision or support request's status straight away; the client is notified. */
export function RequestStatusSelect({ id, status, label }: { id: number; status: RequestStatus; label: string }) {
  const router = useRouter();
  const [shown, setShown] = useOptimistic(status);
  const [, startTransition] = useTransition();
  return (
    <select
      aria-label={`Status of ${label}`}
      value={shown}
      onChange={(e) => {
        const next = e.target.value as RequestStatus;
        startTransition(async () => {
          setShown(next);
          const result = await updateRequestStatus(id, next);
          if (!result.ok) toast.error(result.message);
          else toast.success(result.message ?? "Saved");
          router.refresh();
        });
      }}
      className={`${adminInput} w-auto py-1.5 text-sm`}
    >
      <option value="open">Received</option>
      <option value="in_progress">In progress</option>
      <option value="done">Done</option>
    </select>
  );
}

export function InvoiceActions({
  id,
  number,
  status,
}: {
  id: number;
  number: string;
  status: "due" | "paid" | "void";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const run = (next: "paid" | "void" | "due", confirmText?: string) => {
    if (confirmText && !confirm(confirmText)) return;
    startTransition(async () => {
      const result = await setInvoiceStatus(id, next);
      if (!result.ok) toast.error(result.message);
      else toast.success(`${number}: ${result.message?.toLowerCase()}`);
      router.refresh();
    });
  };
  return (
    <div className="flex flex-wrap gap-2">
      {status === "due" && (
        <>
          <Button
            type="button"
            variant="secondary"
            loading={pending}
            onClick={() => run("paid")}
            className="h-9 px-4 text-sm"
          >
            Mark paid
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() => run("void", `Void ${number}? It stays on record but no longer needs paying.`)}
            className="text-sm"
          >
            Void
          </Button>
        </>
      )}
      {status !== "due" && (
        <Button type="button" variant="ghost" disabled={pending} onClick={() => run("due")} className="text-sm">
          Mark unpaid
        </Button>
      )}
    </div>
  );
}

export function CarePlanControl({
  clientId,
  isActive,
  renewsAt,
}: {
  clientId: string;
  isActive: boolean;
  renewsAt: string;
}) {
  const router = useRouter();
  const [on, setOn] = useState(isActive);
  const [date, setDate] = useState(renewsAt);
  const [pending, startTransition] = useTransition();
  const save = (nextOn: boolean, nextDate: string) =>
    startTransition(async () => {
      const result = await setCarePlan({ clientId, isActive: nextOn, renewsAt: nextDate });
      if (!result.ok) {
        toast.error(result.message);
        setOn(isActive);
      } else toast.success(result.message ?? "Saved");
      router.refresh();
    });
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-3 text-base">
        <input
          type="checkbox"
          checked={on}
          disabled={pending}
          onChange={(e) => {
            setOn(e.target.checked);
            save(e.target.checked, date);
          }}
          className="size-5 accent-[var(--color-accent)]"
        />
        Care plan active
      </label>
      {on && (
        <label className="block text-sm text-muted">
          Renews on
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            onBlur={() => date !== renewsAt && save(true, date)}
            className={`${adminInput} mt-1 max-w-48`}
          />
        </label>
      )}
    </div>
  );
}

export function ResendInviteButton({ clientId }: { clientId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="secondary"
      loading={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await resendInvite(clientId);
          if (!result.ok) toast.error(result.message);
          else toast.success("Invite sent", { description: "The new link replaces the old one and works for 7 days." });
        })
      }
    >
      Resend invite
    </Button>
  );
}

/** The client thread, from our side: our messages on the right, read receipts for theirs. */
export function TeamThread(props: {
  projectId: number;
  clientId: string;
  initial: ThreadMessage[];
  storage: StorageInfo;
}) {
  return (
    <Thread
      {...props}
      viewer="team"
      send={teamSendMessage}
      onOpen={markClientMessagesRead}
      uploadHandlers={uploadHandlersFor()}
    />
  );
}
