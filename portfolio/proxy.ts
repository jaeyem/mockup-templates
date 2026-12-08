import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { auth, isAdminEmail } from "@/auth";

function toSignIn(req: NextRequest) {
  const url = new URL("/admin/sign-in", req.url);
  url.searchParams.set("callbackUrl", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

const guarded = auth((req) => {
  if (req.nextUrl.pathname.startsWith("/admin/sign-in")) return NextResponse.next();
  if (!isAdminEmail(req.auth?.user?.email)) return toSignIn(req);
  return NextResponse.next();
});

/**
 * First line of defense for /admin: anyone who isn't signed in as ADMIN_EMAIL is sent to
 * the sign-in page. Every admin page and server action checks again (lib/auth.ts).
 */
export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  if (!process.env.AUTH_SECRET) {
    return req.nextUrl.pathname.startsWith("/admin/sign-in") ? NextResponse.next() : toSignIn(req);
  }
  return guarded(req, event as never);
}

export const config = {
  matcher: ["/admin/:path*"],
};
