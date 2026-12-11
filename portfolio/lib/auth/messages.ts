/** Turns Better Auth error codes into plain, specific sentences that say what to do next. */

type AuthError = { code?: string; message?: string; status?: number } | null | undefined;

const byCode: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Try again or reset your password.",
  INVALID_PASSWORD: "That password is incorrect. Try again or reset it.",
  EMAIL_NOT_VERIFIED: "Confirm your email first. We've sent you a new link.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters.",
  PASSWORD_TOO_LONG: "Use 128 characters or fewer.",
  INVALID_EMAIL: "Enter an email address like name@business.com.",
  INVALID_TOKEN: "This link has expired or was already used. Ask for a new one below.",
  TOKEN_EXPIRED: "This link has expired. Ask for a new one below.",
  INVALID_TWO_FACTOR_AUTHENTICATION: "That code didn't work. Codes change every 30 seconds, so try the newest one.",
  INVALID_CODE: "That code didn't work. Codes change every 30 seconds, so try the newest one.",
  INVALID_BACKUP_CODE: "That backup code didn't work. Each one works once; check for typos.",
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: "Too many wrong codes. Sign in again to get a fresh start.",
  INVALID_TWO_FACTOR_COOKIE: "This sign-in took too long. Sign in again.",
  ADMIN_PASSWORD_ONLY: "Admin accounts sign in with email, password and an authenticator code.",
  SESSION_EXPIRED: "For your security, sign in again before making this change.",
  SESSION_NOT_FRESH: "For your security, sign in again before making this change.",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "This account doesn't have a password yet. Set one first.",
  FAILED_TO_UNLINK_LAST_ACCOUNT: "That's your only way to sign in. Set a password before unlinking Google.",
  SOCIAL_ACCOUNT_ALREADY_LINKED: "That Google account is already linked to another account.",
};

/** Codes that arrive in ?error= after a redirect (Google, magic links, email links). */
const byRedirectCode: Record<string, string> = {
  account_not_linked:
    "There's already an account with that email. Sign in with your password, then link Google in Settings.",
  unable_to_link_account:
    "There's already an account with that email. Sign in with your password, then link Google in Settings.",
  access_denied: "Google sign-in was cancelled.",
  invalid_token: "That link has expired or was already used. Ask for a new one.",
  expired_token: "That link has expired. Ask for a new one.",
  INVALID_TOKEN: "That link has expired or was already used. Ask for a new one.",
  ATTEMPTS_EXCEEDED: "That link was tried too many times. Ask for a new one.",
  new_user_signup_disabled: "There's no account with that email yet. Create one first.",
  forbidden: "Admin accounts sign in with email, password and an authenticator code.",
  ADMIN_PASSWORD_ONLY: "Admin accounts sign in with email, password and an authenticator code.",
  google: "Google sign-in didn't work. Try again, or use your email.",
};

export function authErrorMessage(error: AuthError, fallback = "That didn't work. Try again in a moment."): string {
  if (!error) return fallback;
  if (error.code && byCode[error.code]) return byCode[error.code];
  if (error.status === 429) {
    // Our lockout sends its own sentence with the minutes left.
    return error.code === "LOCKED_OUT" && error.message
      ? error.message
      : "Too many tries from this connection. Wait a minute, then try again.";
  }
  if (error.status === 403 && error.message) return error.message;
  return fallback;
}

export function redirectErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return byRedirectCode[code] ?? byRedirectCode[code.toLowerCase()] ?? "Sign-in didn't work. Try again.";
}
