import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/** The single account allowed into /admin. */
export function adminEmail(): string | null {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() || null;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  const allowed = adminEmail();
  return Boolean(allowed && email && email.toLowerCase() === allowed);
}

/** True when every variable admin sign-in needs is present. */
export function authConfigured(): boolean {
  return Boolean(
    process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && adminEmail(),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/admin/sign-in", error: "/admin/sign-in" },
  trustHost: true,
  callbacks: {
    // Refuse every Google account except ADMIN_EMAIL, and only if Google has verified it.
    signIn({ profile }) {
      return Boolean(profile?.email_verified) && isAdminEmail(profile?.email);
    },
  },
});
