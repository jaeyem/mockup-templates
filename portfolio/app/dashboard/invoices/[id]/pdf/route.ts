import { getCurrentUser } from "@/lib/auth/session";
import { myInvoice } from "@/lib/db/workspace";
import { invoicePdf } from "@/lib/invoice-pdf";

/** The invoice as a PDF, only for the client it's billed to. */
export async function GET(_request: Request, { params }: RouteContext<"/dashboard/invoices/[id]/pdf">) {
  const me = await getCurrentUser();
  if (!me || me.role !== "client") return new Response("Not found", { status: 404 });
  const invoice = await myInvoice(me, Number((await params).id));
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
