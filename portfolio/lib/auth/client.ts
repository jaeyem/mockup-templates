"use client";

import { inferAdditionalFields, magicLinkClient, twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { Auth } from "./server";

/** Better Auth in the browser. Same origin, so no base URL is needed. */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<Auth>(), twoFactorClient(), magicLinkClient()],
});

export type SignInMethod = "password" | "google" | "magic-link";

const LAST_METHOD_KEY = "sv-last-sign-in";

/** "You last signed in with Google": kept on this device only. */
export function rememberMethod(method: SignInMethod) {
  try {
    localStorage.setItem(LAST_METHOD_KEY, method);
  } catch {
    // Storage blocked: the hint just won't show.
  }
}

export function lastMethod(): SignInMethod | null {
  try {
    const value = localStorage.getItem(LAST_METHOD_KEY);
    return value === "password" || value === "google" || value === "magic-link" ? value : null;
  } catch {
    return null;
  }
}
