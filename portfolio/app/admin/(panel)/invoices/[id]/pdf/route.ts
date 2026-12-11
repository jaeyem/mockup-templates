import { getCurrentUser } from "@/lib/auth/session";
import { getAdminInvoice } from "@/lib/db/admin-workspace";
import { invoicePdf } from "@/lib/invoice-pdf";

/** Any invoice as a PDF, for the team (admin with two-factor). */
export async function GET(_request: Request, { params }: RouteContext<"/admin/invoices/[id]/pdf">) {
  const me = await getCurrentUser();
  if (!me || me.role !== "admin" || !me.twoFactorEnabled) return new Response("Not found", { status: 404 });
  const invoice = await getAdminInvoice(Number((await params).id));
  if (!invoice) return new Response("Not found", { status: 404 });
  const bytes = await invoicePdf(invoice, invoice.displayStatus);
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${invoice.number}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
