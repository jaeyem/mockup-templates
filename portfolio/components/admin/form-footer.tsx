import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FormFooter({
  pending,
  cancelHref,
  saveLabel,
  error,
}: {
  pending: boolean;
  cancelHref: string;
  saveLabel: string;
  error: string | null;
}) {
  return (
    <div className="space-y-4 border-t border-steel-light pt-6">
      <div aria-live="polite">
        {error && (
          <p role="alert" className="rounded-control border-l-4 border-danger bg-paper px-4 py-3 text-base text-danger">
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending} aria-disabled={pending}>
          {pending ? "Saving…" : saveLabel}
        </Button>
        <Link href={cancelHref} className="text-base font-semibold text-slate hover:text-ink">
          Cancel
        </Link>
      </div>
    </div>
  );
}
