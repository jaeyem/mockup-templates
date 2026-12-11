/** Plain words for the activity log's action codes. Unknown codes fall back to the code with spaces. */
const labels: Record<string, string> = {
  sign_in: "Signed in",
  sign_in_failed: "Failed sign-in",
  signed_out_everywhere: "Signed out other devices",
  session_revoked: "Signed out a device",
  password_changed: "Changed password",
  password_set: "Added a password",
  password_reset: "Reset password",
  email_verified: "Confirmed email",
  two_factor_enabled: "Turned on two-factor",
  two_factor_disabled: "Turned off two-factor",
  google_unlinked: "Disconnected Google",
  role_changed: "Role changed",
  invite_sent: "Invite sent",
  invite_accepted: "Accepted invite",
  project_created: "Project started",
  project_updated: "Project updated",
  invoice_created: "Invoice created",
  invoice_paid: "Invoice marked paid",
  invoice_void: "Invoice voided",
  invoice_due: "Invoice marked unpaid",
  care_plan_started: "Care plan started",
  care_plan_stopped: "Care plan stopped",
  data_exported: "Downloaded their data",
  account_deleted: "Deleted account",
};

export function activityLabel(action: string): string {
  return labels[action] ?? action.replace(/_/g, " ");
}
