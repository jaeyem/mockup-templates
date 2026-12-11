/**
 * "Pay now" on invoices is off until Stripe Checkout is connected. To turn it on:
 * 1. Add STRIPE_SECRET_KEY, and implement app/api/invoices/[id]/checkout/route.ts (it says where).
 * 2. Set PAYMENTS_ENABLED=true.
 */
export function paymentsEnabled(): boolean {
  return process.env.PAYMENTS_ENABLED === "true";
}
