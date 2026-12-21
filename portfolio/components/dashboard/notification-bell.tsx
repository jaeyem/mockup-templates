"use client";

import { Bell, Check, CreditCard, FileStack, Flag, MessageSquare, PencilRuler } from "lucide-react";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { startTransition, useOptimistic, useState } from "react";
import { markNotificationsRead } from "@/lib/actions/workspace";
import type { NotificationType } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { RelativeTime } from "./relative-time";

export type BellNotification = { 
  id: number;
  type: NotificationType;
  title: string;
  body: string;
  href: string;
  readAt: string | null;
  createdAt: string;
};

const icons = { milestone: Flag, message: MessageSquare, file: FileStack, invoice: CreditCard, revision: PencilRuler };

/** The bell: an unread count, and the latest notifications. Marking read updates at once (optimistic). */
export function NotificationBell({ initial, initialUnread }: { initial: BellNotification[]; initialUnread: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, markLocal] = useOptimistic(initial, (state, ids: number[] | "all") =>
    state.map((n) =>
      ids === "all" || ids.includes(n.id) ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n,
    ),
  );
  const unreadShown = items.filter((n) => !n.readAt).length;
  // The count can include older items beyond the list; subtract what's been read here.
  const unread = Math.max(unreadShown, initialUnread - (initial.filter((n) => !n.readAt).length - unreadShown));

  function mark(ids: number[] | "all") {
    startTransition(async () => {
      markLocal(ids);
      await markNotificationsRead(ids);
      router.refresh();
    });
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-fg"
      >
        <Bell aria-hidden strokeWidth={1.75} className="size-5" />
        {unread > 0 && (
          <span className="nums absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[0.65rem] leading-4 font-bold text-on-accent">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-card border border-line bg-surface shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-semibold">Notifications</h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => mark("all")}
                className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
              >
                <Check aria-hidden className="size-4" />
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-base text-muted">
              Nothing yet. Milestones, messages, files and invoices will show up here.
            </p>
          ) : (
            <ul className="max-h-[min(28rem,70dvh)] overflow-y-auto py-1">
              {items.map((n) => {
                const Icon = icons[n.type];
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!n.readAt) mark([n.id]);
                        setOpen(false);
                        router.push(n.href);
                      }}
                      className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-raised"
                    >
                      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-raised text-muted">
                        <Icon aria-hidden strokeWidth={1.75} className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-base leading-snug", !n.readAt && "font-medium")}>
                          {n.title}
                        </span>
                        {n.body && <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{n.body}</span>}
                        <RelativeTime date={n.createdAt} className="mt-1 block text-xs text-muted" />
                      </span>
                      {!n.readAt && (
                        <span className="mt-2 size-2 shrink-0 rounded-full bg-accent">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
