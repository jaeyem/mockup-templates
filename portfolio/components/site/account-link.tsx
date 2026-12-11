"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

/** Where an account link goes, by who's looking: sign in, or straight back to their dashboard (or admin). */
export function useAccountLink() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;
  if (!user) return { href: "/login", label: "Sign in", isPending };
  return user.role === "admin"
    ? { href: "/admin", label: "Admin", isPending }
    : { href: "/dashboard", label: "Your dashboard", isPending };
}

/**
 * The account link on the public site. The page is prerendered without knowing who's visiting, so the link
 * holds its place, invisible, until the session is known, then fades in, rather than flashing "Sign in" at
 * someone already signed in.
 */
export function AccountLink({ className }: { className?: string }) {
  const { href, label, isPending } = useAccountLink();
  return (
    <Link
      href={href}
      aria-hidden={isPending || undefined}
      tabIndex={isPending ? -1 : undefined}
      className={cn("transition-[color,opacity] duration-300", isPending && "pointer-events-none opacity-0", className)}
    >
      {label}
    </Link>
  );
}
