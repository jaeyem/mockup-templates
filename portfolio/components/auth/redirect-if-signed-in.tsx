import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { safeNext } from "@/lib/safe-next";

/** On sign-in and sign-up pages: someone already signed in goes straight on. */
export async function RedirectIfSignedIn({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (user) redirect(safeNext(params.next, user.role === "admin" ? "/admin" : "/dashboard"));
  return null;
}

export function AuthSkeleton() {
  return (
    <div aria-hidden className="animate-pulse space-y-5">
      <div className="h-12 w-2/3 rounded-field bg-surface" />
      <div className="h-5 w-full rounded-field bg-surface" />
      <div className="mt-8 h-12 rounded-full bg-surface" />
      <div className="h-12 rounded-field bg-surface" />
      <div className="h-12 rounded-field bg-surface" />
      <div className="h-12 rounded-full bg-surface" />
    </div>
  );
}
