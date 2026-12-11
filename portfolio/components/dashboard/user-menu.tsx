"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { authClient } from "@/lib/auth/client";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export type ShellUser = { name: string; email: string; image: string | null; businessName: string | null };

export function Avatar({ name, image, className }: { name: string; image: string | null; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-raised text-sm font-semibold text-fg ring-1 ring-line",
        className,
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- private avatars are served by /api/files with a session check
        <img src={image} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span aria-hidden>{initials(name)}</span>
      )}
    </span>
  );
}

const item =
  "flex h-10 cursor-pointer items-center rounded-field px-3 text-base outline-none data-[highlighted]:bg-raised";

export function UserMenu({ user }: { user: ShellUser }) {
  const router = useRouter();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Account menu for ${user.name}`}
        className="rounded-full transition-transform active:scale-95"
      >
        <Avatar name={user.name} image={user.image} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-64 rounded-card border border-line bg-surface p-1.5 shadow-2xl"
        >
          <div className="px-3 py-2.5">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item asChild className={item}>
            <Link href="/dashboard/settings">Settings</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={item}>
            <Link href="/">Back to the site</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item
            className={item}
            onSelect={async () => {
              await authClient.signOut();
              router.replace("/");
              router.refresh();
            }}
          >
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
