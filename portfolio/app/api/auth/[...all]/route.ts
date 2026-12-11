import { authConfigured, getAuth } from "@/lib/auth/server";

/** Every Better Auth endpoint: sign-in, sign-up, sessions, two-factor, magic links, Google's callback. */
async function handler(request: Request) {
  if (!authConfigured()) {
    return Response.json(
      { message: "Sign-in isn't set up: add BETTER_AUTH_SECRET and DATABASE_URL." },
      { status: 503 },
    );
  }
  return (await getAuth()).handler(request);
}

export { handler as GET, handler as POST };
