"use server";

import { signIn, signOut } from "@/auth";

export async function signInWithGoogle(formData: FormData) {
  const requested = String(formData.get("callbackUrl") ?? "");
  // Only ever return to an admin page on this site.
  const redirectTo = /^\/admin(\/|$)/.test(requested) && !requested.startsWith("/admin/sign-in") ? requested : "/admin";
  await signIn("google", { redirectTo });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/admin/sign-in" });
}
