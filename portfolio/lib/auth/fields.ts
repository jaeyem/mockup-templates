/**
 * Extra columns on Better Auth's user table. Shared by the live config (lib/auth/server.ts) and the
 * schema-generation config (scripts/auth-schema.config.ts), so the two can't drift apart.
 */
export const roles = ["admin", "client"] as const;
export type Role = (typeof roles)[number];

export const userAdditionalFields = {
  role: {
    type: "string",
    required: false,
    defaultValue: "client",
    // Never settable from a sign-up form or profile update. Only an admin action changes it.
    input: false,
  },
  businessName: {
    type: "string",
    required: false,
    input: true,
  },
} as const;
