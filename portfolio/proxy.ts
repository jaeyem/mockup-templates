import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * First line of defense for /admin and /dashboard: no session cookie, straight to sign-in (with a way back).
 * This only checks that a cookie exists. Every page, Server Action and route handler checks the session, the
 * role and ownership itself (lib/auth/session.ts), so a forged cookie gets no further than this.
 *
 * Also routes "Start a project" (/contact): signed-out visitors stay and create an account there; anyone
 * signed in goes straight to the project form in their dashboard, keeping a picked template or package.
 */
export default function proxy(req: NextRequest) {
  const signedIn = Boolean(getSessionCookie(req, { cookiePrefix: "sv" }));

  if (req.nextUrl.pathname === "/contact") {
    if (!signedIn) return NextResponse.next();
    const url = new URL("/dashboard/start", req.url);
    url.search = req.nextUrl.search;
    return NextResponse.redirect(url);
  }

  if (signedIn) return NextResponse.next();
  const url = new URL("/login", req.url);
  url.searchParams.set("next", `${req.nextUrl.pathname}${req.nextUrl.search}`);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/contact"],
};
