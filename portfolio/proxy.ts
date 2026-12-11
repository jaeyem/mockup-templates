import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * First line of defense for /admin and /dashboard: no session cookie, straight to sign-in (with a way back).
 * This only checks that a cookie exists. Every page, Server Action and route handler checks the session, the
 * role and ownership itself (lib/auth/session.ts), so a forged cookie gets no further than this.
 */
export default function proxy(req: NextRequest) {
  if (getSessionCookie(req, { cookiePrefix: "sv" })) return NextResponse.next();
  const url = new URL("/login", req.url);
  url.searchParams.set("next", `${req.nextUrl.pathname}${req.nextUrl.search}`);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
};
