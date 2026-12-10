import { site } from "./site";

/**
 * Everything the privacy policy and terms (content/legal/*.mdx) say that might change: one place to edit.
 * The retention periods are enforced too, by lib/retention.ts.
 */
export const legal = {
  /** "Questions? Email …" on both pages. Set PRIVACY_EMAIL (for example privacy@yourdomain.com) to override. */
  contactEmail: process.env.PRIVACY_EMAIL || site.inquiryEmail,
  /** Where the business is based. Fill in before launch. */
  businessLocation: "[business location]",
  /** Whose law governs the terms. To be confirmed before launch. */
  jurisdiction: "[jurisdiction]",
  /**
   * Shows "Draft: review before launch" at the top of both pages. On unless LEGAL_DRAFT=false, so a launch
   * can't happen by accident with unreviewed terms. Turn it off in production once they've been reviewed.
   */
  draft: process.env.LEGAL_DRAFT !== "false",
  retention: {
    /** Inquiries that didn't become a project are deleted after this many months. */
    inquiryMonths: 24,
    /** The scrambled internet address kept with an inquiry for spam limits is cleared after this many hours. */
    ipHashHours: 24,
    /** Client records (quotes, invoices, emails) are kept this long after a project ends, for tax and accounting. */
    clientRecordYears: 7,
  },
  /** How long we take to answer a privacy request, at most. */
  responseDays: 30,
  /** Notice needed to cancel the monthly care plan. */
  carePlanNoticeDays: 30,
} as const;

/** A date like "11 December 2026": day first and the month in words, so it reads the same in the US and Australia. */
export function formatLegalDate(iso: string): string {
  return new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
