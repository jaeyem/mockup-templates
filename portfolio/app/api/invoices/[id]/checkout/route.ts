import { getCurrentUser } from "@/lib/auth/session";
import { myInvoice } from "@/lib/db/workspace";
import { paymentsEnabled } from "@/lib/payments";

/**
 * The spot for Stripe Checkout. With PAYMENTS_ENABLED off (the default) it refuses. To connect Stripe: create a
 * Checkout Session here for the invoice's amountCents (USD), redirect to its URL, and mark the invoice paid from a
 * Stripe webhook (checkout.session.completed), never from the redirect alone.
 */
export async function POST(_request: Request, { params }: RouteContext<"/api/invoices/[id]/checkout">) {
  if (!paymentsEnabled()) return Response.json({ error: "Online payment isn't available yet." }, { status: 404 });
  const me = await getCurrentUser();
  if (!me || me.role !== "client") return Response.json({ error: "Sign in to pay." }, { status: 401 });
  const invoice = await myInvoice(me, Number((await params).id));
  if (!invoice || invoice.status !== "due") return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ error: "Stripe Checkout isn't connected yet." }, { status: 501 });
}
