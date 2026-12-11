import "server-only";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type { Invoice } from "@/lib/db/schema";
import { formatDay, formatUsd } from "@/lib/format";
import { site } from "@/lib/site";

const ink = rgb(0.04, 0.04, 0.045);
const muted = rgb(0.42, 0.42, 0.45);
const accent = rgb(1, 0.42, 0.17);
const line = rgb(0.86, 0.86, 0.88);

/** A one-page A4 invoice in the studio's style (printable, so dark text on white). */
export async function invoicePdf(invoice: Invoice, status: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Invoice ${invoice.number}`);
  pdf.setAuthor(site.name);
  const page = pdf.addPage([595.28, 841.89]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { width } = page.getSize();
  const left = 56;
  const right = width - 56;
  let y = 780;

  const text = (
    value: string,
    x: number,
    yy: number,
    opts: { size?: number; font?: typeof regular; color?: typeof ink; alignRight?: boolean } = {},
  ) => {
    const size = opts.size ?? 10.5;
    const font = opts.font ?? regular;
    const w = font.widthOfTextAtSize(value, size);
    page.drawText(value, { x: opts.alignRight ? x - w : x, y: yy, size, font, color: opts.color ?? ink });
  };
  const wrap = (value: string, maxWidth: number, size = 10.5) => {
    const words = value.split(/\s+/);
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (regular.widthOfTextAtSize(next, size) > maxWidth && current) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current) lines.push(current);
    return lines;
  };

  // Header
  text("StudioVertix", left, y, { size: 20, font: bold });
  page.drawCircle({ x: left + bold.widthOfTextAtSize("StudioVertix", 20) + 4, y: y + 1.5, size: 2.4, color: accent });
  text("Invoice", right, y + 2, { size: 20, font: bold, alignRight: true });
  y -= 18;
  text(site.url.replace(/^https?:\/\//, ""), left, y, { color: muted });
  text(invoice.number, right, y, { color: muted, alignRight: true });

  // Meta
  y -= 46;
  const meta: [string, string][] = [
    ["Issued", formatDay(invoice.issuedAt)],
    ["Due", formatDay(invoice.dueDate)],
    ["Status", status],
  ];
  meta.forEach(([k, v], i) => {
    const x = right - 140 + 0;
    text(k, x, y - i * 16, { color: muted });
    text(v, right, y - i * 16, { font: bold, alignRight: true });
  });
  text("Billed to", left, y, { color: muted });
  text(invoice.billedName, left, y - 16, { font: bold });
  let by = y - 32;
  if (invoice.billedBusiness) {
    text(invoice.billedBusiness, left, by);
    by -= 16;
  }
  text(invoice.billedEmail, left, by);

  // Items
  y -= 92;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 0.8, color: ink });
  y -= 16;
  text("Description", left, y, { font: bold, size: 9.5 });
  text("Amount (USD)", right, y, { font: bold, size: 9.5, alignRight: true });
  y -= 10;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 0.5, color: line });
  for (const item of invoice.items) {
    const lines = wrap(item.description, right - left - 120);
    y -= 18;
    lines.forEach((l, i) => text(l, left, y - i * 14));
    text(formatUsd(item.amountCents), right, y, { alignRight: true });
    y -= (lines.length - 1) * 14 + 8;
    page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 0.5, color: line });
  }
  y -= 26;
  text("Total", right - 140, y, { font: bold, size: 12 });
  text(formatUsd(invoice.amountCents), right, y, { font: bold, size: 12, alignRight: true });

  if (invoice.notes) {
    y -= 46;
    text("Notes", left, y, { color: muted });
    wrap(invoice.notes, right - left).forEach((l, i) => text(l, left, y - 16 - i * 14));
  }

  // Footer
  const foot = [
    "Prices are in US dollars. Questions about this invoice? Reply to the email it came with, or write to",
    site.inquiryEmail,
  ];
  text(foot[0], left, 72, { size: 9, color: muted });
  text(foot[1], left, 59, { size: 9, color: muted });

  return pdf.save();
}
