import { authConfigured, authSecret, getAuth } from "@/lib/auth/server";

/** Every Better Auth endpoint: sign-in, sign-up, sessions, two-factor, magic links, Google's callback. */
async function handler(request: Request) {
  if (!authConfigured()) {
    // Names only, never values: says which setting this deployment can't see, so it's quick to fix in Vercel.
    const missing = [!authSecret() && "BETTER_AUTH_SECRET", !process.env.DATABASE_URL && "DATABASE_URL"].filter(
      Boolean,
    );
    const message = `Sign-in isn't set up: this deployment has no ${missing.join(" and no ")}. Add it for the Production environment and redeploy.`;
    console.error(message);
    return Response.json({ message, missing }, { status: 503 });
  }
  return (await getAuth()).handler(request);
}

export { handler as GET, handler as POST };
